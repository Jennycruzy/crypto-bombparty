"use client";

import { useEffect, useState } from "react";
import { CRYPTO_TOKENS } from "@/lib/genlayer";

/**
 * Hook to fetch live crypto tokens from CoinGecko/CoinMarketCap API.
 * Falls back to the static CRYPTO_TOKENS list if the API is unavailable.
 */
export function useTokens() {
  const [tokens, setTokens] = useState<string[]>(CRYPTO_TOKENS);
  const [isLive, setIsLive] = useState(false);
  const [tokenCount, setTokenCount] = useState(CRYPTO_TOKENS.length);

  useEffect(() => {
    let cancelled = false;

    async function fetchTokens() {
      try {
        const res = await fetch("/api/tokens");
        if (!res.ok) return;

        const data = await res.json();
        if (cancelled) return;

        if (data.tokens && data.tokens.length > 0) {
          // Merge API tokens with our static fallback list (deduped)
          const merged = new Set<string>([...data.tokens, ...CRYPTO_TOKENS]);
          const mergedArray = Array.from(merged);
          setTokens(mergedArray);
          setTokenCount(mergedArray.length);
          setIsLive(true);
        }
      } catch {
        // Silently fall back to static list
      }
    }

    fetchTokens();

    // Refresh every 30 minutes
    const interval = setInterval(fetchTokens, 30 * 60 * 1000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  return { tokens, isLive, tokenCount };
}
