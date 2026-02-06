// GenLayer SDK Integration for Crypto Bomb Party
// See /lib/genlayer-contract.py for the Intelligent Contract source code

const CONTRACT_ADDRESS =
  process.env.NEXT_PUBLIC_GENLAYER_CONTRACT_ADDRESS || "";

const GENLAYER_CHAIN = {
  id: "testnet-asimov",
  name: "GenLayer Testnet Asimov",
  rpcUrl: "https://testnet.genlayer.com/rpc",
};

// ---------------------------------------------------------------------------
// Production: Replace with real genlayer-js SDK imports:
//   import { createClient, createAccount } from "genlayer-js";
//   import { simulator } from "genlayer-js/chains";
// ---------------------------------------------------------------------------

interface ReadContractParams {
  address: string;
  functionName: string;
  args: unknown[];
}

interface WriteContractParams {
  address: string;
  functionName: string;
  args: unknown[];
  value?: number;
}

interface ReceiptParams {
  hash: string;
  status: string;
}

async function readFromContract(params: ReadContractParams): Promise<unknown> {
  void params;
  await new Promise((r) => setTimeout(r, 100));
  return null;
}

async function writeToContract(params: WriteContractParams): Promise<string> {
  void params;
  await new Promise((r) => setTimeout(r, 200));
  return "0x" + Math.random().toString(16).slice(2).padStart(64, "0");
}

async function waitForReceipt(params: ReceiptParams): Promise<{ status: string; hash: string }> {
  await new Promise((r) => setTimeout(r, 300));
  return { status: params.status, hash: params.hash };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export interface SessionLeaderboardEntry {
  name: string;
  position: number;
  score: number;
  isWinner: boolean;
}

export async function recordGameSession(params: {
  sessionId: string;
  leaderboard: SessionLeaderboardEntry[];
  tokensUsed: number;
  durationSeconds: number;
}): Promise<string | null> {
  if (!CONTRACT_ADDRESS) return null;

  try {
    const txHash = await writeToContract({
      address: CONTRACT_ADDRESS,
      functionName: "record_session",
      args: [
        params.sessionId,
        params.leaderboard,
        params.tokensUsed,
        params.durationSeconds,
      ],
      value: 0,
    });

    await waitForReceipt({ hash: txHash, status: "FINALIZED" });
    return txHash;
  } catch (error) {
    console.error("Failed to record session on GenLayer:", error);
    return null;
  }
}

export async function getSession(sessionId: string): Promise<unknown> {
  if (!CONTRACT_ADDRESS) return null;

  try {
    const result = await readFromContract({
      address: CONTRACT_ADDRESS,
      functionName: "get_session",
      args: [sessionId],
    });
    return result;
  } catch (error) {
    console.error("Failed to read session:", error);
    return null;
  }
}

export async function getGlobalLeaderboard(): Promise<unknown[]> {
  if (!CONTRACT_ADDRESS) return [];

  try {
    const result = await readFromContract({
      address: CONTRACT_ADDRESS,
      functionName: "get_global_leaderboard",
      args: [],
    });
    return (result as unknown[]) || [];
  } catch (error) {
    console.error("Failed to read global leaderboard:", error);
    return [];
  }
}

export async function getSessionCount(): Promise<number> {
  if (!CONTRACT_ADDRESS) return 0;

  try {
    const result = await readFromContract({
      address: CONTRACT_ADDRESS,
      functionName: "get_session_count",
      args: [],
    });
    return (result as number) || 0;
  } catch (error) {
    console.error("Failed to read session count:", error);
    return 0;
  }
}

export function validateTokenLocally(
  tokenName: string,
  requiredLetters: string,
): boolean {
  const upperToken = tokenName.toUpperCase();
  const upperLetters = requiredLetters.toUpperCase();
  return upperToken.includes(upperLetters);
}

export const CRYPTO_TOKENS = [
  "Bitcoin", "Ethereum", "Solana", "Cardano", "Polkadot", "Avalanche",
  "Chainlink", "Polygon", "Litecoin", "Uniswap", "Aave", "Compound",
  "Maker", "Synthetix", "Yearn", "Curve", "Sushi", "Pancake", "Cosmos",
  "Algorand", "Tezos", "Stellar", "Ripple", "Dogecoin", "Shiba",
  "Arbitrum", "Optimism", "Fantom", "Near", "Hedera", "Elrond", "Harmony",
  "Zilliqa", "Decentraland", "Sandbox", "Axie", "Gala", "Enjin",
  "Immutable", "Loopring", "Raydium", "Serum", "Orca", "Marinade", "Lido",
  "Rocket", "Frax", "Convex", "Balancer", "Bancor", "Kyber", "Dodo",
  "Trader", "Perpetual", "dYdX", "GMX", "Gains", "Pepe", "Floki", "Wojak",
  "Turbo", "Bonk",
  "BTC", "ETH", "SOL", "ADA", "DOT", "AVAX", "LINK", "MATIC", "LTC",
  "UNI", "AAVE", "COMP", "MKR", "SNX", "YFI", "CRV", "SUSHI", "CAKE",
  "ATOM", "ALGO", "XTZ", "XLM", "XRP", "DOGE", "SHIB", "ARB", "OP",
  "FTM", "NEAR", "HBAR", "EGLD", "ONE", "ZIL", "MANA", "SAND", "AXS",
  "GALA", "ENJ", "IMX", "LRC", "RAY", "SRM", "APE", "WLD", "SEI", "SUI",
  "APT", "INJ", "TIA", "PYTH", "JTO", "JUP", "RNDR", "FET", "AGIX",
  "OCEAN", "GRT", "FIL", "AR", "HNT", "BONK", "WEN", "BOME", "WIF",
  "PEPE", "FLOKI", "DEGEN", "BRETT", "TOSHI", "PRIME", "BEAM", "PIXEL",
  "RON", "TAO", "ONDO", "ENA", "STRK", "MANTA", "DYM", "ALT", "MODE",
  "BLAST", "BASE", "ZKSYNC", "NEIRO", "GOAT", "PNUT", "MOODENG", "SPX",
  "GIGA", "AI16Z", "FARTCOIN", "ZEREBRO", "ARC", "AIXBT", "LUNA", "BNB",
  "OKB", "KCS", "FTT", "LEO", "CRO", "HT", "GT",
];
