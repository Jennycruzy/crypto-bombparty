import { createClient, createAccount, generatePrivateKey } from "genlayer-js";
import { testnetAsimov } from "genlayer-js/chains";

// GenLayer contract address for the Bomb Party game
// This should be set after deploying the contract
const CONTRACT_ADDRESS =
  process.env.NEXT_PUBLIC_GENLAYER_CONTRACT_ADDRESS || "";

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
    const state = await client.readContract({
      address: CONTRACT_ADDRESS as `0x${string}`,
      functionName: "get_game_state",
      args: [],
    });
    return state as GameState;
  } catch (error) {
    console.error("[v0] Error reading game state:", error);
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
    address: CONTRACT_ADDRESS as `0x${string}`,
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
    address: CONTRACT_ADDRESS as `0x${string}`,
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
    address: CONTRACT_ADDRESS as `0x${string}`,
    functionName: "create_room",
    args: [],
    value: stakeAmount,
  });

  return txHash;
}

// Validate if a token name is a real cryptocurrency
// In a real implementation, this would be validated by the GenLayer contract
// using its web access capabilities to check CoinGecko/CoinMarketCap
export function validateTokenLocally(
  tokenName: string,
  requiredLetters: string
): boolean {
  const upperToken = tokenName.toUpperCase();
  const upperLetters = requiredLetters.toUpperCase();

  // Check if the token contains the required letter sequence
  return upperToken.includes(upperLetters);
}

