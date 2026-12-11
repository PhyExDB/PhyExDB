import { useUser } from "./auth"
import type { Ability } from "~~/shared/utils/auth"
import { evaluateAbility } from "~~/shared/utils/auth"

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Redirect if not logged in or not authorized.
 */
export async function authorizePage<T extends any[]>(
  ability: Ability<T>,
  ...param: T
): Promise<Ref<UserDetail | null>> {
  const user = await useUser()
  const result = evaluateAbility(user.value, ability, ...param)
  if (result === "Not logged in") {
    throw showError({ statusCode: 401, statusMessage: "Not logged in" })
  } else if (result === "Not authorized") {
    throw showError({ statusCode: 403, statusMessage: "Not authorized" })
  }
  return user
}

/**
 * Check if the user is allowed to perform a certain action.
 */
export async function allows<T extends any[]>(
  ability: Ability<T>,
  ...param: T
): Promise<Ref<boolean>> {
  const user = await useUser()
  const result = toRef(() => {
    const result = evaluateAbility(user.value, ability, ...param)
    return !(result === "Not logged in" || result === "Not authorized")
  })
  return result
}
/**
 * Check if the user is denied to perform a certain action.
 */
export async function denies<T extends any[]>(
  ability: Ability<T>,
  ...param: T
): Promise<Ref<boolean>> {
  const user = await useUser()
  const result = toRef(() => {
    const result = evaluateAbility(user.value, ability, ...param)
    return (result === "Not logged in" || result === "Not authorized")
  })
  return result
}
