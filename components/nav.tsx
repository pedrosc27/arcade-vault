"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { clearSession, useSession } from "@/lib/session";

export function Nav() {
  const pathname = usePathname();
  const user = useSession();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const linkProps = (href: string, active: boolean) => ({
    href,
    className: active ? "active" : undefined,
    "aria-current": pathname === href ? ("page" as const) : undefined,
    onClick: close,
  });
  const home = linkProps("/", pathname === "/");
  // The game detail and player screens belong to the library section.
  const library = linkProps("/games", pathname === "/games" || pathname.startsWith("/games/"));
  const hallOfFame = linkProps("/hall-of-fame", pathname === "/hall-of-fame");
  const about = linkProps("/about", pathname === "/about");
  const login = linkProps("/login", pathname === "/login");

  return (
    <>
      <nav className="av-nav">
        <Link href="/" className="logo" onClick={close}>
          <div className="logo-mark" />
          <div className="logo-text neon-cyan">
            ARCADE <span className="neon-magenta">VAULT</span>
          </div>
        </Link>
        <div className="links">
          <Link {...home}>Inicio</Link>
          <Link {...library}>Biblioteca</Link>
          <Link {...hallOfFame}>Salón de la Fama</Link>
          <Link {...about}>Acerca de</Link>
        </div>
        <div className="spacer" />
        <div className="coin-counter">
          <span className="coin" />
          <span>CRÉDITOS · 03</span>
        </div>
        {user ? (
          <button type="button" className="btn ghost auth-btn" onClick={clearSession}>
            {user.name} ▾
          </button>
        ) : (
          <Link href="/login" className="btn auth-btn" onClick={close}>
            Iniciar Sesión
          </Link>
        )}
        <button
          type="button"
          className="btn ghost hamburger"
          onClick={() => setOpen(true)}
          aria-label="Menú"
          aria-expanded={open}
        >
          ≡
        </button>
      </nav>

      <div className={`av-mobile-backdrop${open ? " open" : ""}`} onClick={close} />
      {/* The closed panel is only moved off screen; inert keeps its links out of the tab order. */}
      <aside className={`av-mobile-panel${open ? " open" : ""}`} inert={!open}>
        <div className="pixel neon-cyan" style={{ fontSize: 11, marginBottom: 16 }}>
          MENÚ
        </div>
        <Link {...home}>Inicio</Link>
        <Link {...library}>Biblioteca</Link>
        <Link {...hallOfFame}>Salón de la Fama</Link>
        <Link {...about}>Acerca de</Link>
        <Link {...login}>{user ? "Cuenta" : "Iniciar Sesión"}</Link>
        <div style={{ flex: 1 }} />
        <div
          className="pixel"
          style={{ fontSize: 9, color: "var(--ink-faint)", letterSpacing: "0.16em" }}
        >
          CRÉDITOS · 03
        </div>
      </aside>
    </>
  );
}
