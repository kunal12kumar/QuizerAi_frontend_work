"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { QUIZER_LOGO_SRC } from "@/lib/brand"

const navLinks = [
  { label: "Features", hash: "#features" },
  { label: "About", hash: "#about" },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const pathname = usePathname()
  const isHome = pathname === "/"

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header
      className={`fixed left-0 right-0 top-0 z-50 overflow-hidden transition-all duration-300 ${
        scrolled ? "glass-nav shadow-soft" : "bg-transparent"
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 sm:px-8 lg:px-10">
        <Link href="/" className="group flex h-full shrink-0 items-center">
          <img
            src={QUIZER_LOGO_SRC}
            alt="QuizerAI"
            className="h-11 w-auto max-h-11 max-w-[260px] object-contain transition-transform duration-300 group-hover:scale-[1.02]"
            width={260}
            height={48}
          />
        </Link>

        {isHome && (
          <ul className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 md:flex">
            {navLinks.map((link) => (
              <li key={link.hash}>
                <a
                  href={link.hash}
                  className="rounded-lg px-4 py-2 text-[15px] font-medium text-charcoal/80 transition-colors hover:text-indigo-deep"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        )}

        <Link
          href="/login"
          className="hidden shrink-0 overflow-hidden rounded-full bg-indigo-deep px-6 py-2.5 text-[15px] font-semibold text-white shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:bg-indigo-mid hover:shadow-glow-aqua md:inline-flex"
        >
          Sign In
        </Link>

        <button
          type="button"
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-deep/10 bg-white/80 md:hidden"
          onClick={() => setMenuOpen((o) => !o)}
        >
          <svg className="h-5 w-5 text-charcoal" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            {menuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </nav>

      {menuOpen && (
        <div className="glass-nav border-t border-indigo-deep/5 px-5 py-4 md:hidden">
          <ul className="flex flex-col gap-1">
            {isHome && navLinks.map((link) => (
              <li key={link.hash}>
                <a
                  href={link.hash}
                  className="block rounded-lg px-3 py-2.5 text-[15px] font-medium text-charcoal/90 hover:bg-indigo-deep/5"
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li className="pt-2">
              <Link
                href="/login"
                className="flex w-full items-center justify-center rounded-full bg-indigo-deep px-6 py-3 text-[15px] font-semibold text-white"
                onClick={() => setMenuOpen(false)}
              >
                Sign In
              </Link>
            </li>
          </ul>
        </div>
      )}
    </header>
  )
}
