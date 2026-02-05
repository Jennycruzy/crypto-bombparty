import { create } from "zustand";
import { CRYPTO_TOKENS } from "./genlayer";

// Letter combinations that can appear in crypto token names
const LETTER_COMBINATIONS = [
  "BIT",
  "ETH",
  "SOL",
  "ADA",
  "DOT",
  "AVA",
  "LIN",
  "POL",
  "UNI",
  "AAV",
  "COM",
  "MAK",
  "SYN",
  "YEA",
  "CUR",
  "SUS",
  "COS",
  "ALG",
  "TEZ",
  "STE",
  "RIP",
  "DOG",
  "SHI",
  "ARB",
  "OPT",
  "FAN",
  "NEA",
  "HED",
  "ELR",
  "HAR",
  "ZIL",
  "DEC",
  "SAN",
  "AXI",
  "GAL",
  "ENJ",
  "IMM",
  "LOO",
  "RAY",
  "SER",
  "ORC",
  "MAR",
  "LID",
  "ROC",
  "FRA",
  "CON",
  "BAL",
  "BAN",
  "KYB",
  "TRA",
  "PER",
  "DYD",
  "GMX",
  "GAI",
  "KWE",
  "LYR",
  "DOP",
  "RIB",
  "OPY",
  "HEG",
  "PRE",
  "JON",
  "PLU",
  "RAD",
  "VEL",
  "VER",
  "HMX",
  "LEV",
  "MUX",
  "CAP",
  "PIK",
  "RAG",
  "MAN",
  "DRI",
  "ZET",
  "PHO",
  "GOO",
  "HUB",
  "TUL",
  "FRA",
  "APR",
  "SOL",
  "POR",
  "JET",
  "LAR",
  "OXY",
  "PAR",
  "SAB",
  "MER",
  "ALD",
  "ATR",
  "CRE",
  "CYK",
  "INV",
  "LIF",
  "SAR",
  "STE",
  "GEN",
  "AUR",
  "STA",
  "CRY",
  "PAN",
  "NYA",
  "SAM",
  "BON",
  "WOO",
  "COP",
  "BON",
  "MAP",
  "MED",
  "GRA",
  "POL",
  "SAM",
  "SUN",
  "CIV",
  "REN",
  "AUD",
  "LIV",
  "THE",
  "BAS",
  "BRA",
  "FIL",
  "ARW",
  "STO",
  "SIA",
  "ANK",
  "POC",
  "GRP",
  "API",
  "BAN",
  "DIA",
  "TEL",
  "UMA",
  "AUG",
  "GNO",
  "BLU",
  "LOO",
  "SUD",
  "GEM",
  "GEN",
  "FOU",
  "SUP",
  "RAR",
  "ZOR",
  "SOU",
  "CAT",
  "GLA",
  "MIR",
  "LEN",
  "FAR",
  "FRI",
  "WOR",
  "LAY",
  "WOR",
  "AXE",
  "MUL",
  "CEL",
  "SYN",
  "HOP",
  "ACR",
  "CON",
  "NOM",
  "ROU",
  "BUN",
  "SOC",
  "LIF",
  "RAN",
  "VIA",
  "ALL",
  "POR",
  "RAI",
  "JUP",
  "INC",
  "PAR",
  "MAT",
  "COW",
  "HAS",
  "AIR",
  "TOK",
  "DOD",
  "OPE",
  "FIR",
  "ODO",
  "RUB",
  "SWA",
  "CHA",
  "SIM",
  "GOD",
  "EXO",
  "FIX",
  "STE",
  "LET",
  "SID",
  "NEX",
  "BLO",
  "VOY",
  "COI",
  "KRA",
  "BIN",
  "BYB",
  "OKX",
  "KUC",
  "GAT",
  "HUO",
  "MEX",
  "DER",
  "PHE",
  "PEP",
  "FLO",
  "WOJ",
  "TUR",
  "MIL",
  "PSY",
  "LAD",
  "AID",
  "SPO",
  "SIM",
  "BOB",
  "TOS",
  "MON",
  "CHA",
  "JES",
  "OGG",
  "APE",
  "NOR",
  "BTC",
  "XRP",
  "XLM",
  "XTZ",
  "LTC",
  "MKR",
  "SNX",
  "YFI",
  "CRV",
  "CAK",
  "ATO",
  "ATX",
  "EGL",
  "ONE",
  "MAN",
  "AXS",
  "ENJ",
  "LRC",
  "SRM",
  "MND",
  "CVX",
  "BNT",
  "KNC",
  "JOE",
  "PER",
  "GNS",
  "WLD",
  "SEI",
  "SUI",
  "APT",
  "INJ",
  "TIA",
  "PYT",
  "JTO",
  "JUP",
  "RND",
  "FET",
  "AGI",
  "OCE",
  "NMR",
  "GRT",
  "HNT",
  "MOB",
  "IOT",
  "HON",
  "STE",
  "WEN",
  "MYR",
  "BOM",
  "SLE",
  "POP",
  "MEW",
  "TRE",
  "BOD",
  "MOT",
  "DAD",
  "BRE",
  "TOS",
  "DEG",
  "HIG",
  "AER",
  "VIR",
  "PRI",
  "BEA",
  "PIX",
  "RON",
  "AKT",
  "GRA",
  "TAO",
  "OND",
  "ENA",
  "ETH",
  "REZ",
  "EIG",
  "ZRO",
  "ZKS",
  "STR",
  "DYM",
  "ALT",
  "MOD",
  "BLA",
  "SCR",
  "BAS",
  "WIF",
  "NEI",
  "GOA",
  "PNU",
  "ACT",
  "MOO",
  "SPX",
  "GIG",
  "FWO",
  "CHI",
  "AI1",
  "GRI",
  "FAR",
  "ZER",
  "SWA",
  "AIX",
  "ELI",
  "VVA",
  "LUN",
  "UST",
  "MIM",
  "SPE",
  "ICE",
  "TIM",
  "MEM",
  "OHM",
  "KLI",
  "BTR",
  "JPE",
  "X2Y",
  "SUD",
  "ZOR",
  "SOU",
  "LEN",
  "FCA",
  "FRI",
  "AXL",
  "STG",
  "ACX",
  "BRI",
  "SOC",
  "LIF",
  "DEB",
  "PSP",
  "HAS",
  "LON",
  "OOE",
  "RUB",
  "NEX",
  "BLO",
  "VGX",
  "BNB",
  "FTT",
  "OKB",
  "KCS",
  "LEO",
  "BME",
];

