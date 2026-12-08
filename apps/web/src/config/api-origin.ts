const META_NAME = 'api-origin';
const TEMPLATE_MARK = '{{';
const LOCAL_API = 'http://localhost:3000';

/**
 * The API origin is read at run time, not baked in at build time: the
 * platform promotes the exact image that ran on staging to prod, so one
 * image must work for both. In the container, Caddy fills the meta tag in
 * index.html from its API_ORIGIN env (the same value as the CSP connect-src).
 * Under `vite dev` the tag still holds the raw template, so VITE_API_URL or
 * the local API is used instead.
 */
export function readApiOrigin(): string {
  const fromPage = document
    .querySelector<HTMLMetaElement>(`meta[name="${META_NAME}"]`)
    ?.content.trim();
  const usable = fromPage && !fromPage.includes(TEMPLATE_MARK);
  const origin = usable
    ? fromPage
    : (import.meta.env.VITE_API_URL ?? LOCAL_API);
  return origin.replace(/\/$/, '');
}
