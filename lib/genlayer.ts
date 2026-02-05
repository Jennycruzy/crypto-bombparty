// GenLayer SDK Mock Implementation
// When deploying, replace with actual genlayer-js package imports:
// import { createClient, createAccount, generatePrivateKey } from "genlayer-js";
// import { testnetAsimov } from "genlayer-js/chains";

// Mock chain configuration
const testnetAsimov = {
  id: "testnet-asimov",
  name: "GenLayer Testnet Asimov",
  rpcUrl: "https://testnet.genlayer.com/rpc",
};

// GenLayer contract address for the Bomb Party game
const CONTRACT_ADDRESS =
  process.env.NEXT_PUBLIC_GENLAYER_CONTRACT_ADDRESS || "";

// Mock implementation of GenLayer client
interface GenLayerClient {
  chain: typeof testnetAsimov;
  account?: { address: string; privateKey: string };
  initializeConsensusSmartContract: () => Promise<void>;
  readContract: <T>(params: {
    address: string;
    functionName: string;
    args: unknown[];
  }) => Promise<T>;
  writeContract: (params: {
    address: string;
    functionName: string;
    args: unknown[];
    value?: bigint;
  }) => Promise<string>;
}

function generatePrivateKey(): string {
  const chars = "0123456789abcdef";
  let key = "0x";
  for (let i = 0; i < 64; i++) {
    key += chars[Math.floor(Math.random() * chars.length)];
  }
  return key;
}

function createAccount(privateKey: string) {
  // Derive address from private key (simplified mock)
  const address =
    "0x" + privateKey.slice(2, 42).padStart(40, "0").toLowerCase();
  return { address, privateKey };
}

function createClient(options: {
  chain: typeof testnetAsimov;
  account?: ReturnType<typeof createAccount>;
}): GenLayerClient {
  return {
    chain: options.chain,
    account: options.account,
    initializeConsensusSmartContract: async () => {
      // Mock initialization
      await new Promise((resolve) => setTimeout(resolve, 100));
    },
    readContract: async <T>(params: {
      address: string;
      functionName: string;
      args: unknown[];
    }): Promise<T> => {
      // Mock read - in production this calls the actual contract
      await new Promise((resolve) => setTimeout(resolve, 100));
      return null as T;
    },
    writeContract: async (params: {
      address: string;
      functionName: string;
      args: unknown[];
      value?: bigint;
    }): Promise<string> => {
      // Mock write - returns a fake transaction hash
      await new Promise((resolve) => setTimeout(resolve, 100));
      return "0x" + Math.random().toString(16).slice(2).padStart(64, "0");
    },
  };
}

// Create a client for reading contract state (no account needed)
export function createReadClient() {
  return createClient({
    chain: testnetAsimov,
  });
}

// Create a client with an account for writing to the contract
export function createWriteClient(privateKey?: string) {
  const key = privateKey || generatePrivateKey();
  const account = createAccount(key);

  return {
    client: createClient({
      chain: testnetAsimov,
      account,
    }),
    account,
  };
}

// Export mock functions for wallet generation
export { generatePrivateKey, createAccount };

// Game contract interface types
export interface Player {
  address: string;
  username: string;
  score: number;
  lives: number;
  isActive: boolean;
}

export interface GameRoom {
  id: string;
  players: Player[];
  currentPlayerIndex: number;
  currentLetters: string;
  usedTokens: string[];
  isActive: boolean;
  roundNumber: number;
  stake: bigint;
}

export interface GameState {
  rooms: GameRoom[];
  leaderboard: { address: string; wins: number; totalScore: number }[];
}

// Contract interaction functions
export async function getGameState(): Promise<GameState | null> {
  if (!CONTRACT_ADDRESS) return null;

  const client = createReadClient();

  try {
    await client.initializeConsensusSmartContract();
    const state = await client.readContract<GameState>({
      address: CONTRACT_ADDRESS,
      functionName: "get_game_state",
      args: [],
    });
    return state;
  } catch (error) {
    console.error("Error reading game state:", error);
    return null;
  }
}

export async function joinGame(
  privateKey: string,
  roomId: string,
  username: string,
  stakeAmount: bigint
) {
  if (!CONTRACT_ADDRESS) throw new Error("Contract address not configured");

  const { client } = createWriteClient(privateKey);

  await client.initializeConsensusSmartContract();
  const txHash = await client.writeContract({
    address: CONTRACT_ADDRESS,
    functionName: "join_game",
    args: [roomId, username],
    value: stakeAmount,
  });

  return txHash;
}