export interface Player {
  id: string;
  name: string;
  score: number;
  lives: number;
  isActive: boolean;
  walletAddress?: string;
}

export interface GameState {
  // Game status
  gamePhase: "lobby" | "playing" | "gameOver";
  isConnected: boolean;

  // Players
  players: Player[];
  currentPlayerIndex: number;

  // Game mechanics
  currentLetters: string;
  timeRemaining: number;
  maxTime: number;
  roundNumber: number;
  usedTokens: string[];

  // Input
  currentInput: string;
  inputError: string | null;
  lastResult: "correct" | "wrong" | "timeout" | null;

  // Wallet
  privateKey: string | null;
  walletAddress: string | null;

  // Winner
  winner: Player | null;

  // Actions
  setGamePhase: (phase: "lobby" | "playing" | "gameOver") => void;
  addPlayer: (name: string, walletAddress?: string) => void;
  removePlayer: (id: string) => void;
  startGame: () => void;
  submitAnswer: (answer: string) => "correct" | "wrong" | "duplicate";
  nextTurn: () => void;
  decrementTime: () => void;
  handleTimeout: () => void;
  setCurrentInput: (input: string) => void;
  setInputError: (error: string | null) => void;
  setLastResult: (result: "correct" | "wrong" | "timeout" | null) => void;
  connectWallet: (privateKey: string) => void;
  resetGame: () => void;
}

