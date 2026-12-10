import { authorize } from "~~/server/utils/authorization"
import { userAbilities } from "~~/shared/utils/abilities"
import { getIdPrismaWhereClause } from "~~/server/utils/prisma"

export default defineEventHandler(async (event) => {
  // Admins and superusers; the finer rules follow below
  const actor = await authorize(event, userAbilities.put)
  if (!actor) {
    throw createError({ status: 401, message: "Not logged in" })
  }

  const where = getIdPrismaWhereClause(event)
  const body = await readBody<{ role?: string }>(event)
  const newRole = body?.role as UserRole | undefined
  const allowedRoles: UserRole[] = ["USER", "MODERATOR", "ADMIN", "SUPERUSER"]
  const privilegedRoles: UserRole[] = ["ADMIN", "SUPERUSER"]

  if (!newRole || !allowedRoles.includes(newRole)) {
    throw createError({ status: 400, message: "Invalid role" })
  }

  const target = await prisma.user.findUnique({ where })
  if (!target) {
    throw createError({ status: 404, message: "User not found" })
  }

  // Only superusers may assign or change the roles ADMIN and SUPERUSER
  if (
    actor.role !== "SUPERUSER"
    && (privilegedRoles.includes(newRole) || privilegedRoles.includes(target.role as UserRole))
  ) {
    throw createError({
      status: 403,
      message: "Only superusers can assign or change admin and superuser roles",
    })
  }

  // Guard: prevent demoting the last remaining superuser
  if (target.role === "SUPERUSER" && newRole !== "SUPERUSER") {
    const superuserCount = await prisma.user.count({ where: { role: "SUPERUSER" } })
    if (superuserCount === 1) {
      throw createError({ status: 400, message: "Cannot demote the last superuser" })
    }
  }

  // Guard: prevent demoting the last remaining admin
  if (target.role === "ADMIN" && newRole !== "ADMIN") {
    const adminCount = await prisma.user.count({ where: { role: "ADMIN" } })
    if (adminCount === 1) {
      throw createError({ status: 400, message: "Cannot demote the last admin user" })
    }
  }

  const updated = await prisma.user.update({ where, data: { role: newRole } })

  return {
    id: updated.id,
    name: updated.name,
    email: updated.email,
    role: updated.role as UserRole,
  }
})

defineRouteMeta({
  openAPI: {
    description: "Update a user's role",
    tags: ["User"],
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        description: "The ID of the user",
        schema: { type: "string", format: "uuid" },
      },
    ],
    requestBody: {
      required: true,
      content: {
        "application/json": {
          schema: {
            type: "object",
            properties: { role: { type: "string", enum: ["USER", "MODERATOR", "ADMIN", "SUPERUSER"] } },
            required: ["role"],
          },
        },
      },
    },
    responses: {
      200: { description: "Role updated" },
      400: { description: "Invalid input or last admin demotion forbidden" },
      401: { description: "Unauthorized" },
      404: { description: "User not found" },
    },
  },
})
