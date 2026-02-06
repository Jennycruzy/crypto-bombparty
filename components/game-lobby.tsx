"use client";

import React from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlayerList } from "@/components/player-list";
import { UserPlus, Play, Trophy, Clock, Target, Users, Share2 } from "lucide-react";
import type { Player } from "@/lib/game-state";

interface GameLobbyProps {
  players: Player[];
  roomCode: string;
  onAddPlayer: (name: string) => void;
  onRemovePlayer: (id: string) => void;
  onStartGame: () => void;
  onJoinRoom: (code: string, name: string) => void;
}

export function GameLobby({
  players,
  roomCode,
  onAddPlayer,
  onRemovePlayer,
  onStartGame,
  onJoinRoom,
}: GameLobbyProps) {
  const [playerName, setPlayerName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [joinName, setJoinName] = useState("");
  const [showJoin, setShowJoin] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleAddPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (playerName.trim() && players.length < 15) {
      onAddPlayer(playerName.trim());
      setPlayerName("");
    }
  };

  const handleJoinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (joinCode.trim() && joinName.trim()) {
      onJoinRoom(joinCode.trim(), joinName.trim());
      setJoinCode("");
      setJoinName("");
      setShowJoin(false);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(roomCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
                  Answer before the bomb explodes. Sessions last max 15 minutes.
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
          {/* Left Column - Add Players */}
          <div className="space-y-6">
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
                  Add 2-15 players to start the game ({players.length}/15)
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Room Code, Join, Player List & Start */}
          <div className="space-y-6">
            {/* Room Code */}
            <Card className="bg-card border-primary/30">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Room Code</p>
                    <p className="text-2xl font-mono font-bold text-primary tracking-wider">{roomCode}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={handleCopyCode} className="bg-transparent">
                      <Share2 className="w-4 h-4 mr-1" />
                      {copied ? "Copied!" : "Share"}
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setShowJoin(!showJoin)} className="bg-transparent">
                      <Users className="w-4 h-4 mr-1" />
                      Join
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Share this code with friends so they can join your room
                </p>

                {showJoin && (
                  <form onSubmit={handleJoinRoom} className="mt-4 space-y-2 border-t border-border pt-4">
                    <p className="text-sm font-medium text-foreground">Join a Room</p>
                    <Input
                      type="text"
                      placeholder="Enter room code..."
                      value={joinCode}
                      onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                      className="font-mono"
                      maxLength={6}
                    />
                    <Input
                      type="text"
                      placeholder="Your name..."
                      value={joinName}
                      onChange={(e) => setJoinName(e.target.value)}
                      maxLength={20}
                    />
                    <Button type="submit" disabled={!joinCode.trim() || !joinName.trim()} className="w-full">
                      <Users className="w-4 h-4 mr-2" />
                      Join Room
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-lg">Players ({players.length}/15)</CardTitle>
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
            Intelligent Contracts &amp; Optimistic Democracy
          </p>
          <p>
            Made with{" "}
            <span className="text-red-500 inline-block animate-pulse">{"\u2665"}</span>{" "}
            by{" "}
            <span className="text-primary font-semibold">jennycruzy</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
