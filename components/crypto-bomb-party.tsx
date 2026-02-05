"use client";

import { useGameStore } from "@/lib/game-store";
import { GameLobby } from "@/components/game-lobby";
import { GameScreen } from "@/components/game-screen";
import { GameOver } from "@/components/game-over";

export function CryptoBombParty() {
  const {
    gamePhase,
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
    winner,
    isConnected,
    addPlayer,
    removePlayer,
    startGame,
    submitAnswer,
    nextTurn,
    decrementTime,
    handleTimeout,
    setCurrentInput,
    setInputError,
    setLastResult,
    connectWallet,
    resetGame,
  } = useGameStore();

  if (gamePhase === "lobby") {
    return (
      <GameLobby
        players={players}
        onAddPlayer={addPlayer}
        onRemovePlayer={removePlayer}
        onStartGame={startGame}
        isConnected={isConnected}
        onConnectWallet={connectWallet}
      />
    );
  }

  if (gamePhase === "gameOver") {
    return (
      <GameOver
        winner={winner}
        players={players}
        usedTokens={usedTokens}
        onPlayAgain={resetGame}
      />
    );
  }

  return (
    <GameScreen
      players={players}
      currentPlayerIndex={currentPlayerIndex}
      currentLetters={currentLetters}
      timeRemaining={timeRemaining}
      maxTime={maxTime}
      roundNumber={roundNumber}
      usedTokens={usedTokens}
      currentInput={currentInput}
      inputError={inputError}
      lastResult={lastResult}
      onInputChange={setCurrentInput}
      onSubmit={submitAnswer}
      onNextTurn={nextTurn}
      onDecrementTime={decrementTime}
      onHandleTimeout={handleTimeout}
      onSetInputError={setInputError}
      onSetLastResult={setLastResult}
    />
  );
}
