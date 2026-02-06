"use client";

import React from "react"

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlayerList } from "@/components/player-list";
import { UserPlus, Play, Users, Share2, Copy } from "lucide-react";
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
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex-1 container mx-auto px-4 py-8 max-w-3xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tighter text-foreground">
            Game Lobby
          </h1>
          <p className="text-muted-foreground mt-1">
            Waiting for players to join...
          </p>
        </div>

        {/* Room Code Card */}
        <Card className="bg-card border-primary/30 mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-center sm:text-left">
                <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">
                  Room Code
                </p>
                <p className="text-4xl font-mono font-bold text-primary tracking-[0.3em]">
                  {roomCode}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={handleCopyCode}
                  className="bg-transparent"
                >
                  {copied ? (
                    <>
                      <Copy className="w-4 h-4 mr-2" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4 mr-2" />
                      Copy Code
                    </>
                  )}
                </Button>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-3 text-center sm:text-left">
              Share this code with friends so they can join your room
            </p>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Add Player */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <UserPlus className="w-5 h-5" />
                Add Player
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <form onSubmit={handleAddPlayer} className="flex gap-2">
                <Input
                  type="text"
                  placeholder="Player name..."
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  className="flex-1"
                  maxLength={20}
                />
                <Button
                  type="submit"
                  disabled={!playerName.trim() || players.length >= 15}
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  Add
                </Button>
              </form>
              <p className="text-xs text-muted-foreground">
                {players.length}/15 players
              </p>

              {/* Toggle join */}
              <Button
                variant="ghost"
                size="sm"
                className="w-full text-muted-foreground"
                onClick={() => setShowJoin(!showJoin)}
              >
                <Users className="w-4 h-4 mr-2" />
                {showJoin ? "Hide join form" : "Join another room instead"}
              </Button>

              {showJoin && (
                <form
                  onSubmit={handleJoinRoom}
                  className="space-y-2 border-t border-border pt-3"
                >
                  <Input
                    type="text"
                    placeholder="Room code..."
                    value={joinCode}
                    onChange={(e) =>
                      setJoinCode(e.target.value.toUpperCase())
                    }
                    className="font-mono text-center"
                    maxLength={6}
                  />
                  <Input
                    type="text"
                    placeholder="Your name..."
                    value={joinName}
                    onChange={(e) => setJoinName(e.target.value)}
                    maxLength={20}
                  />
                  <Button
                    type="submit"
                    disabled={!joinCode.trim() || !joinName.trim()}
                    className="w-full bg-transparent"
                    variant="outline"
                  >
                    <Users className="w-4 h-4 mr-2" />
                    Join Room
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>

          {/* Player List */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-lg">
                Players ({players.length}/15)
              </CardTitle>
            </CardHeader>
            <CardContent>
              {players.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No players yet. Add players to get started!
                </p>
              ) : (
                <>
                  <PlayerList
                    players={players}
                    currentPlayerIndex={0}
                    isPlaying={false}
                  />
                  {players.length > 0 && (
                    <div className="mt-3 space-y-1">
                      {players.map((player) => (
                        <Button
                          key={player.id}
                          variant="ghost"
                          size="sm"
                          className="w-full justify-between text-xs text-muted-foreground hover:text-destructive"
                          onClick={() => onRemovePlayer(player.id)}
                        >
                          Remove {player.name}
                          <span>x</span>
                        </Button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Start Game */}
        <div className="mt-8">
          <Button
            size="lg"
            className="w-full h-14 text-lg font-bold bg-primary hover:bg-primary/90"
            disabled={players.length < 2}
            onClick={onStartGame}
          >
            <Play className="w-5 h-5 mr-2" />
            {players.length < 2
              ? `Need ${2 - players.length} more player${players.length === 1 ? "" : "s"}`
              : `Start Game (${players.length} players)`}
          </Button>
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
            <span className="text-red-500 inline-block animate-pulse">
              {"\u2665"}
            </span>{" "}
            by{" "}
            <span className="text-primary font-semibold">jennycruzy</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
