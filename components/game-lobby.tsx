"use client";

import React from "react"

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Play, Copy, Share2, UserPlus, Users, Crown, Loader2 } from "lucide-react";

interface RoomPlayer {
  id: string;
  name: string;
  joinedAt: number;
}

interface Room {
  code: string;
  host: string;
  players: RoomPlayer[];
  status: "waiting" | "started";
  createdAt: number;
}

interface GameLobbyProps {
  room: Room;
  myUsername: string;
  onStartGame: () => Promise<boolean>;
  onAddLocalPlayer: (name: string) => void;
  error: string | null;
}

export function GameLobby({
  room,
  myUsername,
  onStartGame,
  onAddLocalPlayer,
  error,
}: GameLobbyProps) {
  const [copied, setCopied] = useState(false);
  const [localPlayerName, setLocalPlayerName] = useState("");
  const [isStarting, setIsStarting] = useState(false);

  const isHost = room.host === myUsername;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(room.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddLocal = (e: React.FormEvent) => {
    e.preventDefault();
    if (localPlayerName.trim()) {
      onAddLocalPlayer(localPlayerName.trim());
      setLocalPlayerName("");
    }
  };

  const handleStart = async () => {
    setIsStarting(true);
    await onStartGame();
    setIsStarting(false);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex-1 container mx-auto px-4 py-8 max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tighter text-foreground">
            Game Lobby
          </h1>
          <p className="text-muted-foreground mt-1">
            {isHost
              ? "Share the room code and wait for players to join"
              : "Waiting for the host to start the game..."}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm text-center">
            {error}
          </div>
        )}

        {/* Room Code */}
        <Card className="bg-card border-primary/30 mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-center sm:text-left">
                <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Room Code</p>
                <p className="text-4xl font-mono font-bold text-primary tracking-[0.3em]">{room.code}</p>
              </div>
              <Button variant="outline" onClick={handleCopyCode} className="bg-transparent">
                {copied ? (
                  <><Copy className="w-4 h-4 mr-2" /> Copied!</>
                ) : (
                  <><Share2 className="w-4 h-4 mr-2" /> Copy Code</>
                )}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-3 text-center sm:text-left">
              Share this code with friends so they can join from the welcome screen
            </p>
          </CardContent>
        </Card>

        {/* Player List - Live from server */}
        <Card className="bg-card border-border mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Users className="w-5 h-5" />
              Players ({room.players.length}/15)
              <span className="ml-auto flex items-center gap-1.5 text-xs font-normal text-green-500">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                Live
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {room.players.map((player, idx) => (
                <div
                  key={player.id}
                  className={`flex items-center gap-3 p-3 rounded-lg border ${
                    player.name === myUsername
                      ? "border-primary/40 bg-primary/5"
                      : "border-border bg-card"
                  }`}
                >
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold text-primary">
                    {idx + 1}
                  </div>
                  <span className="font-medium text-foreground flex-1">
                    {player.name}
                    {player.name === myUsername && (
                      <span className="text-xs text-muted-foreground ml-2">(you)</span>
                    )}
                  </span>
                  {player.name === room.host && (
                    <span className="flex items-center gap-1 text-xs text-yellow-500">
                      <Crown className="w-3.5 h-3.5" />
                      Host
                    </span>
                  )}
                </div>
              ))}

              {room.players.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Waiting for players...
                </p>
              )}
            </div>

            {room.players.length < 2 && (
              <p className="text-xs text-muted-foreground text-center mt-4">
                Waiting for at least 1 more player to join...
              </p>
            )}
          </CardContent>
        </Card>

        {/* Add Local Players (host only, for testing or same-device play) */}
        {isHost && (
          <Card className="bg-card border-border mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm text-muted-foreground">
                <UserPlus className="w-4 h-4" />
                Add Local Player (same device)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddLocal} className="flex gap-2">
                <Input
                  type="text"
                  placeholder="Player name..."
                  value={localPlayerName}
                  onChange={(e) => setLocalPlayerName(e.target.value)}
                  className="flex-1"
                  maxLength={20}
                />
                <Button type="submit" variant="outline" disabled={!localPlayerName.trim() || room.players.length >= 15} className="bg-transparent">
                  <UserPlus className="w-4 h-4 mr-1" /> Add
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Start Game - Host only */}
        {isHost ? (
          <Button
            size="lg"
            className="w-full h-14 text-lg font-bold"
            disabled={room.players.length < 2 || isStarting}
            onClick={handleStart}
          >
            {isStarting ? (
              <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Starting...</>
            ) : room.players.length < 2 ? (
              <>{`Need ${2 - room.players.length} more player${room.players.length === 1 ? "" : "s"}`}</>
            ) : (
              <><Play className="w-5 h-5 mr-2" /> Start Game ({room.players.length} players)</>
            )}
          </Button>
        ) : (
          <div className="text-center p-6 rounded-lg border border-border bg-card">
            <Loader2 className="w-6 h-6 animate-spin text-primary mx-auto mb-3" />
            <p className="text-foreground font-medium">Waiting for host to start...</p>
            <p className="text-sm text-muted-foreground mt-1">
              The host ({room.host}) will start the game when ready
            </p>
          </div>
        )}
      </div>

      <footer className="border-t border-border py-6">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground space-y-2">
          <p>
            Powered by{" "}
            <a href="https://genlayer.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-semibold">
              GenLayer
            </a>{" "}
            Intelligent Contracts &amp; Optimistic Democracy
          </p>
          <p>
            Made with{" "}
            <span className="text-red-500 inline-block animate-pulse">{"\u2665"}</span>{" "}
            by <span className="text-primary font-semibold">jennycruzy</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
