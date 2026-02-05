"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Trophy, Medal, RotateCcw, Crown } from "lucide-react";
import type { Player } from "@/lib/game-state";

interface GameOverProps {
  winner: Player | null;
  players: Player[];
  usedTokens: string[];
  onPlayAgain: () => void;
}

export function GameOver({
  winner,
  players,
  usedTokens,
  onPlayAgain,
}: GameOverProps) {
  // Sort players by score
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl mx-auto text-center space-y-8">
        {/* Winner Announcement */}
        <div className="space-y-4">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-primary/20 mb-4">
            <Trophy
              className="w-12 h-12 text-primary"
              style={{ filter: "drop-shadow(0 0 20px hsl(var(--primary) / 0.8))" }}
            />
          </div>

          <h1 className="text-4xl md:text-6xl font-bold">
            <span className="text-muted-foreground">GAME</span>
            <br />
            <span
              className="text-primary"
              style={{ textShadow: "0 0 30px hsl(var(--primary) / 0.5)" }}
            >
              OVER
            </span>
          </h1>

          {winner ? (
            <div className="space-y-2">
              <p className="text-xl text-muted-foreground">Winner</p>
              <div className="flex items-center justify-center gap-3">
                <Crown className="w-8 h-8 text-yellow-500" />
                <span
                  className="text-4xl md:text-5xl font-bold text-primary"
                  style={{ textShadow: "0 0 20px hsl(var(--primary) / 0.5)" }}
                >
                  {winner.name}
                </span>
                <Crown className="w-8 h-8 text-yellow-500" />
              </div>
              <p className="text-lg text-muted-foreground">
                with {winner.score} points
              </p>
            </div>
          ) : (
            <p className="text-xl text-muted-foreground">No winner - It&apos;s a tie!</p>
          )}
        </div>

        {/* Final Standings */}
        <Card className="bg-card border-border">
          <CardContent className="pt-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center justify-center gap-2">
              <Medal className="w-5 h-5" />
              Final Standings
            </h3>

            <div className="space-y-3">
              {sortedPlayers.map((player, index) => (
                <div
                  key={player.id}
                  className={`
                    flex items-center justify-between p-3 rounded-lg
                    ${index === 0 ? "bg-primary/10 border border-primary/30" : "bg-muted/50"}
                  `}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`
                        w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm
                        ${
                          index === 0
                            ? "bg-yellow-500 text-yellow-950"
                            : index === 1
                              ? "bg-gray-400 text-gray-900"
                              : index === 2
                                ? "bg-amber-600 text-amber-950"
                                : "bg-muted text-muted-foreground"
                        }
                      `}
                    >
                      {index + 1}
                    </span>
                    <span
                      className={`font-medium ${!player.isActive ? "line-through text-muted-foreground" : ""}`}
                    >
                      {player.name}
                    </span>
                    {index === 0 && player === winner && (
                      <Crown className="w-4 h-4 text-yellow-500" />
                    )}
                  </div>
                  <span className="font-mono font-bold text-primary">
                    {player.score} pts
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Game Stats */}
        <div className="grid grid-cols-2 gap-4 text-center">
          <div className="bg-card rounded-lg p-4 border border-border">
            <p className="text-3xl font-bold text-primary">{usedTokens.length}</p>
            <p className="text-sm text-muted-foreground">Tokens Named</p>
          </div>
          <div className="bg-card rounded-lg p-4 border border-border">
            <p className="text-3xl font-bold text-primary">{players.length}</p>
            <p className="text-sm text-muted-foreground">Players</p>
          </div>
        </div>

        {/* Play Again Button */}
        <Button
          size="lg"
          className="w-full max-w-sm h-14 text-lg font-bold bg-primary hover:bg-primary/90 animate-pulse-glow"
          onClick={onPlayAgain}
        >
          <RotateCcw className="w-5 h-5 mr-2" />
          Play Again
        </Button>

        {/* Footer */}
        <div className="text-sm text-muted-foreground space-y-1">
          <p>
            Powered by{" "}
            <a
              href="https://genlayer.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline font-semibold"
            >
              GenLayer
            </a>{" "}
            Intelligent Contracts
          </p>
          <p>
            Made with{" "}
            <span className="text-red-500 inline-block animate-pulse">&hearts;</span>{" "}
            by{" "}
            <span className="text-primary font-semibold">jennycruzy</span>
          </p>
        </div>
      </div>
    </div>
  );
}
