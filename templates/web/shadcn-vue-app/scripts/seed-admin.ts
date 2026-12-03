import { createId } from "@paralleldrive/cuid2"
import { hashPassword } from "better-auth/crypto"
import { db } from "../server/db"
import { users, accounts } from "../server/db/schema"

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL || "admin@example.com"
  const password = process.env.ADMIN_PASSWORD

  if (!password) {
    console.error("ADMIN_PASSWORD environment variable is required.")
    console.error("Usage: ADMIN_PASSWORD=yourpassword bun run seed:admin")
    process.exit(1)
  }

  const userId = createId()

  await db
    .insert(users)
    .values({
      id: userId,
      name: "Admin",
      email,
      role: "admin",
      active: true,
    })
    .onConflictDoNothing()

  const hashedPassword = await hashPassword(password)

  await db
    .insert(accounts)
    .values({
      id: createId(),
      accountId: userId,
      providerId: "credential",
      userId,
      password: hashedPassword,
    })
    .onConflictDoNothing()

  console.log(`Admin user seeded: ${email}`)
  process.exit(0)
}

seedAdmin().catch((err) => {
  console.error(err)
  process.exit(1)
})
