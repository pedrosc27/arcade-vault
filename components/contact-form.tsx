"use client";

import { useId, useState, useTransition, type SubmitEvent } from "react";
import { sendContactMessage } from "@/app/about/actions";
import { CONTACT_SEND_ERROR, validateContact, type ContactInput, type ContactResult } from "@/lib/contact";

const EMPTY: ContactInput = { name: "", email: "", message: "" };

/** Contact form. After a successful send, a terminal with the confirmation replaces the fields. */
export function ContactForm() {
  const id = useId();
  const [fields, setFields] = useState(EMPTY);
  const [sentName, setSentName] = useState<string | null>(null);
  // `attempt` is the key of the notice, so a repeated error is announced again.
  const [error, setError] = useState<{ text: string; attempt: number } | null>(null);
  const [shake, setShake] = useState(false);
  const [isSending, startSending] = useTransition();

  const field = (name: keyof ContactInput) => ({
    id: `${id}-${name}`,
    value: fields[name],
    onChange: (e: { target: { value: string } }) =>
      setFields((f) => ({ ...f, [name]: e.target.value })),
  });

  const showError = (text: string) => setError((prev) => ({ text, attempt: (prev?.attempt ?? 0) + 1 }));

  const onSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSending) return;

    const checked = validateContact(fields);
    if (!checked.ok) {
      showError(checked.error);
      setShake(true);
      return;
    }

    setError(null);
    startSending(async () => {
      // Without a connection the call itself fails and there is no result.
      const result: ContactResult = await sendContactMessage(checked.data).catch(() => ({
        ok: false,
        error: CONTACT_SEND_ERROR,
      }));
      startSending(() => {
        if (result.ok) {
          setSentName(checked.data.name);
          setFields(EMPTY);
        } else {
          showError(result.error);
        }
      });
    });
  };

  // The inputs have no name, so a submit before hydration cannot put the data in the URL.
  return (
    <form
      className={`contact-form${shake ? " shake" : ""}`}
      noValidate
      onSubmit={onSubmit}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) setShake(false);
      }}
    >
      {sentName === null ? (
        <>
          <div className="field">
            <label htmlFor={`${id}-name`}>NOMBRE</label>
            <input {...field("name")} readOnly={isSending} autoComplete="name" placeholder="px_kai" />
          </div>
          <div className="field">
            <label htmlFor={`${id}-email`}>CORREO ELECTRÓNICO</label>
            <input
              {...field("email")}
              readOnly={isSending}
              type="email"
              autoComplete="email"
              placeholder="jugador@vault.gg"
            />
          </div>
          <div className="field">
            <label htmlFor={`${id}-message`}>MENSAJE</label>
            <textarea
              {...field("message")}
              readOnly={isSending}
              rows={5}
              placeholder="Cuéntanos qué tienes en mente…"
            />
          </div>
          {error && (
            <p key={error.attempt} className="contact-error" role="alert">
              {error.text}
            </p>
          )}
          <button className="btn xl press" type="submit" disabled={isSending} style={{ width: "100%" }}>
            {isSending ? "ENVIANDO…" : "▶ ENVIAR MENSAJE"}
          </button>
        </>
      ) : (
        <div className="terminal-success">
          <div className="term-bar">
            <span className="dot r" />
            <span className="dot y" />
            <span className="dot g" />
            <span className="term-title">{"VAULT-OS // TERMINAL"}</span>
          </div>
          <div className="term-body">
            <div className="line">
              <span className="prompt">vault@arcade:~$</span> ./send_message --to=team
            </div>
            <div className="line dim">[OK] Conectando con servidor…</div>
            <div className="line dim">[OK] Validando contenido…</div>
            <div className="line dim">[OK] Transmitiendo paquete…</div>
            <div className="line success" role="status">
              {`> MENSAJE RECIBIDO. TE RESPONDEREMOS PRONTO. GRACIAS, ${sentName.toUpperCase()}.`}
              <span className="caret" aria-hidden="true">_</span>
            </div>
            <div style={{ marginTop: 18 }}>
              <button className="btn ghost" type="button" onClick={() => setSentName(null)}>
                ENVIAR OTRO MENSAJE
              </button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
