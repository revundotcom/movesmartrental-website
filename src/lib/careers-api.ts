/**
 * The recruitment app that lists the jobs and takes the applications.
 *
 * It has its own setting because NEXT_PUBLIC_PORTAL_BASE_URL is also the
 * property portal's address: changing that one would move the listings too.
 */
export const CAREERS_API_URL = (
  process.env.NEXT_PUBLIC_CAREERS_API_URL ||
  process.env.NEXT_PUBLIC_PORTAL_BASE_URL ||
  'https://phpstack-1217932-6516253.cloudwaysapps.com'
).replace(/\/$/, '')
