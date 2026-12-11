import { beforeEach, describe, expect, it, vi } from "vitest"
import { users } from "~~/tests/helpers/auth"
import { notifyOwnerAboutForeignChange } from "~~/server/utils/notifyOwner"

describe("notifyOwnerAboutForeignChange", () => {
    const experiment = {    
        id: "experiment-id",
        slug: "my-experiment",
        name: "Weinglas",
        userId: users.user.id,
    }

    beforeEach(() => {
        prisma.notification.create = vi.fn()
    })

    it("notifies the owner when somebody else edited the experiment", async () => {
    await notifyOwnerAboutForeignChange(experiment, users.superuser, "edited")

    expect(prisma.notification.create).toHaveBeenCalledTimes(1)
    expect(prisma.notification.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        userId: users.user.id,
        type: "SYSTEM",
        title: "Dein Versuch wurde geändert",
        message: `"Superuser" hat deinen Versuch "Weinglas" bearbeitet.`,
        link: "/experiments/experiment-id",
      }),
    })
  })

  it("notifies the owner when somebody else deleted the experiment", async () => {
    await notifyOwnerAboutForeignChange(experiment, users.superuser, "deleted")

    expect(prisma.notification.create).toHaveBeenCalledTimes(1)
    expect(prisma.notification.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        userId: users.user.id,
        type: "SYSTEM",
        title: "Dein Versuch wurde gelöscht",
        message: `"Superuser" hat deinen Versuch "Weinglas" gelöscht.`,
      }),
    })
  })

  it.each(["edited", "deleted"] as const)("does not notify when the owner %s their own experiment", async (action) => {
    await notifyOwnerAboutForeignChange(experiment, users.user, action)
    expect(prisma.notification.create).not.toHaveBeenCalled()
  })

  it.each(["edited", "deleted"] as const)("does not notify when the experiment has no owner (%s)", async (action) => {
    await notifyOwnerAboutForeignChange({ ...experiment, userId: null }, users.superuser, action)
    expect(prisma.notification.create).not.toHaveBeenCalled()
  })

})