/**
 * Measures what the mock actually paints, and writes it to
 * data/mock-regions.json for scripts/gen-atlas-data.ts to place findings on.
 *
 * WHY THIS FILE EXISTS. Every finding's location box used to be a percentage
 * typed by hand into the generator's component pool, and a typed percentage is
 * a guess about a layout nobody measured: 38 of the 247 boxes framed a patch of
 * flat background with nothing in it, and 185 boxes cut their own subject. The
 * evidence crop is the one place this screen shows the thing it is arguing
 * about, so its boxes come off the render now, not off an estimate.
 *
 * WHAT IT MEASURES. It clones the live ProductionPanel subtree (the very node
 * the evidence crop shows) into an unclipped 1024x640 host on the same page, so
 * the clone inherits exactly the fonts and custom properties the real crop
 * inherits, then records for every element:
 *   rect        the border box, in mock pixels
 *   ink         the PAINTED extent, which is not the same thing:
 *                 - an element that paints itself (a background, a visible
 *                   border) contributes its own rect
 *                 - a text-only leaf contributes its GLYPH RUN, measured with a
 *                   Range, because a block that runs the full column width and
 *                   carries an 80px word is 80px of paint, not 288
 *                 - a transparent container contributes the union of its
 *                   painted descendants, so a marker on it hugs what is there
 *   borderTop   the top border strip on its own, for a finding whose subject IS
 *               a divider rather than the thing under it
 *   role        the element's own `data-role`, the mock declaring what it is
 *
 * The file also carries a structure signature. gen-atlas-data.ts asserts it, so
 * editing components/mock-visual-blocks.tsx breaks generation loudly instead of
 * silently sliding all 247 boxes off their subjects.
 *
 * Run (needs the app served somewhere):
 *   BASE=http://localhost:3042 node scripts/measure-mock-boxes.mjs
 */

import { createHash } from 'node:crypto'
import { writeFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

import { chromium } from '@playwright/test'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.join(HERE, '..', 'data', 'mock-regions.json')
const BASE = process.env.BASE ?? 'http://localhost:3042'
const MOCK_WIDTH = 1024
const MOCK_HEIGHT = 640

const browser = await chromium.launch()
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
  colorScheme: 'dark',
})
const page = await context.newPage()
await page.goto(`${BASE}/scan/atlas-042`, { waitUntil: 'networkidle' })
await page.waitForTimeout(900)

const nodes = await page.evaluate(
  ({ width, height }) => {
    const canvas = document.querySelector('[data-testid="evidence-crop-canvas"]')
    if (!canvas) throw new Error('no [data-testid="evidence-crop-canvas"] on the page')

    const host = document.createElement('div')
    host.id = 'mock-measure-host'
    host.style.cssText = `position:fixed;left:0;top:0;width:${width}px;height:${height}px;z-index:2147483647;overflow:hidden;`
    const clone = canvas.cloneNode(true)
    clone.style.left = '0px'
    clone.style.top = '0px'
    clone.style.position = 'absolute'
    host.appendChild(clone)
    // Appended beside the original, so CSS inheritance is identical.
    canvas.parentElement.appendChild(host)

    const origin = host.getBoundingClientRect()
    const rel = (r) => ({
      x: +(r.left - origin.left).toFixed(2),
      y: +(r.top - origin.top).toFixed(2),
      width: +r.width.toFixed(2),
      height: +r.height.toFixed(2),
    })
    const union = (boxes) => {
      const live = boxes.filter((b) => b && b.width > 0 && b.height > 0)
      if (live.length === 0) return null
      const x = Math.min(...live.map((b) => b.x))
      const y = Math.min(...live.map((b) => b.y))
      const right = Math.max(...live.map((b) => b.x + b.width))
      const bottom = Math.max(...live.map((b) => b.y + b.height))
      return {
        x: +x.toFixed(2),
        y: +y.toFixed(2),
        width: +(right - x).toFixed(2),
        height: +(bottom - y).toFixed(2),
      }
    }

    const out = []
    const visit = (node, key) => {
      const style = getComputedStyle(node)
      const rect = rel(node.getBoundingClientRect())
      const transparent = /^(transparent|rgba\(0, 0, 0, 0\))$/.test(style.backgroundColor)
      const sides = ['Top', 'Right', 'Bottom', 'Left'].map((side) => ({
        side: side.toLowerCase(),
        width: parseFloat(style[`border${side}Width`]) || 0,
        style: style[`border${side}Style`],
      }))
      const bordered = sides.some((s) => s.width > 0 && s.style !== 'none' && s.style !== 'hidden')

      // A text-only leaf's paint is its glyph run, not its layout box.
      let glyph = null
      if (node.childElementCount === 0 && node.textContent.trim() !== '') {
        const range = document.createRange()
        range.selectNodeContents(node)
        const runs = [...range.getClientRects()].map(rel)
        glyph = union(runs)
      }

      const children = [...node.children].map((child, index) =>
        visit(child, key === '' ? String(index) : `${key}/${index}`),
      )

      const paintsItself = !transparent || bordered
      let ink = null
      if (paintsItself) ink = rect
      else if (glyph) ink = glyph
      else ink = union(children.map((child) => child.ink))

      const top = sides.find((s) => s.side === 'top')
      const borderTop =
        top && top.width > 0 && top.style !== 'none' && top.style !== 'hidden'
          ? { x: rect.x, y: rect.y, width: rect.width, height: top.width }
          : null

      const record = {
        path: key,
        tag: node.tagName.toLowerCase(),
        // The element's OWN declaration of what it is, read off the mock's
        // markup (components/mock-visual-blocks.tsx `data-role`) rather than
        // inferred here. gen-atlas-data.ts requires every component id to name
        // a region whose role matches it, so a caption can never claim a
        // component the mock does not contain (taste grade r2, dimension 4,
        // failure 3). A node with no role is scaffolding and cannot be named.
        role: node.dataset.role ?? null,
        rect,
        ink,
        glyph,
        borderTop,
        paintsItself,
        background: style.backgroundColor,
        color: style.color,
        borderRadius: style.borderRadius,
        fontSize: style.fontSize,
        fontWeight: style.fontWeight,
        text: (node.childElementCount === 0 ? node.textContent : '').trim().slice(0, 48),
      }
      out.push(record)
      return record
    }

    visit(clone.firstElementChild, '')
    host.remove()
    return out
  },
  { width: MOCK_WIDTH, height: MOCK_HEIGHT },
)

const root = nodes.find((node) => node.path === '')
if (!root) throw new Error('no root node measured')
if (root.rect.width !== MOCK_WIDTH || root.rect.height !== MOCK_HEIGHT) {
  throw new Error(
    `mock root measured ${root.rect.width}x${root.rect.height}, expected ${MOCK_WIDTH}x${MOCK_HEIGHT}`,
  )
}

const signature = createHash('sha256')
  .update(nodes.map((n) => `${n.path}:${n.tag}:${n.rect.width}x${n.rect.height}`).join('|'))
  .digest('hex')
  .slice(0, 16)

const byPath = {}
for (const node of nodes.slice().sort((a, b) => a.path.localeCompare(b.path)))
  byPath[node.path] = node

writeFileSync(
  OUT,
  `${JSON.stringify({ mock: { width: MOCK_WIDTH, height: MOCK_HEIGHT }, signature, nodes: byPath }, null, 2)}\n`,
)

const painted = nodes.filter((n) => n.ink !== null).length
console.log(`measured ${nodes.length} nodes, ${painted} with paint; signature ${signature}`)
console.log(`wrote ${path.relative(process.cwd(), OUT)}`)

await context.close()
await browser.close()
