"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, type MouseEvent } from "react";
import type { Game } from "@/lib/games";

export function GameCard({ game }: { game: Game }) {
  const ref = useRef<HTMLAnchorElement>(null);

  // Leaving the route hides the card without a mouseleave event, so clear the
  // tilt here or the card would still be tilted when the user comes back.
  useLayoutEffect(() => {
    const el = ref.current;
    return () => {
      if (el) el.style.transform = "";
    };
  }, []);

  const onMouseMove = (e: MouseEvent<HTMLAnchorElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `translateY(-6px) rotateX(${-py * 6}deg) rotateY(${px * 8}deg)`;
  };
  const onMouseLeave = (e: MouseEvent<HTMLAnchorElement>) => {
    e.currentTarget.style.transform = "";
  };

  const buttonColor = game.color === "magenta" || game.color === "yellow" ? ` ${game.color}` : "";

  // The whole card is one link, so JUGAR is a span: links cannot contain buttons.
  return (
    <Link
      ref={ref}
      href={`/games/${game.id}`}
      className="card"
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
    >
      <div className="cover">
        <div className={`cover-bg ${game.cover}`} />
        <div className="label">{game.cat}</div>
      </div>
      <div className="meta">
        <div className="title">{game.title}</div>
        <div className="desc">{game.short}</div>
        <div className="row">
          <div className="score-badge">
            <span>MEJOR PUNTUACIÓN</span>
            <b>{game.best.toLocaleString("es-ES")}</b>
          </div>
          <span className={`btn${buttonColor}`}>JUGAR</span>
        </div>
      </div>
    </Link>
  );
}
