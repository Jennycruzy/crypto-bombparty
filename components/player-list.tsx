"use client";

import { Heart, Crown, Skull } from "lucide-react";
import type { Player } from "@/lib/game-context";

interface PlayerListProps {
  players: Player[];
  currentPlayerIndex: number;
  isPlaying: boolean;
}

export function PlayerList({
  players,
  currentPlayerIndex,
  isPlaying,
}: PlayerListProps) {
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);
  const highestScore = Math.max(...players.map((p) => p.score));

  return (
    <div className="w-full max-w-md mx-auto">
      <h3 className="text-sm uppercase tracking-widest text-muted-foreground mb-4 text-center">
        Players
      </h3>

      <div className="space-y-2">
        {players.map((player, index) => {
          const isCurrentPlayer = isPlaying && index === currentPlayerIndex;
          const isLeader = player.score === highestScore && player.score > 0;
          const isEliminated = !player.isActive;

          return (
            <div
              key={player.id}
              className={`
                relative p-3 md:p-4 rounded-lg border transition-all duration-300
                ${
                  isCurrentPlayer
                    ? "bg-primary/10 border-primary animate-pulse-glow"
                    : isEliminated
                      ? "bg-card/50 border-border opacity-50"
                      : "bg-card border-border hover:border-muted-foreground"
                }
              `}
            >
              <div className="flex items-center justify-between gap-4">
                {/* Player info */}
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  {/* Status indicator */}
                  <div
                    className={`
                      w-3 h-3 rounded-full flex-shrink-0
                      ${isCurrentPlayer ? "bg-primary animate-pulse" : isEliminated ? "bg-muted" : "bg-green-500"}
                    `}
                  />

                  {/* Name and icons */}
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`font-medium truncate ${isEliminated ? "line-through text-muted-foreground" : ""}`}
                    >
                      {player.name}
                    </span>
                    {isLeader && !isEliminated && (
                      <Crown className="w-4 h-4 text-yellow-500 flex-shrink-0" />
                    )}
                    {isEliminated && (
                      <Skull className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    )}
                  </div>
                </div>

                {/* Score */}
                <div className="flex items-center gap-4">
                  {/* Lives */}
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <Heart
                        key={i}
                        className={`w-4 h-4 transition-colors ${
                          i < player.lives
                            ? "text-destructive fill-destructive"
                            : "text-muted"
                        }`}
                      />
                    ))}
                  </div>

                  {/* Score */}
                  <span className="font-mono text-lg font-bold text-primary min-w-[3ch] text-right">
                    {player.score}
                  </span>
                </div>
              </div>

              {/* Current player indicator */}
              {isCurrentPlayer && (
                <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-8 bg-primary rounded-full" />
              )}
            </div>
          );
        })}
      </div>

      {players.length === 0 && (
        <div className="text-center text-muted-foreground py-8">
          <p>No players yet</p>
          <p className="text-sm">Add players to start the game</p>
        </div>
      )}
    </div>
  );
}
