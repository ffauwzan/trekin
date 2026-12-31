"use client"

import Link, { type LinkProps } from "next/link"
import { useRouter } from "next/navigation"
import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from "react"
import { runViewTransition, supportsViewTransition } from "@/core/config/view-transition"

type AppLinkProps = LinkProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps> & {
    children: ReactNode
    /** Matikan View Transition untuk tautan tertentu bila diperlukan. */
    disableViewTransition?: boolean
  }

export function AppLink({
  prefetch = false,
  onClick,
  disableViewTransition = false,
  href,
  target,
  ...props
}: AppLinkProps) {
  const router = useRouter()

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)
    if (event.defaultPrevented || disableViewTransition) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (event.button !== 0) return
    if (target && target !== "_self") return

    const hrefString = typeof href === "string" ? href : href.pathname ?? ""
    // Biarkan tautan hash dalam halaman & tautan eksternal berjalan normal.
    if (!hrefString.startsWith("/") || hrefString.startsWith("//")) return
    if (!supportsViewTransition()) return

    event.preventDefault()
    runViewTransition(() => {
      router.push(typeof href === "string" ? href : hrefString)
    })
  }

  return (
    <Link
      prefetch={prefetch}
      href={href}
      target={target}
      onClick={handleClick}
      data-prefetch={prefetch ? undefined : "false"}
      {...props}
    />
  )
}
