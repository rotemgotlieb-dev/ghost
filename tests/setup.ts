// Placeholder env vars for test runner. Real env comes from .env.local in dev/prod.
// Use 32+ char strings to satisfy min() constraints.
process.env.DATABASE_URL ??= 'postgres://test:test@localhost:5432/test'
process.env.DATABASE_URL_UNPOOLED ??= 'postgres://test:test@localhost:5432/test'
process.env.BLOB_READ_WRITE_TOKEN ??= 'test-token-placeholder-for-vitest-runs-only'
process.env.NEXTAUTH_URL ??= 'http://localhost:3000'
process.env.FIGMA_TOKEN_ENC_KEY_V1 ??= 'test-key-placeholder-32-chars-min-length-required'
process.env.AUTH_SECRET ??= 'test-secret-placeholder-32-chars-min-length-required'

import '@testing-library/jest-dom/vitest'
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

afterEach(() => {
  cleanup()
})
