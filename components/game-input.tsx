"use client";

import React from "react"

import { useState, useRef, useEffect } from "react";
import { Send, AlertCircle, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface GameInputProps {
  currentInput: string;
  onInputChange: (value: string) => void;
  onSubmit: (value: string) => void;
  disabled?: boolean;
  error?: string | null;
  lastResult?: "correct" | "wrong" | "timeout" | null;
  requiredLetters: string;
  playerName?: string;
}

export function GameInput({
  currentInput,
  onInputChange,
  onSubmit,
  disabled,
  error,
  lastResult,
  requiredLetters,
  playerName,
}: GameInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!disabled && inputRef.current) {
      inputRef.current.focus();
    }
  }, [disabled, requiredLetters]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentInput.trim()) {
      setLocalError("Enter a token name");
      return;
    }

    // Check if input contains required letters
    if (
      !currentInput.toUpperCase().includes(requiredLetters.toUpperCase())
    ) {
      setLocalError(`Must contain "${requiredLetters}"`);
      return;
    }

    setLocalError(null);
    onSubmit(currentInput.trim());
  };

  const displayError = error || localError;

  const highlightLetters = (input: string, letters: string) => {
    const upperInput = input.toUpperCase();
    const upperLetters = letters.toUpperCase();
    const index = upperInput.indexOf(upperLetters);

    if (index === -1) return input;

    return (
      <>
        {input.slice(0, index)}
        <span className="text-primary font-bold">
          {input.slice(index, index + letters.length)}
        </span>
        {input.slice(index + letters.length)}
      </>
    );
  };

  return (
    <div className="w-full max-w-xl mx-auto space-y-3">
      {/* Current player indicator */}
      {playerName && (
        <div className="text-center">
          <span className="text-sm text-muted-foreground">Current turn: </span>
          <span className="text-primary font-bold">{playerName}</span>
        </div>
      )}

      {/* Input form */}
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative">
          <Input
            ref={inputRef}
            type="text"
            value={currentInput}
            onChange={(e) => {
              onInputChange(e.target.value);
              setLocalError(null);
            }}
            placeholder={`Type a crypto token containing "${requiredLetters}"...`}
            disabled={disabled}
            className={`
              h-14 md:h-16 text-lg md:text-xl pr-14 
              bg-card border-2 
              placeholder:text-muted-foreground/50
              focus:border-primary focus:ring-2 focus:ring-primary/20
              transition-all
              ${displayError ? "border-destructive" : lastResult === "correct" ? "border-green-500" : "border-border"}
            `}
            autoComplete="off"
            autoCapitalize="characters"
          />

          <Button
            type="submit"
            size="icon"
            disabled={disabled || !currentInput.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 bg-primary hover:bg-primary/90"
          >
            <Send className="h-5 w-5" />
            <span className="sr-only">Submit</span>
          </Button>
        </div>

        {/* Preview with highlighted letters */}
        {currentInput && (
          <div className="mt-2 text-center text-lg">
            {highlightLetters(currentInput.toUpperCase(), requiredLetters)}
          </div>
        )}
      </form>

      {/* Feedback messages */}
      <div className="h-8 flex items-center justify-center">
        {displayError && (
          <div className="flex items-center gap-2 text-destructive animate-in fade-in slide-in-from-top-2">
            <AlertCircle className="w-4 h-4" />
            <span className="text-sm">{displayError}</span>
          </div>
        )}

        {!displayError && lastResult === "correct" && (
          <div className="flex items-center gap-2 text-green-500 animate-in fade-in slide-in-from-top-2">
            <CheckCircle2 className="w-4 h-4" />
            <span className="text-sm font-medium">Correct! +10 points</span>
          </div>
        )}

        {!displayError && lastResult === "wrong" && (
          <div className="flex items-center gap-2 text-destructive animate-in fade-in slide-in-from-top-2">
            <XCircle className="w-4 h-4" />
            <span className="text-sm">Not a valid crypto token!</span>
          </div>
        )}

        {!displayError && lastResult === "timeout" && (
          <div className="flex items-center gap-2 text-accent animate-in fade-in slide-in-from-top-2">
            <AlertCircle className="w-4 h-4" />
            <span className="text-sm font-medium">Time&apos;s up! Lost a life</span>
          </div>
        )}
      </div>
    </div>
  );
}
