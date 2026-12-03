import { getEnv } from "~~/server/utils/env"

// Validate environment variables at startup so misconfiguration fails fast
// (in production getEnv() throws on invalid/missing security-critical vars).
export default defineNitroPlugin(() => {
  if (process.env.NODE_ENV === "test") return
  getEnv()
})
