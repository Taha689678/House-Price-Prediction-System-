export function PageHeader({ title, description }: { title: string; description: string }) {
  return (
    <div className="shell pt-32 pb-10 sm:pt-40">
      <h1 className="max-w-3xl text-4xl leading-[1.08] sm:text-6xl">{title}</h1>
      <p className="mt-5 max-w-xl text-lg text-muted-foreground">{description}</p>
    </div>
  )
}
