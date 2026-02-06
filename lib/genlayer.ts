// GenLayer SDK Integration for Crypto Bomb Party
// =============================================
//
// DEPLOYMENT STEPS:
// 1. Deploy genlayer-contract.py in GenLayer Studio (https://studio.genlayer.com)
// 2. Copy the deployed contract address
// 3. Set NEXT_PUBLIC_GENLAYER_CONTRACT_ADDRESS in your environment variables
//
// PRODUCTION: Install genlayer-js SDK:
//   npm install genlayer-js
//   Then uncomment the real SDK imports below and remove the mock functions.
//
// import { createClient, createAccount } from "genlayer-js";
// import { simulator } from "genlayer-js/chains";
//
// const client = createClient({ chain: simulator });
// const account = createAccount();
// =============================================

const CONTRACT_ADDRESS = "0x6e715b4432038ed8372405fea8d9749a0fdd2293c2bd1145235165751bf59df7";

// ---------------------------------------------------------------------------
// Mock SDK functions - Replace with real genlayer-js SDK calls after deploy
// ---------------------------------------------------------------------------

async function callRead(functionName: string, args: unknown[]): Promise<string> {
  if (!CONTRACT_ADDRESS) {
    // Return mock data when no contract is deployed
    if (functionName === "get_session_count") return JSON.stringify({ count: 0 });
    if (functionName === "get_global_leaderboard") return JSON.stringify([]);
    if (functionName === "get_session") return JSON.stringify({ error: "not_found" });
    return "{}";
  }

  // PRODUCTION: Replace with real genlayer-js SDK call:
  // const result = await client.readContract({
  //   account,
  //   address: CONTRACT_ADDRESS,
  //   functionName,
  //   args,
  // });
  // return result as string;

  void args;
  return "{}";
}

async function callWrite(functionName: string, args: unknown[]): Promise<string> {
  if (!CONTRACT_ADDRESS) return "mock-tx-" + Date.now();

  // PRODUCTION: Replace with real genlayer-js SDK call:
  // const txHash = await client.writeContract({
  //   account,
  //   address: CONTRACT_ADDRESS,
  //   functionName,
  //   args,
  //   value: 0n,
  // });
  // const receipt = await client.waitForTransactionReceipt({
  //   hash: txHash,
  //   status: "FINALIZED",
  // });
  // return receipt.hash;

  void args;
  return "mock-tx-" + Date.now();
}

// ---------------------------------------------------------------------------
// Public API - These functions work with both mock and real SDK
// ---------------------------------------------------------------------------

export interface SessionLeaderboardEntry {
  name: string;
  position: number;
  score: number;
  is_winner: boolean;
}

/**
 * Record a completed game session on the GenLayer blockchain.
 * Uses Optimistic Democracy consensus for validation.
 */
export async function recordGameSession(params: {
  sessionId: string;
  leaderboard: SessionLeaderboardEntry[];
  tokensUsed: number;
  durationSeconds: number;
}): Promise<string | null> {
  try {
    const sessionJson = JSON.stringify({
      session_id: params.sessionId,
      leaderboard: params.leaderboard,
      tokens_used: params.tokensUsed,
      duration_seconds: params.durationSeconds,
    });
    const txHash = await callWrite("record_session", [sessionJson]);
    return txHash;
  } catch (error) {
    console.error("Failed to record session on GenLayer:", error);
    return null;
  }
}

/** Read a specific game session from the blockchain. */
export async function getSession(sessionId: string): Promise<unknown> {
  try {
    const result = await callRead("get_session", [sessionId]);
    return JSON.parse(result);
  } catch (error) {
    console.error("Failed to read session:", error);
    return null;
  }
}

/** Read the all-time global leaderboard from the blockchain. */
export async function getGlobalLeaderboard(): Promise<unknown[]> {
  try {
    const result = await callRead("get_global_leaderboard", []);
    return JSON.parse(result) || [];
  } catch (error) {
    console.error("Failed to read global leaderboard:", error);
    return [];
  }
}

/** Get total number of recorded game sessions. */
export async function getSessionCount(): Promise<number> {
  try {
    const result = await callRead("get_session_count", []);
    const parsed = JSON.parse(result);
    return parsed.count || 0;
  } catch (error) {
    console.error("Failed to read session count:", error);
    return 0;
  }
}

/** Check if a GenLayer contract is connected. */
export function isContractConnected(): boolean {
  return Boolean(CONTRACT_ADDRESS);
}

