"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavbarProps {
  darkHero?: boolean;
}

const HOME_HREF =
  process.env.NEXT_PUBLIC_SITE_DEMO_MODE === "true" ? "/demo" : "/";

const NAV_ITEMS = [
  { href: HOME_HREF, label: "Inicio" },
  { href: "/servicios", label: "Servicios" },
  { href: "/quienes-somos", label: "Quiénes Somos" },
  { href: "/experiencias", label: "Experiencias" },
  { href: "/guias", label: "Guías" },
  { href: "/contacto", label: "Contacto" },
];

export default function Navbar({ darkHero = false }: NavbarProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(!darkHero);
  const [progress, setProgress] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const scrollY = window.scrollY;
      setScrolled(!darkHero || scrollY > 40);
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? (scrollY / docHeight) * 100 : 0);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [darkHero]);

  const navClasses = [
    "navbar",
    darkHero ? "navbar-dark-hero" : "",
    scrolled ? "scrolled" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <div
        id="scroll-progress"
        className="scroll-progress"
        style={{ width: `${progress}%` }}
      />
      <header id="navbar" className={navClasses}>
        <div className="container nav-inner">
          <Link href={HOME_HREF} className="brand" aria-label="Clínica Sáez - Inicio">
            <img
              src="/imgs/webp/logo-rectangular-saez.webp"
              alt="Clínica Sáez · Dr. Cristian Sáez Dermatólogo"
              className="brand-logo-img"
            />
          </Link>

          <nav className={`nav-links ${menuOpen ? "open" : ""}`} id="nav-links">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-link ${pathname === item.href ? "active" : ""}`}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="nav-actions">
            <Link href="/contacto" className="btn btn-primary btn-sm">
              Agendar Hora
            </Link>
            <button
              id="menu-toggle"
              type="button"
              className="menu-toggle"
              aria-label="Abrir menú"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
