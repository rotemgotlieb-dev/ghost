import Link from 'next/link'
import { TokenSmoke } from '@/app/components/_smoke/TokenSmoke'
import { MotionSmoke } from '@/app/components/_smoke/MotionSmoke'
import { Button } from '@/components/ui/button'

export default function SmokePage() {
  return (
    <main className="mx-auto max-w-2xl p-10 font-mono text-sm">
      <h1 className="text-lg">smoke harness</h1>
      <ul className="mt-4 list-disc pl-5">
        <li>
          <Link href="/" className="underline">
            marketing home
          </Link>
        </li>
        <li>primitives mounted: TokenSmoke, MotionSmoke</li>
        <li>lenis mounted (marketing only)</li>
      </ul>
      <div className="mt-6 flex flex-col gap-4">
        <TokenSmoke />
        <MotionSmoke />
        <Button>Test button</Button>
      </div>
    </main>
  )
}
