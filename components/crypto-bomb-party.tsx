"use client";

import { GameProvider, useGame } from "@/lib/game-state";
import { WelcomeScreen } from "@/components/welcome-screen";
import { GameLobby } from "@/components/game-lobby";
import { GameScreen } from "@/components/game-screen";
import { GameOver } from "@/components/game-over";

function GameContent() {
  const {
    state,
    createRoom,
    joinAndEnter,
    addPlayer,
    removePlayer,
    joinRoom,
    startGame,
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

  if (state.gamePhase === "welcome") {
    return (
      <WelcomeScreen
        onCreateRoom={createRoom}
        onJoinRoom={joinAndEnter}
      />
    );
  }

  if (state.gamePhase === "lobby") {
    return (
      <GameLobby
        players={state.players}
        roomCode={state.roomCode}
        onAddPlayer={addPlayer}
        onRemovePlayer={removePlayer}
        onStartGame={startGame}
        onJoinRoom={joinRoom}
      />
    );
  }

  if (state.gamePhase === "gameOver") {
    return (
      <GameOver
        winner={state.winner}
        players={state.players}
        usedTokens={state.usedTokens}
        leaderboard={state.leaderboard}
        sessionTimeRemaining={state.sessionTimeRemaining}
        onPlayAgain={resetGame}
      />
    );
  }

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

export function CryptoBombParty() {
  return (
    <GameProvider>
      <GameContent />
    </GameProvider>
  );
}
