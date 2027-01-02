import type { ReactNode } from "react"

type PageHeaderProps = {
  title: string
  description?: string
  actions?: ReactNode
  meta?: string
}

export function PageHeader({ title, description, actions, meta }: PageHeaderProps) {
  if (!title && !description && !actions && !meta) return null

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {meta ? (
          <p className="mb-1 text-sm font-medium text-muted-foreground">{meta}</p>
        ) : null}
        {title ? (
          <h1 className="text-balance text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {title}
          </h1>
        ) : null}
        {description ? (
          <p className="mt-2 text-sm leading-6 text-muted-foreground sm:text-base">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
    </div>
  )
}
