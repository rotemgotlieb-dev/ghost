import { z } from 'zod'

export const LocationSchema = z.object({
  x: z.number(),
  y: z.number(),
  width: z.number(),
  height: z.number(),
})

export const FigmaFixTargetSchema = z.object({
  component: z.string(),
  file: z.string(),
  property: z.string(),
  oldValue: z.string(),
  newValue: z.string(),
  token: z.string(),
})

export const DeviationSchema = z.object({
  id: z.string(),
  scanId: z.string(),
  component: z.string(),
  type: z.enum(['breaking', 'drift', 'undocumented']),
  category: z.enum(['spacing', 'color', 'typography', 'states', 'layout', 'accessibility']),
  expected: z.string(),
  found: z.string(),
  delta: z.string(),
  severity: z.enum(['critical', 'high', 'medium', 'low']),
  aiRecommendation: z.string(),
  markedIntentional: z.boolean(),
  page: z.string(),
  location: LocationSchema,
  figmaFixTarget: FigmaFixTargetSchema.optional(),
})

export type Deviation = z.infer<typeof DeviationSchema>
