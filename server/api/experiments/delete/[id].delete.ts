import { notifyOwnerAboutForeignChange } from "~~/server/utils/notifyOwner"

export default defineEventHandler(async (event) => {
  const where = getIdPrismaWhereClause(event)

  const experiment = await prisma.experiment.findUnique({
    where,
  })

  if (experiment === null) {
    throw createError({ status: 404, message: "Experiment to delete not found" })
  }

  const user = await authorize(event, experimentAbilities.delete, experiment)
  if (!user) {
    throw createError({ statusCode: 401, statusMessage: "Not logged in" })
  }

  await prisma.experiment.delete({
    where,
  })

  await notifyOwnerAboutForeignChange(experiment, user, "deleted")

  return setResponseStatus(event, 204)
})

defineRouteMeta({
  openAPI: {
    description: "Delete an experiment",
    tags: ["Experiment"],
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        description: "The ID of the experiment",
        schema: {
          type: "string",
          format: "uuid",
        },
      },
    ],
    responses: {
      204: {
        description: "The experiment has been deleted.",
      },
      401: {
        description: "Not logged in",
      },
      403: {
        description: "Unauthorized",
      },
      404: {
        description: "Experiment not found",
      },
    },
  },
})
