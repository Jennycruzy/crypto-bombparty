"use client";

interface LetterDisplayProps {
  letters: string;
}

export function LetterDisplay({ letters }: LetterDisplayProps) {
  return (
    <div className="flex items-center justify-center gap-2 md:gap-3">
      {letters.split("").map((letter, index) => (
        <div
          key={index}
          className="relative group"
          style={{
            animationDelay: `${index * 0.1}s`,
          }}
        >
          {/* Glow background */}
          <div className="absolute inset-0 bg-primary/30 rounded-lg blur-lg group-hover:bg-primary/50 transition-all" />

          {/* Letter box */}
          <div
            className="relative w-16 h-20 md:w-20 md:h-24 flex items-center justify-center 
                       bg-card border-2 border-primary/50 rounded-lg
                       hover:border-primary hover:scale-105 transition-all duration-200"
            style={{
              boxShadow: "0 0 20px hsl(var(--primary) / 0.3)",
            }}
          >
            <span
              className="text-4xl md:text-5xl font-bold text-primary"
              style={{
                textShadow: "0 0 15px hsl(var(--primary) / 0.8)",
              }}
            >
              {letter}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
