export type Role = "admin" | "user"

// Serialized row shape returned by /api/admin/users (Date → string over the wire).
export type UserDto = {
  id: string
  name: string
  email: string
  role: Role
  active: boolean
  createdAt: string
}
