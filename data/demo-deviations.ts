import type { Deviation } from '@/components/deviation-panel'

/**
 * The 7 curated deviations for the Meridian demo scan.
 * Each one maps to a real visual difference baked into ProductionPanel
 * (components/mock-visual-blocks.tsx). Marker locations are percentages
 * of the 16/10 comparison canvas, tuned against the rendered panel.
 */
export interface DemoDeviation extends Deviation {
  /** Short marker tooltip text, "Type: detail" shape. */
  label: string
  /** Token category for the list row, e.g. color, spacing. */
  category: string
  /** The CSS property the fix rewrites, used in the fix activity entry. */
  property: string
  implValue: string
  expectedValue: string
  location: { x: number; y: number; width: number; height: number }
}

export const DEMO_DEVIATIONS: DemoDeviation[] = [
  {
    id: 'dev-button-color',
    componentId: 'Button/Primary',
    type: 'breaking',
    severity: 'critical',
    category: 'color',
    property: 'background',
    message:
      'The primary button ships #7C3AED purple. The Meridian spec binds this surface to the $accent indigo.',
    figmaToken: '$accent',
    implValue: '#7C3AED',
    expectedValue: '#4F46E5',
    aiRecommendation:
      'Rebind the button fill to $accent so the primary action matches every other accent surface.',
    label: 'Breaking: Button background color',
    location: { x: 3.1, y: 88, width: 13.5, height: 7 },
  },
  {
    id: 'dev-icon-radius',
    componentId: 'TransactionRow/Icon',
    type: 'breaking',
    severity: 'high',
    category: 'radius',
    property: 'border-radius',
    message:
      'The first transaction icon renders as a full circle. The spec sets an 8px rounded square on every row icon.',
    figmaToken: '$radius-md',
    implValue: '50%',
    expectedValue: '8px',
    aiRecommendation:
      'Replace the hardcoded 50% radius with $radius-md so all row icons share one shape.',
    label: 'Breaking: Icon corner radius',
    location: { x: 3.8, y: 41, width: 4.8, height: 6.6 },
  },
  {
    id: 'dev-nav-height',
    componentId: 'NavBar',
    type: 'drift',
    severity: 'medium',
    category: 'sizing',
    property: 'height',
    message:
      'NavBar measures 52px and pushes every section below it down 4px. The spec fixes it at 48px.',
    figmaToken: '$size-nav',
    implValue: '52px',
    expectedValue: '48px',
    aiRecommendation: 'Set the NavBar frame back to the 48px $size-nav value to restore rhythm.',
    label: 'Drift: NavBar height',
    location: { x: 3.1, y: 5, width: 93.8, height: 8.2 },
  },
  {
    id: 'dev-statcard-padding',
    componentId: 'StatCard',
    type: 'drift',
    severity: 'medium',
    category: 'spacing',
    property: 'padding',
    message: 'Stat cards pad content with 12px on every side. The spec sets $space-4, 16px.',
    figmaToken: '$space-4',
    implValue: '12px',
    expectedValue: '16px',
    aiRecommendation: 'Swap the hardcoded 12px padding for $space-4 across all three stat cards.',
    label: 'Drift: StatCard padding',
    location: { x: 34.8, y: 16.9, width: 30.5, height: 13.5 },
  },
  {
    id: 'dev-stat-value-color',
    componentId: 'StatCard/Value',
    type: 'drift',
    severity: 'low',
    category: 'color',
    property: 'color',
    message:
      'Stat values render in #1C1C30, a near miss of the spec ink. $text-primary resolves to #111827.',
    figmaToken: '$text-primary',
    implValue: '#1C1C30',
    expectedValue: '#111827',
    aiRecommendation: 'Point the value text style at $text-primary instead of the local hex.',
    label: 'Drift: Stat value color',
    location: { x: 67, y: 22, width: 8, height: 4.5 },
  },
  {
    id: 'dev-link-type',
    componentId: 'Card/ViewAllLink',
    type: 'drift',
    severity: 'low',
    category: 'typography',
    property: 'font',
    message: 'View All renders at 14px bold. The spec sets 12px medium for card header links.',
    figmaToken: '$text-link-sm',
    implValue: '14px / 700',
    expectedValue: '12px / 500',
    aiRecommendation:
      'Reapply the $text-link-sm style to the link so size and weight return to spec.',
    label: 'Drift: View All link typography',
    location: { x: 87.5, y: 35.5, width: 8.5, height: 4 },
  },
  {
    id: 'dev-statcard-tint',
    componentId: 'StatCard/TotalBalance',
    type: 'undocumented',
    severity: 'medium',
    category: 'color',
    property: 'background',
    message:
      'Total Balance ships a #EEEEFF tinted background. No spec or token documents this surface.',
    figmaToken: '$surface-card',
    implValue: '#EEEEFF',
    expectedValue: '#FFFFFF',
    aiRecommendation: 'Document the tint as a new token, or reset the card to $surface-card white.',
    label: 'Undocumented: Tinted stat card',
    location: { x: 3.1, y: 16.9, width: 30.5, height: 13.5 },
  },
]
