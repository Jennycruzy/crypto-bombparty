"use client";

import {
  createContext,
  useContext,
  useReducer,
  useCallback,
  type ReactNode,
} from "react";
import { CRYPTO_TOKENS } from "./genlayer";

const LETTER_COMBINATIONS = [
  "BIT","ETH","SOL","ADA","DOT","AVA","LIN","POL","UNI","AAV",
  "COM","MAK","SYN","CUR","COS","ALG","TEZ","STE","RIP","DOG",
  "SHI","ARB","OPT","FAN","NEA","HED","HAR","ZIL","SAN","AXI",
  "GAL","ENJ","IMM","RAY","ORC","LID","GMX","GAI","BON","PEP",
  "FLO","BTC","XRP","XLM","XTZ","LTC","MKR","SNX","YFI","CRV",
  "CAK","ATO","ONE","MAN","AXS","WLD","SEI","SUI","APT","INJ",
  "TIA","PYT","JTO","JUP","RND","FET","GRT","HNT","BOM","POP",
  "MEW","RON","AKT","TAO","EIG","ZRO","ZKS","STR","DYM","BLA",
  "SCR","BAS","WIF","BNB","OKB","CRO","LEO","KAS","FIL","VEC",
  "HYP","TRX","MNT","MOD","LUN","OSM","CEL","KAV","FLR","KAI",
  "QNT","IOT","JAS","FLO","MIN","TON","BLU","RUN","GNO","LRC",
  "CKB","ERG","KDA","ROS","KLA","PHA","CHI","SAF","BIC","GEL",
  "ALC","MOR","COV","DUN","ARK","GOL","MAP","CEN","TRU","NOT",
  "MAJ","DOG","HAM","CAT","POR","GIG","SPX","MOO","PNU","GOA",
  "REN","BAL","BAN","KYB","INC","MAV","VEL","AER","FRX","CVX",
];

export const SESSION_MAX_SECONDS = 15 * 60; // 15 minutes

export interface Player {
  id: string;
  name: string;
  score: number;
  lives: number;
  isActive: boolean;
  eliminationOrder: number | null; // null = still alive, lower = eliminated later (better)
}

export interface LeaderboardEntry {
  position: number;
  name: string;
  score: number;
  lives: number;
  eliminationOrder: number | null;
  isWinner: boolean;
}

export interface GameState {
  gamePhase: "welcome" | "lobby" | "playing" | "gameOver";
  myUsername: string | null;
  players: Player[];
  currentPlayerIndex: number;
  currentLetters: string;
  timeRemaining: number;
  maxTime: number;
  roundNumber: number;
  usedTokens: string[];
  currentInput: string;
  inputError: string | null;
  lastResult: "correct" | "wrong" | "timeout" | null;
  winner: Player | null;
  sessionTimeRemaining: number;
  eliminationCount: number;
  leaderboard: LeaderboardEntry[];
  roomCode: string;
}

type GameAction =
  | { type: "SET_GAME_PHASE"; phase: "welcome" | "lobby" | "playing" | "gameOver" }
  | { type: "CREATE_ROOM"; username: string }
  | { type: "JOIN_AND_ENTER"; username: string; code: string }
  | { type: "ADD_PLAYER"; name: string }
  | { type: "REMOVE_PLAYER"; id: string }
  | { type: "JOIN_ROOM"; code: string; name: string }
  | { type: "START_GAME" }
  | { type: "SYNC_AND_START"; playerNames: string[] }
  | { type: "SUBMIT_ANSWER"; answer: string }
  | { type: "NEXT_TURN" }
  | { type: "DECREMENT_TIME" }
  | { type: "HANDLE_TIMEOUT" }
  | { type: "SET_CURRENT_INPUT"; input: string }
  | { type: "SET_INPUT_ERROR"; error: string | null }
  | { type: "SET_LAST_RESULT"; result: "correct" | "wrong" | "timeout" | null }
  | { type: "DECREMENT_SESSION_TIME" }
  | { type: "SESSION_TIMEOUT" }
  | { type: "RESET_GAME" };

