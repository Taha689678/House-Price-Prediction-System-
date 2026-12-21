export function PageSkeleton() {
  return (
    <div role="status" aria-label="Loading page" className="shell space-y-6 pt-32 pb-24">
      <div className="skeleton h-12 w-2/3 max-w-xl" />
      <div className="skeleton h-4 w-1/2 max-w-md" />
      <div className="skeleton h-80 w-full" />
    </div>
  )
}