/** Get the contract address. */
export function getContractAddress(): string {
  return CONTRACT_ADDRESS;
}

/** Validate a token name contains the required letters (local check). */
export function validateTokenLocally(
  tokenName: string,
  requiredLetters: string,
): boolean {
  const upperToken = tokenName.toUpperCase();
  const upperLetters = requiredLetters.toUpperCase();
  return upperToken.includes(upperLetters);
}

// Comprehensive crypto token list sourced from CoinGecko & CoinMarketCap top 500+
export const CRYPTO_TOKENS = [
  // === TOP 50 BY MARKET CAP ===
  "Bitcoin", "Ethereum", "Tether", "XRP", "BNB", "Solana", "USDC", "Dogecoin",
  "Cardano", "TRON", "Chainlink", "Avalanche", "Sui", "Stellar", "Shiba Inu",
  "Hedera", "Polkadot", "Bitcoin Cash", "Hyperliquid", "Litecoin", "Uniswap",
  "NEAR Protocol", "Aave", "Aptos", "Pepe", "Internet Computer", "Dai",
  "Render", "Cosmos", "Ethereum Classic", "Arbitrum", "Celestia",
  "Kaspa", "VeChain", "Filecoin", "Bonk", "Algorand", "Optimism", "Injective",
  "Fantom", "The Graph", "Immutable", "Theta", "Toncoin", "Mantle", "Polygon",
  "Stacks", "Sei", "Maker",
  // === TOP 51-100 ===
  "Pyth Network", "Jupiter", "Ondo", "Lido", "Beam", "Floki", "Gala",
  "Worldcoin", "Bittensor", "Pendle", "EOS", "Thorchain", "Raydium", "Flow",
  "Mina", "Quant", "IOTA", "Jasmy", "Kaia", "Flare", "Sandbox", "Axie Infinity",
  "Ronin", "Decentraland", "Tezos", "Enjin", "Arweave", "dYdX", "Blur",
  "Synthetix", "Compound", "Curve", "Kava", "Celo", "Harmony", "Zilliqa",
  "Astar", "Secret", "Osmosis", "Fetch.ai", "Ocean Protocol", "Livepeer",
  "Helium", "Akash", "Audius", "Illuvium", "Treasure", "MAGIC", "Pixels",
  "Dymension",
  // === TOP 101-200 ===
  "Wormhole", "LayerZero", "EigenLayer", "Starknet", "zkSync", "Scroll",
  "Manta", "Blast", "Mode", "Linea", "Taiko", "Eclipse", "Movement",
  "Berachain", "Monad", "Grass", "Orca", "Marinade", "Jito", "Parcl",
  "Tensor", "Drift", "Zeta", "Kamino", "Gnosis", "Loopring", "Nervos",
  "Ergo", "Kadena", "Oasis", "MultiversX", "Klaytn", "Cronos", "OKB",
  "Pancake", "Sushi", "Balancer", "Bancor", "Kyber", "1inch",
  "Trader Joe", "Camelot", "Velodrome", "Aerodrome", "Maverick", "Frax",
  // === TOP 201-300 ===
  "Convex", "Yearn", "Morpho", "Euler", "Spark", "Venus", "Benqi",
  "Moonwell", "Radiant", "GMX", "Gains", "Perpetual", "Vertex",
  "HyperLiquid", "Ribbon", "Dopex", "Lyra", "Premia",
  "Nexus Mutual", "Tellor", "Band Protocol", "API3", "UMA", "Augur",
  "Polymarket", "Chiliz", "Rally", "Socios",
  // === MEME COINS ===
  "Pepe", "Dogecoin", "Shiba Inu", "Floki", "Bonk", "Dogwifhat", "Popcat",
  "Cat in a Dogs World", "Book of Meme", "Neiro", "GOAT", "Peanut",
  "Moo Deng", "SPX6900", "Gigachad", "ai16z", "Fartcoin", "Zerebro",
  "AIXBT", "Turbo", "Wojak", "Milady", "Degen", "Brett",
  "Toshi", "Higher", "Normie", "Chad", "Based",
  "Moon", "Lambo", "Wen", "WAGMI", "NGMI", "GM", "GN",
  "HODL", "FOMO", "FUD", "Rekt", "Ape", "Diamond Hands", "Paper Hands",
  // === AI TOKENS ===
  "Fetch.ai", "SingularityNET", "Ocean Protocol", "Bittensor",
  "Render", "Akash", "Nosana", "Ritual", "Morpheus", "Autonolas",
  "Virtuals", "Spectral", "Numeraire", "Alethea", "RSS3", "Mask Network", "Phala",
  // === GAMING & METAVERSE ===
  "Axie Infinity", "Sandbox", "Decentraland", "Gala", "Immutable",
  "Ronin", "Illuvium", "Star Atlas", "Pixels", "Treasure",
  "Beam", "Xai", "PRIME", "Gods Unchained", "Splinterlands", "BigTime",
  "Shrapnel", "Aurory",
  // === TICKER SYMBOLS ===
  "BTC", "ETH", "USDT", "XRP", "BNB", "SOL", "USDC", "DOGE", "ADA",
  "TRX", "LINK", "AVAX", "SUI", "XLM", "SHIB", "HBAR", "DOT", "BCH",
  "HYPE", "LTC", "UNI", "NEAR", "AAVE", "APT", "PEPE", "ICP", "DAI",
  "RNDR", "ATOM", "ETC", "ARB", "CRO", "TIA", "KAS", "VET", "FIL",
  "BONK", "ALGO", "OP", "INJ", "FTM", "GRT", "IMX", "THETA", "TON",
  "MNT", "MATIC", "POL", "STX", "SEI", "MKR", "PYTH", "JUP", "ONDO",
  "LDO", "BEAM", "FLOKI", "GALA", "WLD", "TAO", "PENDLE", "EOS",
  "RUNE", "RAY", "FLOW", "MINA", "QNT", "IOTA", "JASMY", "KAIA",
  "FLR", "SAND", "AXS", "RON", "MANA", "XTZ", "ENJ", "AR",
  "DYDX", "BLUR", "SNX", "COMP", "CRV", "KAVA", "CELO", "ONE",
  "ZIL", "ASTR", "SCRT", "OSMO", "FET", "OCEAN", "LPT", "HNT",
  "AKT", "AUDIO", "ILV", "MAGIC", "PIXEL", "DYM", "W", "ZRO",
  "EIGEN", "STRK", "ZK", "SCR", "MANTA", "BLAST", "MODE", "TAIKO",
  "GNO", "LRC", "CKB", "ERG", "KDA", "ROSE", "EGLD", "KLAY",
  "GT", "OKB", "CAKE", "SUSHI", "BAL", "BNT", "KNC",
  "1INCH", "JOE", "GRAIL", "VELO", "AERO", "MAV", "FXS",
  "CVX", "YFI", "MORPHO", "EUL", "AURA", "SDT", "TOKE",
  "OHM", "RBN", "DPX", "LYRA", "NXM", "NMR", "MASK", "PHA",
  "CHZ", "SFP", "C98", "BICO", "WIF", "POPCAT", "MEW", "BOME",
  "NEIRO", "GOAT", "PNUT", "MOODENG", "SPX", "GIGA", "AI16Z",
  "FARTCOIN", "TURBO", "WOJAK", "DEGEN", "BRETT", "TOSHI", "HIGHER",
  "PRIME", "ATLAS", "XAI", "GODS", "BIGTIME", "APE",
  "LUNA", "LUNC", "FTT", "LEO", "HT", "KCS",
  "WEN", "WAGMI", "GM", "HODL", "BODEN",
  "SLERF", "MYRO", "SAMO", "PONKE", "BONGO",
  "MANEKI", "FWOG", "MUMU", "BILLY", "CHUCK", "LANDWOLF", "ANDY",
  "HAMSTER", "DOGS", "CATI", "NOT", "MAJOR",
  "PORTAL", "WAXP", "SUPER", "WILD", "GHST", "REVV", "TOWER",
  "ALICE", "TLM", "PYR", "HERO", "NAKA", "HIGH", "RARE", "LOOKS",
  "BLUR", "JPEG", "NFTX", "RARI", "DPI", "DATA", "GTC",
  "PUSH", "LIT", "BAND", "API3", "TRB", "UMA", "REP",
  "SAFE", "MPL", "CFG", "TRU", "CPOOL", "NOTE",
  "WBTC", "WETH", "STETH", "RETH", "CBETH", "FRXETH",
  "WSTETH", "EETH", "WEETH", "EZETH", "RSETH",
  "MSOL", "JITOSOL", "BSOL", "STAKESOL",
];
