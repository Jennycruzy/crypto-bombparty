"use client";

import { useEffect, useState, useCallback } from "react";
import { Bomb } from "@/components/bomb";
import { LetterDisplay } from "@/components/letter-display";
import { GameInput } from "@/components/game-input";
import { PlayerList } from "@/components/player-list";
import { UsedTokens } from "@/components/used-tokens";
import { Timer, Shield, Vote } from "lucide-react";
import type { Player } from "@/lib/game-state";

interface GameScreenProps {
  players: Player[];
  currentPlayerIndex: number;
  currentLetters: string;
  timeRemaining: number;
  maxTime: number;
  roundNumber: number;
  usedTokens: string[];
  currentInput: string;
  inputError: string | null;
  lastResult: "correct" | "wrong" | "timeout" | null;
  sessionTimeRemaining: number;
  onInputChange: (value: string) => void;
  onSubmit: (answer: string) => "correct" | "wrong" | "duplicate";
  onNextTurn: () => void;
  onDecrementTime: () => void;
  onHandleTimeout: () => void;
  onSetInputError: (error: string | null) => void;
  onSetLastResult: (result: "correct" | "wrong" | "timeout" | null) => void;
  onDecrementSessionTime: () => void;
  onSessionTimeout: () => void;
}

function formatSessionTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

export function GameScreen({
  players,
  currentPlayerIndex,
  currentLetters,
  timeRemaining,
  maxTime,
  roundNumber,
  usedTokens,
  currentInput,
  inputError,
  lastResult,
  sessionTimeRemaining,
  onInputChange,
  onSubmit,
  onNextTurn,
  onDecrementTime,
  onHandleTimeout,
  onSetInputError,
  onSetLastResult,
  onDecrementSessionTime,
  onSessionTimeout,
}: GameScreenProps) {
  const [isExploding, setIsExploding] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const currentPlayer = players[currentPlayerIndex];

  // Per-turn timer
  useEffect(() => {
    if (isPaused || isExploding) return;
    const timer = setInterval(() => {
      if (timeRemaining > 0) onDecrementTime();
    }, 1000);
    return () => clearInterval(timer);
  }, [timeRemaining, isPaused, isExploding, onDecrementTime]);

  // Session timer (15 minutes)
  useEffect(() => {
    if (isPaused || isExploding) return;
    const timer = setInterval(() => {
      if (sessionTimeRemaining > 0) {
        onDecrementSessionTime();
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [sessionTimeRemaining, isPaused, isExploding, onDecrementSessionTime]);

  // Session timeout handler
  useEffect(() => {
    if (sessionTimeRemaining === 0) {
      onSessionTimeout();
    }
  }, [sessionTimeRemaining, onSessionTimeout]);

  // Handle per-turn timeout
  useEffect(() => {
    if (timeRemaining === 0 && !isExploding) {
      setIsExploding(true);
      onHandleTimeout();
      setTimeout(() => {
        setIsExploding(false);
        onNextTurn();
      }, 1500);
    }
  }, [timeRemaining, isExploding, onHandleTimeout, onNextTurn]);

  const handleSubmit = useCallback(
    (answer: string) => {
      const result = onSubmit(answer);
      if (result === "duplicate") {
        onSetInputError("Token already used!");
        return;
      }
      if (result === "correct") {
        onSetLastResult("correct");
        setIsPaused(true);
        setTimeout(() => {
          setIsPaused(false);
          onNextTurn();
        }, 1000);
      } else {
        onSetLastResult("wrong");
        onSetInputError("Not a valid crypto token!");
      }
    },
    [onSubmit, onSetInputError, onSetLastResult, onNextTurn],
  );

  const sessionUrgent = sessionTimeRemaining <= 60;
  const sessionWarning = sessionTimeRemaining <= 180 && !sessionUrgent;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl md:text-2xl font-bold">
            <span className="text-foreground">CRYPTO</span>{" "}
            <span className="text-primary">BOMB</span>
          </h1>

          <div className="flex items-center gap-4 text-sm">
            {/* Session Timer */}
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${
                sessionUrgent
                  ? "border-destructive bg-destructive/10 text-destructive animate-pulse"
                  : sessionWarning
                    ? "border-yellow-500 bg-yellow-500/10 text-yellow-500"
                    : "border-border bg-card text-muted-foreground"
              }`}
            >
              <Timer className="w-4 h-4" />
              <span className="font-mono font-bold">
                {formatSessionTime(sessionTimeRemaining)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Round</span>
              <span className="font-mono font-bold text-primary">
                {roundNumber}
              </span>
            </div>
            <div className="hidden md:flex items-center gap-2">
              <span className="text-muted-foreground">Tokens</span>
              <span className="font-mono font-bold">{usedTokens.length}</span>
            </div>
          </div>
        </div>

        {/* GenLayer Consensus Banner */}
        <div className="border-t border-border bg-primary/5 px-4 py-1.5">
          <div className="container mx-auto flex items-center justify-center gap-6 text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Shield className="w-3 h-3 text-primary" />
              <span>Intelligent Contract Validated</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Vote className="w-3 h-3 text-primary" />
              <span>Optimistic Democracy Consensus</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Game Area */}
      <main className="flex-1 container mx-auto px-4 py-6 md:py-10">
        <div className="grid lg:grid-cols-[1fr,300px] gap-8 max-w-6xl mx-auto">
          <div className="space-y-8">
            {/* Current Player Banner */}
            <div className="text-center">
              <p className="text-muted-foreground text-sm uppercase tracking-widest mb-1">
                Current Turn
              </p>
              <h2
                className="text-3xl md:text-4xl font-bold text-primary"
                style={{ textShadow: "0 0 20px hsl(var(--primary) / 0.5)" }}
              >
                {currentPlayer?.name || "Player"}
              </h2>
            </div>

            {/* Letters Display */}
            <div className="text-center space-y-2">
              <p className="text-sm text-muted-foreground uppercase tracking-widest">
                Name a token containing
              </p>
              <LetterDisplay letters={currentLetters} />
            </div>

            {/* Bomb */}
            <div className="flex justify-center py-4">
              <Bomb
                timeRemaining={timeRemaining}
                maxTime={maxTime}
                isExploding={isExploding}
              />
            </div>

            {/* Input */}
            <GameInput
              currentInput={currentInput}
              onInputChange={onInputChange}
              onSubmit={handleSubmit}
              disabled={isExploding || isPaused}
              error={inputError}
              lastResult={lastResult}
              requiredLetters={currentLetters}
              playerName={currentPlayer?.name}
            />

            {/* Used Tokens */}
            <UsedTokens tokens={usedTokens} />
          </div>

          {/* Sidebar - Players */}
          <aside className="lg:border-l lg:border-border lg:pl-8">
            <PlayerList
              players={players}
              currentPlayerIndex={currentPlayerIndex}
              isPlaying={true}
            />
          </aside>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-4 mt-auto">
        <div className="container mx-auto px-4 text-center text-xs text-muted-foreground space-y-1">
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
              {"&hearts;"}
            </span>{" "}
            by <span className="text-primary font-semibold">jennycruzy</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
