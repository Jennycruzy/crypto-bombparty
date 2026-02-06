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

// Comprehensive crypto token list sourced from CoinGecko & CoinMarketCap top 500+
// Includes full names, ticker symbols, and common phrases/nicknames
export const CRYPTO_TOKENS = [
  // === TOP 50 BY MARKET CAP (Names) ===
  "Bitcoin", "Ethereum", "Tether", "XRP", "BNB", "Solana", "USDC", "Dogecoin",
  "Cardano", "TRON", "Chainlink", "Avalanche", "Sui", "Stellar", "Shiba Inu",
  "Hedera", "Polkadot", "Bitcoin Cash", "Hyperliquid", "Litecoin", "Uniswap",
  "NEAR Protocol", "Aave", "Aptos", "Pepe", "Internet Computer", "Dai",
  "Render", "Cosmos", "Ethereum Classic", "Arbitrum", "Crypto.com", "Celestia",
  "Kaspa", "VeChain", "Filecoin", "Bonk", "Algorand", "Optimism", "Injective",
  "Fantom", "The Graph", "Immutable", "Theta", "Toncoin", "Mantle", "Polygon",
  "Stacks", "Sei", "Maker",
  // === TOP 51-100 (Names) ===
  "Pyth Network", "Jupiter", "Ondo", "Lido", "Beam", "Floki", "Gala",
  "Worldcoin", "Bittensor", "Pendle", "EOS", "Thorchain", "Raydium", "Flow",
  "Mina", "Quant", "IOTA", "Jasmy", "Kaia", "Flare", "Sandbox", "Axie Infinity",
  "Ronin", "Decentraland", "Tezos", "Enjin", "Arweave", "dYdX", "Blur",
  "Synthetix", "Compound", "Curve", "Kava", "Celo", "Harmony", "Zilliqa",
  "Astar", "Secret", "Osmosis", "Fetch.ai", "Ocean Protocol", "Livepeer",
  "Helium", "Akash", "Audius", "Illuvium", "Treasure", "MAGIC", "Pixels",
  "Dymension",
  // === TOP 101-200 (Names) ===
  "Wormhole", "LayerZero", "EigenLayer", "Starknet", "zkSync", "Scroll",
  "Manta", "Blast", "Mode", "Linea", "Taiko", "Eclipse", "Movement",
  "Berachain", "Monad", "Story Protocol", "MegaETH", "Grass", "Orca",
  "Marinade", "Jito", "Parcl", "Tensor", "Drift", "Zeta", "Kamino",
  "Gnosis", "Loopring", "Polygon zkEVM", "Nervos", "Ergo", "Kadena",
  "Oasis", "MultiversX", "Klaytn", "Cronos", "Gate Token", "OKB",
  "Pancake", "Sushi", "Balancer", "Bancor", "Kyber", "1inch",
  "Trader Joe", "Camelot", "Velodrome", "Aerodrome", "Maverick",
  "Frax",
  // === TOP 201-300 (Names) ===
  "Convex", "Yearn", "Morpho", "Euler", "Spark", "Venus", "Benqi",
  "Moonwell", "Radiant", "GMX", "Gains", "Perpetual", "Vertex",
  "HyperLiquid", "Ribbon", "Dopex", "Lyra", "Premia", "Opyn",
  "Hegic", "Nexus Mutual", "InsurAce", "Etherisc", "Tellor",
  "Band Protocol", "API3", "Witnet", "UMA", "Augur", "Polymarket",
  "Azuro", "Gnosis Safe", "Fireblocks", "Ledger", "Trezor",
  "MetaMask", "Trust Wallet", "Phantom", "Rabby", "Backpack",
  "Brave", "Presearch", "Theta Fuel", "Chiliz", "Santos", "Lazio",
  "Porto", "Alpine", "Rally", "Socios",
  // === TOP 301-500 (Names) ===
  "Safepal", "Coin98", "XDEFI", "Hashflow", "Paraswap", "Matcha",
  "Zapper", "Zerion", "DeBank", "Nansen", "Dune", "Arkham",
  "Chainanalysis", "Elliptic", "Biconomy", "Gelato", "Thirdweb",
  "Alchemy", "Infura", "QuickNode", "Moralis", "Covalent",
  "Subsquid", "Goldfinch", "Maple", "Centrifuge", "TrueFi",
  "Clearpool", "Hifi", "Ribbon Finance", "Notional", "Element",
  "Pendle Finance", "Spectra", "Convex Finance", "Aura", "Paladin",
  "StakeDAO", "Tokemak", "Olympus", "Wonderland", "Redacted",
  "Pirex", "Dinero", "Sommelier", "Index Coop", "Set Protocol",
  "Enzyme", "dHEDGE", "Rari", "Melon",
  // === MEME COINS ===
  "Pepe", "Dogecoin", "Shiba Inu", "Floki", "Bonk", "Dogwifhat", "Popcat",
  "Cat in a Dogs World", "Book of Meme", "Neiro", "GOAT", "Peanut",
  "Moo Deng", "SPX6900", "Gigachad", "ai16z", "Fartcoin", "Zerebro",
  "arc", "AIXBT", "Turbo", "Wojak", "Milady", "Degen", "Brett",
  "Toshi", "Higher", "Friend.tech", "Normie", "Chad", "Based",
  "Moon", "Lambo", "Wen", "WAGMI", "NGMI", "GM", "GN",
  "HODL", "FOMO", "FUD", "Rekt", "Ape", "Diamond Hands", "Paper Hands",
  // === AI TOKENS ===
  "Fetch.ai", "SingularityNET", "Ocean Protocol", "Bittensor", "NEAR AI",
  "Render", "Akash", "Nosana", "io.net", "NetMind", "Ritual",
  "Morpheus", "Autonolas", "Virtuals", "MyShell", "Spectral",
  "Numeraire", "Alethea", "RSS3", "Mask Network", "Phala",
  // === DEFI BLUE CHIPS ===
  "Uniswap", "Aave", "Maker", "Lido", "Curve", "Compound", "Synthetix",
  "dYdX", "GMX", "Pendle", "Frax", "Convex", "Yearn",
  "Balancer", "Sushi", "Pancake", "Trader Joe", "Raydium", "Orca",
  "Jupiter", "1inch", "Paraswap", "CoW Protocol", "Hashflow",
  // === GAMING & METAVERSE ===
  "Axie Infinity", "Sandbox", "Decentraland", "Gala", "Immutable",
  "Ronin", "Illuvium", "Star Atlas", "Pixels", "Treasure",
  "Beam", "Xai", "PRIME", "Pirate Nation", "Parallel",
  "Gods Unchained", "Skyweaver", "Splinterlands", "BigTime",
  "Shrapnel", "Off The Grid", "Nyan Heroes", "Aurory",
  // === TICKER SYMBOLS (comprehensive) ===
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
  "CRO", "GT", "OKB", "CAKE", "SUSHI", "BAL", "BNT", "KNC",
  "1INCH", "JOE", "GRAIL", "VELO", "AERO", "MAV", "FXS",
  "CVX", "YFI", "MORPHO", "EUL", "MKR", "AURA", "SDT", "TOKE",
  "OHM", "RBN", "DPX", "LYRA", "NXM", "NMR", "MASK", "PHA",
  "CHZ", "SFP", "C98", "BICO", "WIF", "POPCAT", "MEW", "BOME",
  "NEIRO", "GOAT", "PNUT", "MOODENG", "SPX", "GIGA", "AI16Z",
  "FARTCOIN", "TURBO", "WOJAK", "DEGEN", "BRETT", "TOSHI", "HIGHER",
  "PRIME", "ATLAS", "XAI", "GODS", "BIGTIME", "APE",
  "LUNA", "LUNC", "UST", "FTT", "LEO", "HT", "KCS",
  "WEN", "WAGMI", "GM", "HODL", "APES", "BODEN", "TREMP",
  "JENNA", "MOTHER", "DADDY", "RIZZ", "SKIBIDI", "GYATT",
  "MOCHI", "SLERF", "MYRO", "SAMO", "ACHI", "PONKE", "BONGO",
  "MANEKI", "WEN", "BODEN", "JEO", "FWOG", "MUMU", "RETARDIO",
  "BILLY", "CHUCK", "LANDWOLF", "ANDY", "LADYS", "APED",
  "HAMSTER", "DOGS", "CATI", "NOT", "MAJOR", "PIXEL",
  "PORTAL", "RONIN", "WAXP", "GAFI", "SUPER", "WILD",
  "UFO", "STARL", "DERC", "GHST", "REVV", "TOWER",
  "ALICE", "TLM", "PYR", "VULC", "HERO", "DOME",
  "NAKA", "OVR", "HIGH", "RARE", "LOOKS", "X2Y2",
  "SUDO", "BLUR", "BEND", "JPEG", "NFTX", "RARI",
  "DPI", "MVI", "ETH2X", "BED", "DATA", "GTC",
  "VITA", "HAIR", "LAKE", "GROW", "PUSH", "MASK",
  "LIT", "NMR", "BAND", "API3", "TRB", "UMA",
  "REP", "AZURO", "SAFE", "MPL", "CFG", "TRU",
  "CPOOL", "RBN", "NOTE", "SPEC", "AURA",
  "TBTC", "WBTC", "WETH", "STETH", "RETH", "CBETH", "FRXETH",
  "SFRXETH", "WSTETH", "EETH", "WEETH", "EZETH", "RSETH",
  "PUFETH", "METH", "SWETH", "OSETH", "ANKRBNB", "STKBNB",
  "MSOL", "JITOSOL", "BSOL", "STAKESOL", "VSOL",
];