function generateLetters(): string {
  return LETTER_COMBINATIONS[
    Math.floor(Math.random() * LETTER_COMBINATIONS.length)
  ];
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

// Default validator uses static list, but can be overridden with live tokens
let liveTokenList: string[] = [];

export function setLiveTokenList(tokens: string[]) {
  liveTokenList = tokens;
}

function validateToken(token: string, letters: string): boolean {
  const upperToken = token.toUpperCase().trim();
  const upperLetters = letters.toUpperCase();
  if (!upperToken.includes(upperLetters)) return false;

  // Check against live tokens first (from CoinGecko/CoinMarketCap API), then static fallback
  const allTokens = liveTokenList.length > 0 ? liveTokenList : CRYPTO_TOKENS;
  return allTokens.some(
    (t) =>
      t.toUpperCase() === upperToken ||
      t.toUpperCase().includes(upperToken) ||
      upperToken.includes(t.toUpperCase()),
  );
}

function buildLeaderboard(players: Player[]): LeaderboardEntry[] {
  const sorted = [...players].sort((a, b) => {
    // Winner (still active) first
    if (a.isActive && !b.isActive) return -1;
    if (!a.isActive && b.isActive) return 1;
    // Among active: sort by score descending
    if (a.isActive && b.isActive) return b.score - a.score;
    // Among eliminated: later elimination = better (higher eliminationOrder = eliminated later)
    const aOrder = a.eliminationOrder ?? 0;
    const bOrder = b.eliminationOrder ?? 0;
    if (bOrder !== aOrder) return bOrder - aOrder;
    // Tiebreak by score
    return b.score - a.score;
  });

  return sorted.map((p, idx) => ({
    position: idx + 1,
    name: p.name,
    score: p.score,
    lives: p.lives,
    eliminationOrder: p.eliminationOrder,
    isWinner: idx === 0 && p.isActive,
  }));
}

const initialState: GameState = {
  gamePhase: "welcome",
  myUsername: null,
  players: [],
  currentPlayerIndex: 0,
  currentLetters: "",
  timeRemaining: 10,
  maxTime: 10,
  roundNumber: 1,
  usedTokens: [],
  currentInput: "",
  inputError: null,
  lastResult: null,
  winner: null,
  sessionTimeRemaining: SESSION_MAX_SECONDS,
  eliminationCount: 0,
  leaderboard: [],
  roomCode: generateRoomCode(),
};

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "SET_GAME_PHASE":
      return { ...state, gamePhase: action.phase };

    case "CREATE_ROOM":
      return {
        ...state,
        gamePhase: "lobby",
        myUsername: action.username,
        roomCode: generateRoomCode(),
        players: [
          {
            id: generateId(),
            name: action.username,
            score: 0,
            lives: 3,
            isActive: true,
            eliminationOrder: null,
          },
        ],
      };

    case "JOIN_AND_ENTER": {
      // In a real multiplayer setup, this would connect to a server.
      // For local play, joining creates the room and adds the player.
      return {
        ...state,
        gamePhase: "lobby",
        myUsername: action.username,
        roomCode: action.code,
        players: [
          {
            id: generateId(),
            name: action.username,
            score: 0,
            lives: 3,
            isActive: true,
            eliminationOrder: null,
          },
        ],
      };
    }

    case "ADD_PLAYER":
      return {
        ...state,
        players: [
          ...state.players,
          {
            id: generateId(),
            name: action.name,
            score: 0,
            lives: 3,
            isActive: true,
            eliminationOrder: null,
          },
        ],
      };

    case "REMOVE_PLAYER":
      return {
        ...state,
        players: state.players.filter((p) => p.id !== action.id),
      };

    case "JOIN_ROOM": {
      // Auto-join: if the code matches this room, add the player
      if (action.code !== state.roomCode) return state;
      if (state.players.length >= 15) return state;
      if (state.players.some((p) => p.name === action.name)) return state;
      return {
        ...state,
        players: [
          ...state.players,
          {
            id: generateId(),
            name: action.name,
            score: 0,
            lives: 3,
            isActive: true,
            eliminationOrder: null,
          },
        ],
      };
    }

    case "START_GAME":
      return {
        ...state,
        gamePhase: "playing",
        currentLetters: generateLetters(),
        timeRemaining: 10,
        roundNumber: 1,
        usedTokens: [],
        currentPlayerIndex: 0,
        winner: null,
        sessionTimeRemaining: SESSION_MAX_SECONDS,
        eliminationCount: 0,
        leaderboard: [],
        players: state.players.map((p) => ({
          ...p,
          score: 0,
          lives: 3,
          isActive: true,
          eliminationOrder: null,
        })),
      };

    case "SYNC_AND_START": {
      const syncedPlayers = action.playerNames.map((name) => ({
        id: generateId(),
        name,
        score: 0,
        lives: 3,
        isActive: true,
        eliminationOrder: null,
      }));
      return {
        ...state,
        gamePhase: "playing",
        players: syncedPlayers,
        currentLetters: generateLetters(),
        timeRemaining: 10,
        roundNumber: 1,
        usedTokens: [],
        currentPlayerIndex: 0,
        winner: null,
        sessionTimeRemaining: SESSION_MAX_SECONDS,
        eliminationCount: 0,
        leaderboard: [],
      };
    }

    case "SUBMIT_ANSWER": {
      const upperAnswer = action.answer.toUpperCase().trim();
      if (state.usedTokens.includes(upperAnswer)) return state;
      const isValid = validateToken(action.answer, state.currentLetters);
      if (isValid) {
        const updatedPlayers = [...state.players];
        updatedPlayers[state.currentPlayerIndex] = {
          ...updatedPlayers[state.currentPlayerIndex],
          score: updatedPlayers[state.currentPlayerIndex].score + 10,
        };
        return {
          ...state,
          usedTokens: [...state.usedTokens, upperAnswer],
          players: updatedPlayers,
          currentInput: "",
          lastResult: "correct",
        };
      }
      return { ...state, lastResult: "wrong" };
    }

    case "NEXT_TURN": {
      const activePlayers = state.players.filter((p) => p.isActive);
      if (activePlayers.length <= 1) {
        const leaderboard = buildLeaderboard(state.players);
        return {
          ...state,
          gamePhase: "gameOver",
          winner: activePlayers[0] || null,
          leaderboard,
        };
      }

      let nextIndex = (state.currentPlayerIndex + 1) % state.players.length;
      while (!state.players[nextIndex].isActive) {
        nextIndex = (nextIndex + 1) % state.players.length;
      }

      const newRound =
        nextIndex <= state.currentPlayerIndex
          ? state.roundNumber + 1
          : state.roundNumber;
      const newMaxTime = Math.max(5, 10 - Math.floor(newRound / 3));

      return {
        ...state,
        currentPlayerIndex: nextIndex,
        currentLetters: generateLetters(),
        timeRemaining: newMaxTime,
        maxTime: newMaxTime,
        roundNumber: newRound,
        currentInput: "",
        inputError: null,
        lastResult: null,
      };
    }

    case "DECREMENT_TIME":
      return {
        ...state,
        timeRemaining: Math.max(0, state.timeRemaining - 1),
      };

    case "HANDLE_TIMEOUT": {
      const updatedPlayers = [...state.players];
      const currentPlayer = updatedPlayers[state.currentPlayerIndex];
      let newElimCount = state.eliminationCount;

      if (currentPlayer.lives > 1) {
        updatedPlayers[state.currentPlayerIndex] = {
          ...currentPlayer,
          lives: currentPlayer.lives - 1,
        };
      } else {
        newElimCount += 1;
        updatedPlayers[state.currentPlayerIndex] = {
          ...currentPlayer,
          lives: 0,
          isActive: false,
          eliminationOrder: newElimCount,
        };
      }

      return {
        ...state,
        players: updatedPlayers,
        lastResult: "timeout",
        eliminationCount: newElimCount,
      };
    }

    case "DECREMENT_SESSION_TIME":
      return {
        ...state,
        sessionTimeRemaining: Math.max(0, state.sessionTimeRemaining - 1),
      };

    case "SESSION_TIMEOUT": {
      // Time's up - rank all remaining active players by score, then eliminate them
      const finalPlayers = state.players.map((p) => {
        if (p.isActive) {
          return { ...p };
        }
        return p;
      });
      const leaderboard = buildLeaderboard(finalPlayers);
      // The player with the highest score among active wins
      const activeSorted = finalPlayers
        .filter((p) => p.isActive)
        .sort((a, b) => b.score - a.score);
      return {
        ...state,
        gamePhase: "gameOver",
        winner: activeSorted[0] || null,
        players: finalPlayers,
        leaderboard,
      };
    }

    case "SET_CURRENT_INPUT":
      return { ...state, currentInput: action.input };

    case "SET_INPUT_ERROR":
      return { ...state, inputError: action.error };

    case "SET_LAST_RESULT":
      return { ...state, lastResult: action.result };

    case "RESET_GAME":
      return { ...initialState, roomCode: generateRoomCode(), myUsername: null };

    default:
      return state;
  }
}

