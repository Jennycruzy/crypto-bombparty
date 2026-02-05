"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";

interface UsedTokensProps {
  tokens: string[];
}

export function UsedTokens({ tokens }: UsedTokensProps) {
  if (tokens.length === 0) {
    return null;
  }

  return (
    <div className="w-full max-w-xl mx-auto">
      <h4 className="text-xs uppercase tracking-widest text-muted-foreground mb-2 text-center">
        Used Tokens ({tokens.length})
      </h4>
      <ScrollArea className="h-20">
        <div className="flex flex-wrap gap-2 justify-center px-2">
          {tokens.map((token, index) => (
            <Badge
              key={index}
              variant="secondary"
              className="text-xs font-mono bg-muted text-muted-foreground"
            >
              {token}
            </Badge>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
