"use client";

import { GameProvider, useGame } from "@/lib/game-context";
import { GameLobby } from "@/components/game-lobby";
import { GameScreen } from "@/components/game-screen";
import { GameOver } from "@/components/game-over";

function GameContent() {
  const {
    state,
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
  } = useGame();

  if (state.gamePhase === "lobby") {
    return (
      <GameLobby
        players={state.players}
        onAddPlayer={addPlayer}
        onRemovePlayer={removePlayer}
        onStartGame={startGame}
        isConnected={state.isConnected}
        onConnectWallet={connectWallet}
      />
    );
  }

  if (state.gamePhase === "gameOver") {
    return (
      <GameOver
        winner={state.winner}
        players={state.players}
        usedTokens={state.usedTokens}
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

export function CryptoBombParty() {
  return (
    <GameProvider>
      <GameContent />
    </GameProvider>
  );
}
