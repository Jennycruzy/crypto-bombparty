"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Trophy,
  RotateCcw,
  Crown,
  Shield,
  Vote,
  Cpu,
  Skull,
  Star,
} from "lucide-react";
import type { Player, LeaderboardEntry } from "@/lib/game-state";
import { SESSION_MAX_SECONDS } from "@/lib/game-state";

interface GameOverProps {
  winner: Player | null;
  players: Player[];
  usedTokens: string[];
  leaderboard: LeaderboardEntry[];
  sessionTimeRemaining: number;
  onPlayAgain: () => void;
}

function getPositionLabel(pos: number): string {
  const labels = [
    "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th",
    "9th", "10th", "11th", "12th", "13th", "14th", "15th",
  ];
  return labels[pos - 1] || `${pos}th`;
}

function getPositionColor(pos: number): string {
  if (pos === 1) return "bg-yellow-500 text-yellow-950";
  if (pos === 2) return "bg-gray-400 text-gray-900";
  if (pos === 3) return "bg-amber-700 text-amber-100";
  return "bg-muted text-muted-foreground";
}

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs}s`;
}

export function GameOver({
  winner,
  players,
  usedTokens,
  leaderboard,
  sessionTimeRemaining,
  onPlayAgain,
}: GameOverProps) {
  const timePlayed = SESSION_MAX_SECONDS - sessionTimeRemaining;
  const timedOut = sessionTimeRemaining <= 0;

  // Build leaderboard from players if not provided (fallback)
  const entries: LeaderboardEntry[] =
    leaderboard.length > 0
      ? leaderboard.slice(0, 15)
      : [...players]
          .sort((a, b) => b.score - a.score)
          .map((p, idx) => ({
            position: idx + 1,
            name: p.name,
            score: p.score,
            lives: p.lives,
            eliminationOrder: p.eliminationOrder,
            isWinner: idx === 0 && p.isActive,
          }))
          .slice(0, 15);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center p-4 py-8">
        <div className="w-full max-w-3xl mx-auto space-y-8">
          {/* Winner Announcement */}
          <div className="text-center space-y-4">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/20">
              <Trophy
                className="w-10 h-10 text-primary"
                style={{
                  filter: "drop-shadow(0 0 20px hsl(var(--primary) / 0.8))",
                }}
              />
            </div>

            <h1 className="text-4xl md:text-6xl font-bold">
              <span className="text-muted-foreground">GAME</span>
              <br />
              <span
                className="text-primary"
                style={{
                  textShadow: "0 0 30px hsl(var(--primary) / 0.5)",
                }}
              >
                OVER
              </span>
            </h1>

            {timedOut && (
              <p className="text-sm text-accent font-medium">
                Session time limit reached (15 minutes)
              </p>
            )}

            {winner && (
              <div className="space-y-2">
                <p className="text-lg text-muted-foreground">Winner</p>
                <div className="flex items-center justify-center gap-3">
                  <Crown className="w-7 h-7 text-yellow-500" />
                  <span
                    className="text-3xl md:text-5xl font-bold text-primary"
                    style={{
                      textShadow: "0 0 20px hsl(var(--primary) / 0.5)",
                    }}
                  >
                    {winner.name}
                  </span>
                  <Crown className="w-7 h-7 text-yellow-500" />
                </div>
                <p className="text-muted-foreground">
                  with {winner.score} points
                </p>
              </div>
            )}
          </div>

          {/* Leaderboard */}
          <Card className="bg-card border-border">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-center gap-2 text-lg">
                <Star className="w-5 h-5 text-yellow-500" />
                Session Leaderboard
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {entries.map((entry) => (
                  <div
                    key={entry.position}
                    className={`
                      flex items-center justify-between p-3 rounded-lg transition-all
                      ${entry.isWinner ? "bg-primary/10 border border-primary/30" : "bg-muted/30"}
                    `}
                  >
                    <div className="flex items-center gap-3">
                      {/* Position badge */}
                      <span
                        className={`
                          w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs
                          ${getPositionColor(entry.position)}
                        `}
                      >
                        {getPositionLabel(entry.position)}
                      </span>

                      {/* Name and status */}
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-medium ${
                            !entry.isWinner && entry.lives <= 0
                              ? "line-through text-muted-foreground"
                              : "text-foreground"
                          }`}
                        >
                          {entry.name}
                        </span>
                        {entry.isWinner && (
                          <Crown className="w-4 h-4 text-yellow-500" />
                        )}
                        {entry.lives <= 0 && (
                          <Skull className="w-4 h-4 text-muted-foreground" />
                        )}
                      </div>
                    </div>

                    {/* Score */}
                    <div className="flex items-center gap-3">
                      {entry.lives > 0 && (
                        <span className="text-xs text-muted-foreground">
                          {entry.lives} lives
                        </span>
                      )}
                      <span className="font-mono font-bold text-primary min-w-[4ch] text-right">
                        {entry.score}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Game Stats */}
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="bg-card rounded-lg p-4 border border-border">
              <p className="text-2xl font-bold text-primary">
                {usedTokens.length}
              </p>
              <p className="text-xs text-muted-foreground">Tokens Named</p>
            </div>
            <div className="bg-card rounded-lg p-4 border border-border">
              <p className="text-2xl font-bold text-primary">
                {players.length}
              </p>
              <p className="text-xs text-muted-foreground">Players</p>
            </div>
            <div className="bg-card rounded-lg p-4 border border-border">
              <p className="text-2xl font-bold text-primary">
                {formatDuration(timePlayed)}
              </p>
              <p className="text-xs text-muted-foreground">Duration</p>
            </div>
          </div>

          {/* GenLayer Showcase */}
          <Card className="bg-card border-primary/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-center text-sm text-primary uppercase tracking-widest">
                Powered by GenLayer
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex flex-col items-center text-center gap-2 p-3">
                  <div className="w-10 h-10 rounded-full bg-primary/15 flex items-center justify-center">
                    <Cpu className="w-5 h-5 text-primary" />
                  </div>
                  <h4 className="text-sm font-semibold text-foreground">
                    Intelligent Contracts
                  </h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Game logic validated through AI-powered smart contracts that
                    understand crypto token names and verify answers
                    intelligently.
                  </p>
                </div>

                <div className="flex flex-col items-center text-center gap-2 p-3">
                  <div className="w-10 h-10 rounded-full bg-primary/15 flex items-center justify-center">
                    <Vote className="w-5 h-5 text-primary" />
                  </div>
                  <h4 className="text-sm font-semibold text-foreground">
                    Optimistic Democracy
                  </h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Multiple validator nodes reach consensus on game results
                    through democratic voting, ensuring fair and tamper-proof
                    outcomes.
                  </p>
                </div>

                <div className="flex flex-col items-center text-center gap-2 p-3">
                  <div className="w-10 h-10 rounded-full bg-primary/15 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-primary" />
                  </div>
                  <h4 className="text-sm font-semibold text-foreground">
                    On-Chain Verification
                  </h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Leaderboard results and game state are recorded on-chain,
                    providing transparent and verifiable competition records.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Play Again */}
          <Button
            size="lg"
            className="w-full max-w-sm mx-auto flex h-14 text-lg font-bold bg-primary text-primary-foreground hover:bg-primary/90 animate-pulse-glow"
            onClick={onPlayAgain}
          >
            <RotateCcw className="w-5 h-5 mr-2" />
            Play Again
          </Button>

          {/* Footer */}
          <div className="text-center text-sm text-muted-foreground space-y-1 pb-4">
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
              Intelligent Contracts &amp; Optimistic Democracy
            </p>
            <p>
              Made with{" "}
              <span className="text-red-500 inline-block animate-pulse">
                {"\u2665"}
              </span>{" "}
              by <span className="text-primary font-semibold">jennycruzy</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