// List of common crypto tokens for local validation/hints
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
  "Kwenta",
  "Lyra",
  "Dopex",
  "Ribbon",
  "Opyn",
  "Hegic",
  "Premia",
  "Jones",
  "PlutusDAO",
  "Radiant",
  "Vela",
  "Vertex",
  "HMX",
  "Level",
  "MUX",
  "Cap",
  "Pika",
  "Rage",
  "Mango",
  "Drift",
  "Zeta",
  "Phoenix",
  "GooseFX",
  "Hubble",
  "Tulip",
  "Francium",
  "Apricot",
  "Solend",
  "Port",
  "Jet",
  "Larix",
  "Oxygen",
  "Parrot",
  "Saber",
  "Mercurial",
  "Aldrin",
  "Atrix",
  "Crema",
  "Cykura",
  "Invariant",
  "Lifinity",
  "Saros",
  "Stepn",
  "Genopets",
  "Aurory",
  "Star Atlas",
  "Cryowar",
  "Panzerdogs",
  "Nyan",
  "Samoyedcoin",
  "Bonk",
  "Woof",
  "Cope",
  "Bonfida",
  "Maps",
  "Media",
  "Grape",
  "Polis",
  "Samo",
  "Sunny",
  "Solanium",
  "Civic",
  "Render",
  "Audius",
  "Livepeer",
  "Theta",
  "Basic",
  "Brave",
  "Filecoin",
  "Arweave",
  "Storj",
  "Siacoin",
  "Ankr",
  "Pocket",
  "The Graph",
  "API3",
  "Band",
  "DIA",
  "Tellor",
  "UMA",
  "Augur",
  "Gnosis",
  "Polymarket",
  "Manifold",
  "Blur",
  "LooksRare",
  "X2Y2",
  "Sudoswap",
  "Gem",
  "Genie",
  "Foundation",
  "SuperRare",
  "Rarible",
  "Zora",
  "Manifold",
  "Sound",
  "Catalog",
  "Glass",
  "Mirror",
  "Lens",
  "Farcaster",
  "friend.tech",
  "Worldcoin",
  "LayerZero",
  "Wormhole",
  "Axelar",
  "Multichain",
  "Celer",
  "Synapse",
  "Hop",
  "Across",
  "Stargate",
  "Connext",
  "Nomad",
  "Router",
  "Bungee",
  "Socket",
  "LI.FI",
  "Rango",
  "Via",
  "deBridge",
  "Allbridge",
  "Portal",
  "Rainbow",
  "Jupiter",
  "1inch",
  "Paraswap",
  "Matcha",
  "Cowswap",
  "Hashflow",
  "Airswap",
  "Tokenlon",
  "DODO",
  "WOO",
  "Openocean",
  "Firebird",
  "Odos",
  "Rubic",
  "Swapzone",
  "Changelly",
  "Simpleswap",
  "Changenow",
  "Godex",
  "Swapspace",
  "Exolix",
  "Fixedfloat",
  "Stealthex",
  "Letsexchange",
  "Sideshift",
  "Nexo",
  "Celsius",
  "BlockFi",
  "Voyager",
  "Gemini",
  "Coinbase",
  "Kraken",
  "Binance",
  "FTX",
  "Bybit",
  "OKX",
  "KuCoin",
  "Gate",
  "Huobi",
  "Bitget",
  "MEXC",
  "Bitfinex",
  "Bitstamp",
  "Deribit",
  "Phemex",
  "BitMEX",
  "Pepe",
  "Floki",
  "Wojak",
  "Turbo",
  "Milady",
  "Ben",
  "PSYOP",
  "LADYS",
  "AIDOGE",
  "SPONGE",
  "SIMPSON",
  "BITCOIN2",
  "BOB",
  "TOSHI",
  "MONG",
  "CHAD",
  "JESUS",
  "OGGY",
  "APED",
  "FOUR",
  "NORMIE",
  "BITCOIN",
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
  "MNDE",
  "stETH",
  "rETH",
  "FRAX",
  "CVX",
  "BAL",
  "BNT",
  "KNC",
  "JOE",
  "PERP",
  "DYDX",
  "GNS",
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
  "NMR",
  "GRT",
  "FIL",
  "AR",
  "HNT",
  "MOBILE",
  "IOT",
  "HONEY",
  "ORCA",
  "STEP",
  "GENE",
  "BONK",
  "WEN",
  "MYRO",
  "BOME",
  "SLERF",
  "POPCAT",
  "MEW",
  "TREMP",
  "BODEN",
  "MOTHER",
  "DADDY",
  "BRETT",
  "TOSHI",
  "DEGEN",
  "HIGHER",
  "AERO",
  "VIRTUAL",
  "PRIME",
  "BEAM",
  "PIXEL",
  "RONIN",
  "RON",
  "AKT",
  "GRASS",
  "TAO",
  "ONDO",
  "ENA",
  "ETHFI",
  "REZ",
  "EIGEN",
  "ZRO",
  "ZK",
  "STRK",
  "MANTA",
  "DYM",
  "ALT",
  "MODE",
  "BLAST",
  "SCROLL",
  "LINEA",
  "BASE",
  "ZKSYNC",
  "PEPE",
  "FLOKI",
  "WIF",
  "NEIRO",
  "GOAT",
  "PNUT",
  "ACT",
  "MOODENG",
  "SPX",
  "GIGA",
  "FWOG",
  "CHILLGUY",
  "AI16Z",
  "GRIFFAIN",
  "FARTCOIN",
  "ZEREBRO",
  "ARC",
  "SWARMS",
  "AIXBT",
  "ELIZA",
  "VVAIFU",
  "LUNA",
  "LUNC",
  "UST",
  "USTC",
  "MIM",
  "SPELL",
  "ICE",
  "TIME",
  "MEMO",
  "OHM",
  "KLIMA",
  "BTRFLY",
  "JPEG",
  "LOOKS",
  "BLUR",
  "X2Y2",
  "SUDO",
  "GEM",
  "RARE",
  "RARI",
  "ZORA",
  "SOUND",
  "LENS",
  "FCAST",
  "FRIEND",
  "LZ",
  "W",
  "AXL",
  "STG",
  "SYN",
  "HOP",
  "ACX",
  "BRIDGE",
  "SOCKET",
  "LIFI",
  "VIA",
  "DEBRIDGE",
  "PORTAL",
  "JUP",
  "1INCH",
  "PSP",
  "COW",
  "HASH",
  "AIR",
  "LON",
  "DODO",
  "WOO",
  "OOE",
  "RUBI",
  "CEL",
  "NEXO",
  "BLOCK",
  "VGX",
  "GEM",
  "COIN",
  "KRAK",
  "BNB",
  "FTT",
  "BIT",
  "OKB",
  "KCS",
  "GT",
  "HT",
  "BGB",
  "MX",
  "LEO",
  "DER",
  "PT",
  "BMEX",
];
