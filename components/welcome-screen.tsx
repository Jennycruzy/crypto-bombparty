"use client";

import React from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Target, Clock, Trophy, Plus, LogIn, Loader2 } from "lucide-react";

interface WelcomeScreenProps {
  onCreateRoom: (username: string) => Promise<boolean>;
  onJoinRoom: (username: string, roomCode: string) => Promise<boolean>;
  error: string | null;
  isLoading: boolean;
}

export function WelcomeScreen({ onCreateRoom, onJoinRoom, error, isLoading }: WelcomeScreenProps) {
  const [username, setUsername] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [mode, setMode] = useState<"initial" | "create" | "join">("initial");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim().length >= 2) {
      await onCreateRoom(username.trim());
    }
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim().length >= 2 && roomCode.trim().length >= 4) {
      await onJoinRoom(username.trim(), roomCode.trim().toUpperCase());
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="relative overflow-hidden flex-1 flex flex-col items-center justify-center px-4 py-12">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-background to-background" />

        <div className="relative text-center mb-10">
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
          <p className="text-lg md:text-xl text-muted-foreground max-w-md mx-auto text-balance">
            Name cryptocurrency tokens before the bomb explodes!
          </p>
        </div>

        {/* How to Play */}
        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl w-full mx-auto mb-10">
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

        {/* Sign Up Area */}
        <div className="relative w-full max-w-md mx-auto">
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm text-center">
              {error}
            </div>
          )}

          {mode === "initial" && (
            <Card className="bg-card border-border">
              <CardHeader className="text-center">
                <CardTitle className="text-xl">Enter Your Username</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  type="text"
                  placeholder="Choose a username..."
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  maxLength={20}
                  className="text-center text-lg h-12"
                  autoFocus
                />
                <p className="text-xs text-center text-muted-foreground">
                  Minimum 2 characters. This is your display name in-game.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    size="lg"
                    className="h-12"
                    disabled={username.trim().length < 2}
                    onClick={() => setMode("create")}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Create Room
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-12 bg-transparent"
                    disabled={username.trim().length < 2}
                    onClick={() => setMode("join")}
                  >
                    <LogIn className="w-4 h-4 mr-2" />
                    Join Room
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {mode === "create" && (
            <Card className="bg-card border-border">
              <CardHeader className="text-center">
                <CardTitle className="text-xl">Create a New Room</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreate} className="space-y-4">
                  <div className="bg-muted/50 rounded-lg p-3 text-center">
                    <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Playing as</p>
                    <p className="text-lg font-bold text-foreground">{username}</p>
                  </div>
                  <Button type="submit" size="lg" className="w-full h-12 text-lg font-bold" disabled={isLoading}>
                    {isLoading ? (
                      <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Creating...</>
                    ) : (
                      <><Plus className="w-5 h-5 mr-2" /> Create Room</>
                    )}
                  </Button>
                  <Button type="button" variant="ghost" className="w-full" onClick={() => setMode("initial")} disabled={isLoading}>
                    Back
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          {mode === "join" && (
            <Card className="bg-card border-border">
              <CardHeader className="text-center">
                <CardTitle className="text-xl">Join a Room</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleJoin} className="space-y-4">
                  <div className="bg-muted/50 rounded-lg p-3 text-center">
                    <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Playing as</p>
                    <p className="text-lg font-bold text-foreground">{username}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-2 text-foreground">Room Code</p>
                    <Input
                      type="text"
                      placeholder="Enter 6-character room code..."
                      value={roomCode}
                      onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                      maxLength={6}
                      className="text-center text-2xl font-mono tracking-widest h-14"
                      autoFocus
                    />
                  </div>
                  <Button type="submit" size="lg" className="w-full h-12 text-lg font-bold" disabled={roomCode.trim().length < 4 || isLoading}>
                    {isLoading ? (
                      <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Joining...</>
                    ) : (
                      <><LogIn className="w-5 h-5 mr-2" /> Join Room</>
                    )}
                  </Button>
                  <Button type="button" variant="ghost" className="w-full" onClick={() => setMode("initial")} disabled={isLoading}>
                    Back
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}
        </div>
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
