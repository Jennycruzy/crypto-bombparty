"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { GameProvider, useGame, setLiveTokenList } from "@/lib/game-state";
import { useRoom } from "@/hooks/use-room";
import { useTokens } from "@/hooks/use-tokens";
import { WelcomeScreen } from "@/components/welcome-screen";
import { GameLobby } from "@/components/game-lobby";
import { GameScreen } from "@/components/game-screen";
import { GameOver } from "@/components/game-over";

function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function GameContent() {
  const {
    state,
    syncAndStart,
    submitAnswer,
    nextTurn,
    decrementTime,
    handleTimeout,
    setCurrentInput,
    setInputError,
    setLastResult,
    decrementSessionTime,
    handleSessionTimeout,
    resetGame,
  } = useGame();

  const {
    room,
    error: roomError,
    isLoading,
    createRoom,
    joinRoom,
    startGame: startRoomGame,
  } = useRoom();

  // Fetch live tokens from CoinGecko/CoinMarketCap and sync into game validator
  const { tokens: liveTokens } = useTokens();

  useEffect(() => {
    if (liveTokens.length > 0) {
      setLiveTokenList(liveTokens);
    }
  }, [liveTokens]);

  const [myUsername, setMyUsername] = useState<string | null>(null);
  const [phase, setPhase] = useState<
    "welcome" | "lobby" | "playing" | "gameOver"
  >("welcome");
  const hasStartedRef = useRef(false);

  // When the room status changes to "started" (from polling), transition to playing
  useEffect(() => {
    if (
      room?.status === "started" &&
      phase === "lobby" &&
      !hasStartedRef.current
    ) {
      hasStartedRef.current = true;
      const names = room.players.map((p) => p.name);
      syncAndStart(names);
      setPhase("playing");
    }
  }, [room?.status, phase, room?.players, syncAndStart]);

  // Detect game over from local state
  useEffect(() => {
    if (state.gamePhase === "gameOver" && phase === "playing") {
      setPhase("gameOver");
    }
  }, [state.gamePhase, phase]);

  const handleCreateRoom = useCallback(
    async (username: string): Promise<boolean> => {
      const code = generateRoomCode();
      const success = await createRoom(username, code);
      if (success) {
        setMyUsername(username);
        hasStartedRef.current = false;
        setPhase("lobby");
      }
      return success;
    },
    [createRoom],
  );

  const handleJoinRoom = useCallback(
    async (username: string, roomCode: string): Promise<boolean> => {
      const success = await joinRoom(username, roomCode);
      if (success) {
        setMyUsername(username);
        hasStartedRef.current = false;
        setPhase("lobby");
      }
      return success;
    },
    [joinRoom],
  );

  const handleStartGame = useCallback(async (): Promise<boolean> => {
    if (!myUsername) return false;
    return await startRoomGame(myUsername);
  }, [myUsername, startRoomGame]);

  const handleAddLocalPlayer = useCallback(
    (name: string) => {
      if (room) {
        fetch("/api/room", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "join",
            username: name,
            roomCode: room.code,
          }),
        });
      }
    },
    [room],
  );

  const handlePlayAgain = useCallback(() => {
    resetGame();
    setMyUsername(null);
    hasStartedRef.current = false;
    setPhase("welcome");
  }, [resetGame]);

  if (phase === "welcome") {
    return (
      <WelcomeScreen
        onCreateRoom={handleCreateRoom}
        onJoinRoom={handleJoinRoom}
        error={roomError}
        isLoading={isLoading}
      />
    );
  }

  if (phase === "lobby" && room && myUsername) {
    return (
      <GameLobby
        room={room}
        myUsername={myUsername}
        onStartGame={handleStartGame}
        onAddLocalPlayer={handleAddLocalPlayer}
        error={roomError}
      />
    );
  }

  if (phase === "gameOver") {
    return (
      <GameOver
        winner={state.winner}
        players={state.players}
        usedTokens={state.usedTokens}
        leaderboard={state.leaderboard}
        sessionTimeRemaining={state.sessionTimeRemaining}
        onPlayAgain={handlePlayAgain}
      />
    );
  }

  if (phase === "playing") {
    return (
      <GameScreen
        players={state.players}
        currentPlayerIndex={state.currentPlayerIndex}
        currentLetters={state.currentLetters}
        timeRemaining={state.timeRemaining}
        maxTime={state.maxTime}
        roundNumber={state.roundNumber}
        usedTokens={state.usedTokens}
        currentInput={state.currentInput}
        inputError={state.inputError}
        lastResult={state.lastResult}
        sessionTimeRemaining={state.sessionTimeRemaining}
        onInputChange={setCurrentInput}
        onSubmit={submitAnswer}
        onNextTurn={nextTurn}
        onDecrementTime={decrementTime}
        onHandleTimeout={handleTimeout}
        onSetInputError={setInputError}
        onSetLastResult={setLastResult}
        onDecrementSessionTime={decrementSessionTime}
        onSessionTimeout={handleSessionTimeout}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <p className="text-muted-foreground">Loading...</p>
    </div>
  );
}

export function CryptoBombParty() {
  return (
    <GameProvider>
      <GameContent />
    </GameProvider>
  );
}
