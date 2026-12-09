import { z } from 'zod'

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),

  // Required from Step 0
  DATABASE_URL: z.string().min(1, 'missing DATABASE_URL'),
  DATABASE_URL_UNPOOLED: z.string().min(1, 'missing DATABASE_URL_UNPOOLED'),
  BLOB_READ_WRITE_TOKEN: z.string().min(1, 'missing BLOB_READ_WRITE_TOKEN'),
  NEXTAUTH_URL: z.string().url('invalid NEXTAUTH_URL'),
  FIGMA_TOKEN_ENC_KEY_V1: z.string().min(32, 'FIGMA_TOKEN_ENC_KEY_V1 must be at least 32 chars'),
  AUTH_SECRET: z.string().min(32, 'AUTH_SECRET must be at least 32 chars'),

  // Deferred (Step 3 OAuth + Redis)
  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().min(1).optional(),
  AUTH_FIGMA_ID: z.string().min(1).optional(),
  AUTH_FIGMA_SECRET: z.string().min(1).optional(),

  // Deferred (Step 1 polish observability)
  NEXT_PUBLIC_POSTHOG_KEY: z.string().min(1).optional(),
  NEXT_PUBLIC_POSTHOG_HOST: z.string().url().optional(),
  NEXT_PUBLIC_SENTRY_DSN: z.string().url().optional(),
  SENTRY_ORG: z.string().min(1).optional(),
  SENTRY_PROJECT: z.string().min(1).optional(),
  SENTRY_AUTH_TOKEN: z.string().min(1).optional(),

  // Deferred (Step 4 AI Fix Flow)
  ANTHROPIC_API_KEY: z.string().min(1).optional(),
})

export type Env = z.infer<typeof schema>

function parse(): Env {
  const result = schema.safeParse(process.env)
  if (!result.success) {
    const issues = result.error.flatten().fieldErrors
    const summary = Object.entries(issues)
      .map(([k, v]) => `${k}: ${v?.join(', ')}`)
      .join('; ')
    throw new Error(`Invalid env · ${summary}`)
  }
  return result.data
}

export const env: Env = parse()