function generateLetters(): string {
  const combo =
    LETTER_COMBINATIONS[Math.floor(Math.random() * LETTER_COMBINATIONS.length)];
  return combo;
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

function validateToken(token: string, letters: string): boolean {
  const upperToken = token.toUpperCase().trim();
  const upperLetters = letters.toUpperCase();

  // Check if token contains the required letters
  if (!upperToken.includes(upperLetters)) {
    return false;
  }

  // Check if it's a real crypto token
  const isRealToken = CRYPTO_TOKENS.some(
    (t) =>
      t.toUpperCase() === upperToken ||
      t.toUpperCase().includes(upperToken) ||
      upperToken.includes(t.toUpperCase())
  );

  return isRealToken;
}

export const useGameStore = create<GameState>((set, get) => ({
  // Initial state
  gamePhase: "lobby",
  isConnected: false,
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
  privateKey: null,
  walletAddress: null,
  winner: null,

  setGamePhase: (phase) => set({ gamePhase: phase }),

  addPlayer: (name, walletAddress) =>
    set((state) => ({
      players: [
        ...state.players,
        {
          id: generateId(),
          name,
          score: 0,
          lives: 3,
          isActive: true,
          walletAddress,
        },
      ],
    })),

  removePlayer: (id) =>
    set((state) => ({
      players: state.players.filter((p) => p.id !== id),
    })),

  startGame: () =>
    set({
      gamePhase: "playing",
      currentLetters: generateLetters(),
      timeRemaining: 10,
      roundNumber: 1,
      usedTokens: [],
      currentPlayerIndex: 0,
      winner: null,
      players: get().players.map((p) => ({
        ...p,
        score: 0,
        lives: 3,
        isActive: true,
      })),
    }),

  submitAnswer: (answer) => {
    const state = get();
    const upperAnswer = answer.toUpperCase().trim();

    // Check if already used
    if (state.usedTokens.includes(upperAnswer)) {
      return "duplicate";
    }

    // Validate token
    const isValid = validateToken(answer, state.currentLetters);

    if (isValid) {
      set((state) => {
        const updatedPlayers = [...state.players];
        updatedPlayers[state.currentPlayerIndex] = {
          ...updatedPlayers[state.currentPlayerIndex],
          score: updatedPlayers[state.currentPlayerIndex].score + 10,
        };

        return {
          usedTokens: [...state.usedTokens, upperAnswer],
          players: updatedPlayers,
          currentInput: "",
          lastResult: "correct",
        };
      });
      return "correct";
    }

    return "wrong";
  },

  nextTurn: () =>
    set((state) => {
      const activePlayers = state.players.filter((p) => p.isActive);
      if (activePlayers.length <= 1) {
        return {
          gamePhase: "gameOver",
          winner: activePlayers[0] || null,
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
        currentPlayerIndex: nextIndex,
        currentLetters: generateLetters(),
        timeRemaining: newMaxTime,
        maxTime: newMaxTime,
        roundNumber: newRound,
        currentInput: "",
        inputError: null,
        lastResult: null,
      };
    }),

  decrementTime: () =>
    set((state) => ({
      timeRemaining: Math.max(0, state.timeRemaining - 1),
    })),

  handleTimeout: () =>
    set((state) => {
      const updatedPlayers = [...state.players];
      const currentPlayer = updatedPlayers[state.currentPlayerIndex];

      if (currentPlayer.lives > 1) {
        updatedPlayers[state.currentPlayerIndex] = {
          ...currentPlayer,
          lives: currentPlayer.lives - 1,
        };
      } else {
        updatedPlayers[state.currentPlayerIndex] = {
          ...currentPlayer,
          lives: 0,
          isActive: false,
        };
      }

      return {
        players: updatedPlayers,
        lastResult: "timeout",
      };
    }),

  setCurrentInput: (input) => set({ currentInput: input }),

  setInputError: (error) => set({ inputError: error }),

  setLastResult: (result) => set({ lastResult: result }),

  connectWallet: (privateKey) => {
    // In a real implementation, derive the address from the private key
    const mockAddress =
      "0x" +
      privateKey.substring(0, 40).padStart(40, "0").toLowerCase();
    set({
      privateKey,
      walletAddress: mockAddress,
      isConnected: true,
    });
  },

  resetGame: () =>
    set({
      gamePhase: "lobby",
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
    }),
}));
