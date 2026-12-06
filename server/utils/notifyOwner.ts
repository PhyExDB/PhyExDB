import { createNotification } from "../lib/createNotification" 

export async function notifyOwnerAboutForeignChange(
    experiment: { userId: string | null, name: string, slug: string, id: string },
    actor: { id: string, name: string },
    action: "edited" | "deleted"
) {
    if (experiment.userId === null || experiment.userId === actor.id) {
        return
    } 
    if (action === "edited") {
        await createNotification({
        userId: experiment.userId,
        type: "SYSTEM",
        title: "Dein Versuch wurde geändert",
        message: `"${actor.name}" hat deinen Versuch "${experiment.name}" bearbeitet.`,
        link: `/experiments/${experiment.slug}`,
        })
        return
    }
    if (action === "deleted") {
        await createNotification({
            userId: experiment.userId,
            type: "SYSTEM",
            title: "Dein Versuch wurde gelöscht",
            message: `"${actor.name}" hat deinen Versuch "${experiment.name}" gelöscht.`,
        })
        return
    }
}