import { NextRequest, NextResponse } from "next/server";

// In-memory room storage (shared across all API requests on the same server instance)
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

// Global in-memory store
const rooms = new Map<string, Room>();

// Clean up rooms older than 30 minutes
function cleanupOldRooms() {
  const now = Date.now();
  for (const [code, room] of rooms) {
    if (now - room.createdAt > 30 * 60 * 1000) {
      rooms.delete(code);
    }
  }
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

export async function POST(request: NextRequest) {
  cleanupOldRooms();

  const body = await request.json();
  const { action } = body;

  switch (action) {
    case "create": {
      const { username, roomCode } = body;
      if (!username || !roomCode) {
        return NextResponse.json({ error: "Missing username or roomCode" }, { status: 400 });
      }

      const room: Room = {
        code: roomCode,
        host: username,
        players: [{ id: generateId(), name: username, joinedAt: Date.now() }],
        status: "waiting",
        createdAt: Date.now(),
      };
      rooms.set(roomCode, room);

      return NextResponse.json({ success: true, room });
    }

    case "join": {
      const { username, roomCode } = body;
      if (!username || !roomCode) {
        return NextResponse.json({ error: "Missing username or roomCode" }, { status: 400 });
      }

      const room = rooms.get(roomCode);
      if (!room) {
        return NextResponse.json({ error: "Room not found. Check the code and try again." }, { status: 404 });
      }
      if (room.status === "started") {
        return NextResponse.json({ error: "Game already started." }, { status: 400 });
      }
      if (room.players.length >= 15) {
        return NextResponse.json({ error: "Room is full (15 players max)." }, { status: 400 });
      }
      if (room.players.some((p) => p.name.toLowerCase() === username.toLowerCase())) {
        return NextResponse.json({ error: "Username already taken in this room." }, { status: 400 });
      }

      room.players.push({ id: generateId(), name: username, joinedAt: Date.now() });
      return NextResponse.json({ success: true, room });
    }

    case "get": {
      const { roomCode } = body;
      if (!roomCode) {
        return NextResponse.json({ error: "Missing roomCode" }, { status: 400 });
      }

      const room = rooms.get(roomCode);
      if (!room) {
        return NextResponse.json({ error: "Room not found." }, { status: 404 });
      }

      return NextResponse.json({ success: true, room });
    }

    case "start": {
      const { roomCode, username } = body;
      if (!roomCode) {
        return NextResponse.json({ error: "Missing roomCode" }, { status: 400 });
      }

      const room = rooms.get(roomCode);
      if (!room) {
        return NextResponse.json({ error: "Room not found." }, { status: 404 });
      }
      if (room.host !== username) {
        return NextResponse.json({ error: "Only the host can start the game." }, { status: 403 });
      }
      if (room.players.length < 2) {
        return NextResponse.json({ error: "Need at least 2 players." }, { status: 400 });
      }

      room.status = "started";
      return NextResponse.json({ success: true, room });
    }

    case "leave": {
      const { roomCode, username } = body;
      if (!roomCode || !username) {
        return NextResponse.json({ error: "Missing roomCode or username" }, { status: 400 });
      }

      const room = rooms.get(roomCode);
      if (!room) {
        return NextResponse.json({ success: true });
      }

      room.players = room.players.filter((p) => p.name !== username);
      if (room.players.length === 0) {
        rooms.delete(roomCode);
      }

      return NextResponse.json({ success: true });
    }

    default:
      return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  }
}
