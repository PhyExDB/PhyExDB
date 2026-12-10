import { adminClient } from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/vue"

/**
 * Auth client instance configured with plugins.
 */
export const useAuth = () => {
  const url = useRequestURL()
  const client = createAuthClient({
    plugins: [adminClient()],
    baseURL: url.origin,
    // with an absolute baseURL, useFetch no longer forwards cookies during SSR on its own
    fetchOptions: { headers: useRequestHeaders(["cookie"]) },
  })

  const session = client.useSession(useFetch)

  return { session, client }
}