interface GameContextValue {
  state: GameState;
  setGamePhase: (phase: "welcome" | "lobby" | "playing" | "gameOver") => void;
  createRoom: (username: string) => void;
  joinAndEnter: (username: string, code: string) => void;
  addPlayer: (name: string) => void;
  removePlayer: (id: string) => void;
  joinRoom: (code: string, name: string) => void;
  startGame: () => void;
  syncAndStart: (playerNames: string[]) => void;
  submitAnswer: (answer: string) => "correct" | "wrong" | "duplicate";
  nextTurn: () => void;
  decrementTime: () => void;
  handleTimeout: () => void;
  setCurrentInput: (input: string) => void;
  setInputError: (error: string | null) => void;
  setLastResult: (result: "correct" | "wrong" | "timeout" | null) => void;
  decrementSessionTime: () => void;
  handleSessionTimeout: () => void;
  resetGame: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  const setGamePhase = useCallback(
    (phase: "welcome" | "lobby" | "playing" | "gameOver") => {
      dispatch({ type: "SET_GAME_PHASE", phase });
    },
    [],
  );

  const createRoom = useCallback((username: string) => {
    dispatch({ type: "CREATE_ROOM", username });
  }, []);

  const joinAndEnter = useCallback((username: string, code: string) => {
    dispatch({ type: "JOIN_AND_ENTER", username, code });
  }, []);

