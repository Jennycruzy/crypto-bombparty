"use client";

import React from "react"

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlayerList } from "@/components/player-list";
import {
  UserPlus,
  Play,
  Wallet,
  Zap,
  Trophy,
  Clock,
  Target,
} from "lucide-react";
import type { Player } from "@/lib/game-state";

interface GameLobbyProps {
  players: Player[];
  onAddPlayer: (name: string) => void;
  onRemovePlayer: (id: string) => void;
  onStartGame: () => void;
  isConnected: boolean;
  onConnectWallet: (key: string) => void;
}

export function GameLobby({
  players,
  onAddPlayer,
  onRemovePlayer,
  onStartGame,
  isConnected,
  onConnectWallet,
}: GameLobbyProps) {
  const [playerName, setPlayerName] = useState("");
  const [privateKey, setPrivateKey] = useState("");

  const handleAddPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (playerName.trim()) {
      onAddPlayer(playerName.trim());
      setPlayerName("");
    }
  };

  const handleConnect = () => {
    if (privateKey.trim()) {
      onConnectWallet(privateKey.trim());
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-background to-background" />

        <div className="relative container mx-auto px-4 py-12 md:py-20">
          {/* Title */}
          <div className="text-center mb-12">
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tighter mb-4">
              <span className="text-foreground">CRYPTO</span>
              <br />
              <span
                className="text-primary"
                style={{ textShadow: "0 0 40px hsl(var(--primary) / 0.5)" }}
              >
                BOMB PARTY
              </span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-md mx-auto">
              Name cryptocurrency tokens before the bomb explodes!
            </p>
          </div>

          {/* How to Play */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto mb-12">
            <Card className="bg-card/50 border-border">
              <CardContent className="pt-6 text-center">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-3">
                  <Target className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-1">Match Letters</h3>
                <p className="text-sm text-muted-foreground">
                  Name a crypto token containing the shown letters
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card/50 border-border">
              <CardContent className="pt-6 text-center">
                <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center mx-auto mb-3">
                  <Clock className="w-6 h-6 text-accent" />
                </div>
                <h3 className="font-semibold mb-1">Beat the Clock</h3>
                <p className="text-sm text-muted-foreground">
                  Answer before the timer runs out or lose a life
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card/50 border-border">
              <CardContent className="pt-6 text-center">
                <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-3">
                  <Trophy className="w-6 h-6 text-green-500" />
                </div>
                <h3 className="font-semibold mb-1">Last One Standing</h3>
                <p className="text-sm text-muted-foreground">
                  Be the last player with lives remaining to win
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 pb-20">
        <div className="grid lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Left Column - Wallet & Add Players */}
          <div className="space-y-6">
            {/* Wallet Connection */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Wallet className="w-5 h-5" />
                  GenLayer Wallet
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {isConnected ? (
                  <div className="flex items-center gap-2 text-green-500">
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    <span className="text-sm">Connected to GenLayer Testnet</span>
                  </div>
                ) : (
                  <>
                    <p className="text-sm text-muted-foreground">
                      Connect your wallet to record scores on-chain (optional)
                    </p>
                    <div className="flex gap-2">
                      <Input
                        type="password"
                        placeholder="Enter private key..."
                        value={privateKey}
                        onChange={(e) => setPrivateKey(e.target.value)}
                        className="flex-1"
                      />
                      <Button onClick={handleConnect} variant="outline">
                        <Zap className="w-4 h-4 mr-2" />
                        Connect
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      For demo purposes. In production, use MetaMask integration.
                    </p>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Add Player */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <UserPlus className="w-5 h-5" />
                  Add Players
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddPlayer} className="flex gap-2">
                  <Input
                    type="text"
                    placeholder="Enter player name..."
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    className="flex-1"
                    maxLength={20}
                  />
                  <Button type="submit" disabled={!playerName.trim()}>
                    <UserPlus className="w-4 h-4 mr-2" />
                    Add
                  </Button>
                </form>
                <p className="text-xs text-muted-foreground mt-2">
                  Add 2-8 players to start the game
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Player List & Start */}
          <div className="space-y-6">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-lg">Players ({players.length}/8)</CardTitle>
              </CardHeader>
              <CardContent>
                <PlayerList
                  players={players}
                  currentPlayerIndex={0}
                  isPlaying={false}
                />

                {players.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {players.map((player) => (
                      <Button
                        key={player.id}
                        variant="ghost"
                        size="sm"
                        className="w-full justify-between text-muted-foreground hover:text-destructive"
                        onClick={() => onRemovePlayer(player.id)}
                      >
                        Remove {player.name}
                        <span>×</span>
                      </Button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Start Game Button */}
            <Button
              size="lg"
              className="w-full h-14 text-lg font-bold bg-primary hover:bg-primary/90 animate-pulse-glow"
              disabled={players.length < 2}
              onClick={onStartGame}
            >
              <Play className="w-5 h-5 mr-2" />
              {players.length < 2
                ? `Need ${2 - players.length} more player${players.length === 1 ? "" : "s"}`
                : "Start Game"}
            </Button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-border py-6">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground space-y-2">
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
      </footer>
    </div>
  );
}
