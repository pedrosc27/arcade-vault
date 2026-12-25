import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PlayerHud } from "@/components/player-hud";
import { GAMES } from "@/lib/games";

export function generateStaticParams() {
  return GAMES.map(({ id }) => ({ id }));
}

export default function PlayPage({ params }: PageProps<"/games/[id]/play">) {
  // Without this boundary, Next.js reports that reading params blocks navigation.
  return (
    <Suspense fallback={null}>
      <GamePlayer params={params} />
    </Suspense>
  );
}

async function GamePlayer({ params }: Pick<PageProps<"/games/[id]/play">, "params">) {
  const { id } = await params;
  const game = GAMES.find((g) => g.id === id);
  if (!game) notFound();

  return (
    <div className="av-player fade-in">
      <PlayerHud gameId={id} />
      <div className="crt">
        <div className="crt-screen">
          <div className="game-arena">
            <div className="grid-floor" />
            <div className="enemy e1" />
            <div className="enemy e2" />
            <div className="enemy e3" />
            <div className="player-ship" />
          </div>
        </div>
        <div className="crt-bottom">
          <span className="led">SEÑAL OK</span>
          <span>{game.title} · CRT-83 · 60 HZ</span>
          <span>CARGA · 1MB</span>
        </div>
      </div>
    </div>
  );
}
