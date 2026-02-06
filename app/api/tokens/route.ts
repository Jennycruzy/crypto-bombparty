import { NextResponse } from "next/server";

// Cache token list in memory - refreshed every 30 minutes
let cachedTokens: string[] = [];
let lastFetchTime = 0;
const CACHE_DURATION_MS = 30 * 60 * 1000; // 30 minutes

interface CoinGeckoToken {
  id: string;
  symbol: string;
  name: string;
}

interface CoinMarketCapToken {
  name: string;
  symbol: string;
}

async function fetchCoinGeckoTokens(): Promise<string[]> {
  try {
    // CoinGecko free API - top 250 coins by market cap
    const res = await fetch(
      "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=250&page=1",
      { next: { revalidate: 1800 } }
    );

    if (!res.ok) {
      console.error("[v0] CoinGecko API error:", res.status);
      return [];
    }

    const coins: CoinGeckoToken[] = await res.json();
    const tokens: string[] = [];

    for (const coin of coins) {
      tokens.push(coin.name);
      tokens.push(coin.symbol.toUpperCase());
    }

    return tokens;
  } catch (error) {
    console.error("[v0] CoinGecko fetch failed:", error);
    return [];
  }
}

async function fetchCoinGeckoPage2(): Promise<string[]> {
  try {
    // Page 2: coins 251-500
    const res = await fetch(
      "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=250&page=2",
      { next: { revalidate: 1800 } }
    );

    if (!res.ok) return [];

    const coins: CoinGeckoToken[] = await res.json();
    const tokens: string[] = [];

    for (const coin of coins) {
      tokens.push(coin.name);
      tokens.push(coin.symbol.toUpperCase());
    }

    return tokens;
  } catch {
    return [];
  }
}

async function fetchCoinMarketCapTokens(): Promise<string[]> {
  const apiKey = process.env.COINMARKETCAP_API_KEY;
  if (!apiKey) return [];

  try {
    const res = await fetch(
      "https://pro-api.coinmarketcap.com/v1/cryptocurrency/listings/latest?limit=500&sort=market_cap",
      {
        headers: { "X-CMC_PRO_API_KEY": apiKey },
        next: { revalidate: 1800 },
      }
    );

    if (!res.ok) {
      console.error("[v0] CoinMarketCap API error:", res.status);
      return [];
    }

    const data = await res.json();
    const tokens: string[] = [];

    for (const coin of (data.data || []) as CoinMarketCapToken[]) {
      tokens.push(coin.name);
      tokens.push(coin.symbol.toUpperCase());
    }

    return tokens;
  } catch (error) {
    console.error("[v0] CoinMarketCap fetch failed:", error);
    return [];
  }
}

async function getAllTokens(): Promise<string[]> {
  const now = Date.now();

  // Return cached data if still fresh
  if (cachedTokens.length > 0 && now - lastFetchTime < CACHE_DURATION_MS) {
    return cachedTokens;
  }

  // Fetch from both APIs in parallel
  const [geckoPage1, geckoPage2, cmcTokens] = await Promise.all([
    fetchCoinGeckoTokens(),
    fetchCoinGeckoPage2(),
    fetchCoinMarketCapTokens(),
  ]);

  // Merge and deduplicate
  const allTokens = new Set<string>();

  for (const token of [...geckoPage1, ...geckoPage2, ...cmcTokens]) {
    if (token && token.length > 0) {
      allTokens.add(token);
    }
  }

  // Also add common crypto phrases and slang
  const cryptoSlang = [
    "HODL", "WAGMI", "NGMI", "GM", "GN", "FOMO", "FUD", "Rekt",
    "Diamond Hands", "Paper Hands", "Moon", "Lambo", "Wen",
    "Ape", "Degen", "Chad", "Based", "Normie", "Higher",
  ];

  for (const term of cryptoSlang) {
    allTokens.add(term);
  }

  const result = Array.from(allTokens);

  // Cache the results
  if (result.length > 50) {
    cachedTokens = result;
    lastFetchTime = now;
  }

  return result;
}

export async function GET() {
  try {
    const tokens = await getAllTokens();

    return NextResponse.json(
      { tokens, count: tokens.length, cached: Date.now() - lastFetchTime < 1000 },
      {
        headers: {
          "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600",
        },
      }
    );
  } catch (error) {
    console.error("[v0] Token API error:", error);
    return NextResponse.json(
      { tokens: [], count: 0, error: "Failed to fetch tokens" },
      { status: 500 }
    );
  }
}
