"use client";

import { useState, useEffect, useCallback, useRef } from "react";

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

interface UseRoomReturn {
  room: Room | null;
  error: string | null;
  isLoading: boolean;
  createRoom: (username: string, roomCode: string) => Promise<boolean>;
  joinRoom: (username: string, roomCode: string) => Promise<boolean>;
  startGame: (username: string) => Promise<boolean>;
  leaveRoom: (username: string) => Promise<void>;
}

export function useRoom(): UseRoomReturn {
  const [room, setRoom] = useState<Room | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const roomCodeRef = useRef<string | null>(null);

  // Poll for room updates every 2 seconds
  const startPolling = useCallback((code: string) => {
    roomCodeRef.current = code;
    if (pollingRef.current) clearInterval(pollingRef.current);

    const poll = async () => {
      try {
        const res = await fetch("/api/room", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "get", roomCode: code }),
        });
        if (res.ok) {
          const data = await res.json();
          setRoom(data.room);
        }
      } catch {
        // Silently retry on network errors
      }
    };

    // Poll immediately then every 2 seconds
    poll();
    pollingRef.current = setInterval(poll, 2000);
  }, []);

  const stopPolling = useCallback(() => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
    roomCodeRef.current = null;
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => stopPolling();
  }, [stopPolling]);

  const createRoom = useCallback(
    async (username: string, roomCode: string): Promise<boolean> => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/room", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "create", username, roomCode }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Failed to create room");
          setIsLoading(false);
          return false;
        }
        setRoom(data.room);
        startPolling(roomCode);
        setIsLoading(false);
        return true;
      } catch {
        setError("Network error. Please try again.");
        setIsLoading(false);
        return false;
      }
    },
    [startPolling],
  );

  const joinRoom = useCallback(
    async (username: string, roomCode: string): Promise<boolean> => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/room", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "join", username, roomCode }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Failed to join room");
          setIsLoading(false);
          return false;
        }
        setRoom(data.room);
        startPolling(roomCode);
        setIsLoading(false);
        return true;
      } catch {
        setError("Network error. Please try again.");
        setIsLoading(false);
        return false;
      }
    },
    [startPolling],
  );

  const startGame = useCallback(
    async (username: string): Promise<boolean> => {
      if (!roomCodeRef.current) return false;
      setError(null);
      try {
        const res = await fetch("/api/room", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "start",
            roomCode: roomCodeRef.current,
            username,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Failed to start game");
          return false;
        }
        setRoom(data.room);
        stopPolling();
        return true;
      } catch {
        setError("Network error. Please try again.");
        return false;
      }
    },
    [stopPolling],
  );

  const leaveRoom = useCallback(
    async (username: string) => {
      if (!roomCodeRef.current) return;
      stopPolling();
      try {
        await fetch("/api/room", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "leave",
            roomCode: roomCodeRef.current,
            username,
          }),
        });
      } catch {
        // Best effort
      }
      setRoom(null);
    },
    [stopPolling],
  );

  return { room, error, isLoading, createRoom, joinRoom, startGame, leaveRoom };
}
