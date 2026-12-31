"use client"

import {
  cloneElement,
  isValidElement,
  useId,
  type ReactElement,
  type ReactNode,
} from "react"
import { cn } from "@/core/usecases/utils"

type FieldProps = {
  label: string
  htmlFor: string
  hint?: string
  error?: string
  className?: string
  id?: string
  children: ReactNode
}

type FieldChildProps = {
  "aria-describedby"?: string
  "aria-invalid"?: boolean
}

export function Field({
  label,
  htmlFor,
  hint,
  error,
  className,
  id,
  children,
}: FieldProps) {
  const uid = useId()
  const errorId = `${uid}-error`
  const hintId = `${uid}-hint`

  const describedBy =
    [error ? errorId : null, hint && !error ? hintId : null]
      .filter(Boolean)
      .join(" ") || undefined

  const child = isValidElement(children)
    ? cloneElement(children as ReactElement<FieldChildProps>, {
        "aria-describedby": describedBy,
        "aria-invalid": error ? true : undefined,
      })
    : children

  return (
    <div id={id} className={cn("flex flex-col gap-2", className)}>
      <label
        htmlFor={htmlFor}
        className="text-sm font-semibold text-foreground"
      >
        {label}
      </label>
      {child}
      {hint && !error ? (
        <p id={hintId} className="text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-xs font-semibold text-destructive-strong">
          {error}
        </p>
      ) : null}
    </div>
  )
}