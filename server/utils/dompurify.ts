import { JSDOM } from "jsdom"
import createDOMPurify from "dompurify"
import type { WindowLike } from "dompurify"

/**
 * Creates a DOMPurify instance using a virtual DOM window provided by jsdom.
 *
 * @returns {DOMPurify} A DOMPurify instance configured to use the virtual DOM window.
 */
export function createDomPurify() {
  // happy-dom 21 lets <script> through DOMPurify; jsdom is the DOM DOMPurify supports on the server
  const window = new JSDOM("").window
  return createDOMPurify(window as unknown as WindowLike)
}

/**
  * Sanitizes an HTML string to remove any potentially harmful content.
  *
  * This function uses DOMPurify to clean the provided HTML string, ensuring that
  * it is safe to use in a web application. It leverages a virtual DOM window
  * created with jsdom to perform the sanitization.
  *
  * @param {string} html - The HTML string to be sanitized.
  * @returns {string} - The sanitized HTML string.
  */
export function sanitizeHTML(html: string): string {
  const nitroApp = useNitroApp()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { domPurify } = nitroApp as any
  // Use the DOMPurify instance to sanitize the HTML
  return domPurify.sanitize(html)
}
