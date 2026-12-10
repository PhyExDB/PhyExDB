import { describe, it, expect, expectTypeOf, vi } from "vitest"
import { detail } from "../data"
import endpoint from "~~/server/api/users/[id]/role.put"
import { users } from "~~/tests/helpers/auth"
import * as u from "~~/tests/helpers/utils"
import type { EndpointResult } from "~~/tests/helpers/utils"

describe("Api Route PUT /api/users/{id}/role", () => {
  const data = detail
  const newRole: UserRole = "MODERATOR"
  const expected = {
    id: data.id,
    name: data.name,
    email: data.email,
    role: newRole as UserRole,
  }

  const context = u.getTestContext({
    body: { role: newRole },
    expected,
    endpoint,
    params: { id: data.id },
    user: users.admin,
    data,
  })

  u.mockPrismaForIdPut(context, "user")
  prisma.user.count = vi.fn().mockResolvedValue(2)

  {
    expectTypeOf<EndpointResult<typeof endpoint>>().toEqualTypeOf<typeof expected>()
    u.testSuccess(context)
    u.testIdFails(context)
    u.testAuthFail(context, [users.guest, users.user, users.mod])
  }

  /** Builds a context where `actor` changes a target with `targetRole` to `role`. */
  function setup(actor: UserDetail, targetRole: UserRole, role: UserRole, count = 2) {
    const target = { ...detail, role: targetRole }
    const ctx = u.getTestContext({
      data: target,
      expected: { id: target.id, name: target.name, email: target.email, role },
      endpoint,
      body: { role },
      params: { id: target.id },
      user: actor,
    })
    u.mockPrismaForIdPut(ctx, "user")
    prisma.user.count = vi.fn().mockResolvedValue(count)
    return ctx
  }

  describe("superuser", () => {
    it("can make a user an admin", async () => {
      await u.expectSuccess(setup(users.superuser, "USER", "ADMIN"))
    })
    it("can make a user a superuser", async () => {
      await u.expectSuccess(setup(users.superuser, "USER", "SUPERUSER"))
    })
    it("can demote an admin", async () => {
      await u.expectSuccess(setup(users.superuser, "ADMIN", "USER"))
    })
    it("can demote a superuser if another one exists", async () => {
      await u.expectSuccess(setup(users.superuser, "SUPERUSER", "ADMIN", 2))
    })
  })

  describe("admin", () => {
    it("can make a user a moderator", async () => {
      await u.expectSuccess(setup(users.admin, "USER", "MODERATOR"))
    })
    it("can make a moderator a user", async () => {
      await u.expectSuccess(setup(users.admin, "MODERATOR", "USER"))
    })
    it("cannot make someone an admin", async () => {
      await u.expectErrorObjectMatching(setup(users.admin, "USER", "ADMIN"), { statusCode: 403 })
    })
    it("cannot make someone a superuser", async () => {
      await u.expectErrorObjectMatching(setup(users.admin, "USER", "SUPERUSER"), { statusCode: 403 })
    })
    it("cannot change an admin", async () => {
      await u.expectErrorObjectMatching(setup(users.admin, "ADMIN", "USER"), { statusCode: 403 })
    })
    it("cannot change a superuser", async () => {
      await u.expectErrorObjectMatching(setup(users.admin, "SUPERUSER", "USER"), { statusCode: 403 })
    })
  })

  describe("last-holder guards", () => {
    it("prevents demoting the last superuser", async () => {
      await expect(endpoint(u.getEvent(setup(users.superuser, "SUPERUSER", "ADMIN", 1))))
        .rejects.toThrow("Cannot demote the last superuser")
    })
    it("prevents demoting the last admin", async () => {
      await expect(endpoint(u.getEvent(setup(users.superuser, "ADMIN", "MODERATOR", 1))))
        .rejects.toThrow("Cannot demote the last admin user")
    })
  })

  describe("moderator and user", () => {
    it("cannot change roles", async () => {
      await u.expectErrorObjectMatching(setup(users.mod, "USER", "MODERATOR"), { statusCode: 403 })
      await u.expectErrorObjectMatching(setup(users.user, "USER", "MODERATOR"), { statusCode: 403 })
    })
  })
})
