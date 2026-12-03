export interface Crumb {
  label: string
  to?: string
}

// Page-driven breadcrumbs rendered by the admin layout header.
// Each page sets its own trail; the next page's set overwrites it. We deliberately
// do NOT clear on unmount — on client nav the incoming page sets its trail before the
// outgoing page unmounts, so a dispose-clear would race and wipe the new trail.
export function useBreadcrumbs(trail?: MaybeRefOrGetter<Crumb[]>) {
  const crumbs = useState<Crumb[]>("breadcrumbs", () => [])
  if (trail)
    watchEffect(() => {
      crumbs.value = toValue(trail)
    })
  return crumbs
}