export async function submitToken(
  privateKey: string,
  roomId: string,
  tokenName: string
) {
  if (!CONTRACT_ADDRESS) throw new Error("Contract address not configured");

  const { client } = createWriteClient(privateKey);

  await client.initializeConsensusSmartContract();
  const txHash = await client.writeContract({
    address: CONTRACT_ADDRESS,
    functionName: "submit_token",
    args: [roomId, tokenName],
    value: 0n,
  });

  return txHash;
}

export async function createRoom(
  privateKey: string,
  stakeAmount: bigint
): Promise<string> {
  if (!CONTRACT_ADDRESS) throw new Error("Contract address not configured");

  const { client } = createWriteClient(privateKey);

  await client.initializeConsensusSmartContract();
  const txHash = await client.writeContract({
    address: CONTRACT_ADDRESS,
    functionName: "create_room",
    args: [],
    value: stakeAmount,
  });

  return txHash;
}

// Validate if a token name is a real cryptocurrency
export function validateTokenLocally(
  tokenName: string,
  requiredLetters: string
): boolean {
  const upperToken = tokenName.toUpperCase();
  const upperLetters = requiredLetters.toUpperCase();

  return upperToken.includes(upperLetters);
}

// List of common crypto tokens for local validation
export const CRYPTO_TOKENS = [
  "Bitcoin",
  "Ethereum",
  "Solana",
  "Cardano",
  "Polkadot",
  "Avalanche",
  "Chainlink",
  "Polygon",
  "Litecoin",
  "Uniswap",
  "Aave",
  "Compound",
  "Maker",
  "Synthetix",
  "Yearn",
  "Curve",
  "Sushi",
  "Pancake",
  "Cosmos",
  "Algorand",
  "Tezos",
  "Stellar",
  "Ripple",
  "Dogecoin",
  "Shiba",
  "Arbitrum",
  "Optimism",
  "Fantom",
  "Near",
  "Hedera",
  "Elrond",
  "Harmony",
  "Zilliqa",
  "Decentraland",
  "Sandbox",
  "Axie",
  "Gala",
  "Enjin",
  "Immutable",
  "Loopring",
  "Raydium",
  "Serum",
  "Orca",
  "Marinade",
  "Lido",
  "Rocket",
  "Frax",
  "Convex",
  "Balancer",
  "Bancor",
  "Kyber",
  "Dodo",
  "Trader",
  "Perpetual",
  "dYdX",
  "GMX",
  "Gains",
  "Pepe",
  "Floki",
  "Wojak",
  "Turbo",
  "Bonk",
  "BTC",
  "ETH",
  "SOL",
  "ADA",
  "DOT",
  "AVAX",
  "LINK",
  "MATIC",
  "LTC",
  "UNI",
  "AAVE",
  "COMP",
  "MKR",
  "SNX",
  "YFI",
  "CRV",
  "SUSHI",
  "CAKE",
  "ATOM",
  "ALGO",
  "XTZ",
  "XLM",
  "XRP",
  "DOGE",
  "SHIB",
  "ARB",
  "OP",
  "FTM",
  "NEAR",
  "HBAR",
  "EGLD",
  "ONE",
  "ZIL",
  "MANA",
  "SAND",
  "AXS",
  "GALA",
  "ENJ",
  "IMX",
  "LRC",
  "RAY",
  "SRM",
  "APE",
  "WLD",
  "SEI",
  "SUI",
  "APT",
  "INJ",
  "TIA",
  "PYTH",
  "JTO",
  "JUP",
  "RNDR",
  "FET",
  "AGIX",
  "OCEAN",
  "GRT",
  "FIL",
  "AR",
  "HNT",
  "BONK",
  "WEN",
  "BOME",
  "WIF",
  "PEPE",
  "FLOKI",
  "DEGEN",
  "BRETT",
  "TOSHI",
  "PRIME",
  "BEAM",
  "PIXEL",
  "RON",
  "TAO",
  "ONDO",
  "ENA",
  "STRK",
  "MANTA",
  "DYM",
  "ALT",
  "MODE",
  "BLAST",
  "BASE",
  "ZKSYNC",
  "NEIRO",
  "GOAT",
  "PNUT",
  "MOODENG",
  "SPX",
  "GIGA",
  "AI16Z",
  "FARTCOIN",
  "ZEREBRO",
  "ARC",
  "AIXBT",
  "LUNA",
  "BNB",
  "OKB",
  "KCS",
  "FTT",
  "LEO",
  "CRO",
  "HT",
  "GT",
];