  const addPlayer = useCallback((name: string) => {
    dispatch({ type: "ADD_PLAYER", name });
  }, []);

  const removePlayer = useCallback((id: string) => {
    dispatch({ type: "REMOVE_PLAYER", id });
  }, []);

  const joinRoom = useCallback((code: string, name: string) => {
    dispatch({ type: "JOIN_ROOM", code, name });
  }, []);

  const startGame = useCallback(() => {
    dispatch({ type: "START_GAME" });
  }, []);

  const syncAndStart = useCallback((playerNames: string[]) => {
    dispatch({ type: "SYNC_AND_START", playerNames });
  }, []);

  const submitAnswer = useCallback(
    (answer: string): "correct" | "wrong" | "duplicate" => {
      const upperAnswer = answer.toUpperCase().trim();
      if (state.usedTokens.includes(upperAnswer)) return "duplicate";
      const isValid = validateToken(answer, state.currentLetters);
      dispatch({ type: "SUBMIT_ANSWER", answer });
      return isValid ? "correct" : "wrong";
    },
    [state.usedTokens, state.currentLetters],
  );

  const nextTurn = useCallback(() => {
    dispatch({ type: "NEXT_TURN" });
  }, []);

  const decrementTime = useCallback(() => {
    dispatch({ type: "DECREMENT_TIME" });
  }, []);

  const handleTimeout = useCallback(() => {
    dispatch({ type: "HANDLE_TIMEOUT" });
  }, []);

  const setCurrentInput = useCallback((input: string) => {
    dispatch({ type: "SET_CURRENT_INPUT", input });
  }, []);

  const setInputError = useCallback((error: string | null) => {
    dispatch({ type: "SET_INPUT_ERROR", error });
  }, []);

  const setLastResult = useCallback(
    (result: "correct" | "wrong" | "timeout" | null) => {
      dispatch({ type: "SET_LAST_RESULT", result });
    },
    [],
  );

  const decrementSessionTime = useCallback(() => {
    dispatch({ type: "DECREMENT_SESSION_TIME" });
  }, []);

  const handleSessionTimeout = useCallback(() => {
    dispatch({ type: "SESSION_TIMEOUT" });
  }, []);

  const resetGame = useCallback(() => {
    dispatch({ type: "RESET_GAME" });
  }, []);

  return (
    <GameContext.Provider
      value={{
        state,
        setGamePhase,
        createRoom,
        joinAndEnter,
        addPlayer,
        removePlayer,
        joinRoom,
        startGame,
        syncAndStart,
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
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error("useGame must be used within a GameProvider");
  }
  return context;
}
