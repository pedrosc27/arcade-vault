"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useId, useLayoutEffect, useState, type SubmitEvent } from "react";
import { clearSession, saveSession } from "@/lib/session";

type Tab = "in" | "up";

const EMPTY = { user: "", email: "", password: "" };

/** Opens the sign-up tab at `/login?tab=up`, and the sign-in tab at any other URL. */
export function AuthForm() {
  const tab: Tab = useSearchParams().get("tab") === "up" ? "up" : "in";
  // The key starts the form over when the URL asks for the other tab.
  return <AuthCard key={tab} initialTab={tab} />;
}

/** Simulated access: any data is accepted, and only the user name is stored. */
function AuthCard({ initialTab }: { initialTab: Tab }) {
  const router = useRouter();
  const id = useId();
  const [tab, setTab] = useState(initialTab);
  const [fields, setFields] = useState(EMPTY);

  // Next.js hides this route instead of unmounting it, so without this cleanup
  // the typed password would still be in the form when the user comes back.
  useLayoutEffect(() => {
    return () => {
      setFields(EMPTY);
      setTab(initialTab);
    };
  }, [initialTab]);

  const field = (name: keyof typeof EMPTY) => ({
    id: `${id}-${name}`,
    value: fields[name],
    onChange: (e: { target: { value: string } }) =>
      setFields((f) => ({ ...f, [name]: e.target.value })),
  });

  const onSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    saveSession(fields.user);
    setFields(EMPTY);
    router.push("/games");
  };

  const playAsGuest = () => {
    clearSession();
    router.push("/games");
  };

  return (
    <div className="av-auth-wrap fade-in">
      <div className="auth-card">
        <div className="auth-header">
          <div className="mark" />
          <h2 className="neon-cyan">ARCADE VAULT</h2>
          <div
            className="mono"
            style={{
              fontSize: 11,
              color: "var(--ink-faint)",
              letterSpacing: "0.16em",
              marginTop: 6,
            }}
          >
            ACCESO AL SISTEMA · v2.6
          </div>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className={tab === "in" ? "on" : undefined}
            aria-pressed={tab === "in"}
            onClick={() => setTab("in")}
          >
            INICIAR SESIÓN
          </button>
          <button
            type="button"
            className={tab === "up" ? "on" : undefined}
            aria-pressed={tab === "up"}
            onClick={() => setTab("up")}
          >
            CREAR CUENTA
          </button>
        </div>

        {/* The inputs have no name, so a submit before hydration cannot put the password in the URL. */}
        <form onSubmit={onSubmit}>
          <div className="field">
            <label htmlFor={`${id}-user`}>Usuario</label>
            <input {...field("user")} autoComplete="username" placeholder="px_kai" />
          </div>
          {tab === "up" && (
            <div className="field slide-in">
              <label htmlFor={`${id}-email`}>Correo electrónico</label>
              <input
                {...field("email")}
                type="email"
                autoComplete="email"
                placeholder="jugador@vault.gg"
              />
            </div>
          )}
          <div className="field">
            <label htmlFor={`${id}-password`}>Contraseña</label>
            <input
              {...field("password")}
              type="password"
              autoComplete={tab === "in" ? "current-password" : "new-password"}
              placeholder="••••••••"
            />
          </div>

          <button className="btn lg" type="submit" style={{ width: "100%", marginTop: 8 }}>
            {tab === "in" ? "ENTRAR AL VAULT" : "CREAR Y JUGAR"}
          </button>
        </form>

        <button
          type="button"
          className="btn ghost"
          style={{ width: "100%", marginTop: 10 }}
          onClick={playAsGuest}
        >
          JUGAR COMO INVITADO
        </button>

        <div className="auth-divider">O CONTINÚA CON</div>
        <div className="social">
          <button type="button" className="btn ghost">
            ◆ GOOGLE
          </button>
          <button type="button" className="btn ghost">
            ▣ GITHUB
          </button>
        </div>

        <div
          style={{
            marginTop: 18,
            textAlign: "center",
            fontSize: 11,
            color: "var(--ink-faint)",
            letterSpacing: "0.1em",
          }}
        >
          AL ENTRAR ACEPTAS LOS TÉRMINOS DEL SALÓN ARCADE
        </div>
      </div>
    </div>
  );
}
