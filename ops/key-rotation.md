# Key Rotation Procedure

## FIGMA_TOKEN_ENC_KEY_V1

AES-256-GCM key used to encrypt user-supplied Figma personal access tokens at rest in the database. Versioned (`V1`, `V2`, ...) so rotation can run online without forcing every user to re-authenticate.

### Schedule

- **Quarterly rotation**: every 90 days (Q1, Q2, Q3, Q4 calendar boundaries). Calendar reminder maintained out of band.
- **Emergency rotation**: immediately on any suspected leak (env var exposed in logs, contractor offboarded, etc.).

### Procedure

1. **Generate new key**:

   ```bash
   openssl rand -base64 32
   ```

2. **Add to Vercel as next version** (do NOT overwrite V1):

   ```bash
   echo "<new-key>" | vercel env add FIGMA_TOKEN_ENC_KEY_V2 production
   ```

3. **Back up new key** to password manager (1Password / Bitwarden) with note:
   `Generated <YYYY-MM-DD> via openssl rand -base64 32. AES-256-GCM token encryption key v<N>. Next rotation: <YYYY-MM-DD>.`

4. **Deploy app update** so code reads both V1 (for decrypt of existing rows) and V2 (for encrypt of new rows). The DB column stores a key-version tag alongside the ciphertext.

5. **Background re-encrypt sweep**: run a one-shot job that reads all V1-tagged ciphertexts, decrypts with V1, encrypts with V2, writes back with V2 tag. Job is idempotent.

6. **Verify zero V1 rows remain**:

   ```sql
   SELECT count(*) FROM users WHERE figma_token_key_version = 1;
   ```

   Expected: `0`.

7. **Wait one week** (gives time to roll back if anything broke), then **remove V1**:

   ```bash
   vercel env rm FIGMA_TOKEN_ENC_KEY_V1 production
   ```

   And strip V1 fallback code from the app on the next deploy.

8. **Log rotation** as an entry in `.claude/learnings.md`.

### Recovery

If the active key is lost (env var deleted with no backup), all stored Figma tokens become permanently undecryptable. Users will need to re-authenticate via Figma OAuth. Plan accordingly: always keep at least one offline backup of the current key in a password manager.

---

## AUTH_SECRET

Auth.js v5 cookie signing secret.

### Schedule

- **Rotate only on suspected leak**. No quarterly cadence: rotating invalidates every active session.

### Procedure

1. Generate:

   ```bash
   openssl rand -base64 32
   ```

2. Replace in Vercel (both Production and Preview scopes):

   ```bash
   vercel env rm AUTH_SECRET production
   vercel env rm AUTH_SECRET preview
   echo "<new-secret>" | vercel env add AUTH_SECRET production
   echo "<new-secret>" | vercel env add AUTH_SECRET preview
   ```

3. Redeploy. All users will be logged out and need to sign in again. Acceptable cost for a leak response; not acceptable as routine maintenance.

4. Back up new secret to password manager.
