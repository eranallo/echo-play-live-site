// Emails Evan when a page or API route on the live site throws.
// Throttled and production-only; see lib/site-alerts.mjs.
export async function onRequestError(error, request, context) {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return
  const { alertDetails, sendSiteAlert } = await import('./lib/site-alerts.mjs')
  await sendSiteAlert(
    alertDetails('page', {
      error,
      path: request?.path,
      routePath: context?.routePath,
      routeType: context?.routeType,
    }),
  )
}
