"use client";

import { useEffect, useState } from "react";

interface BombProps {
  timeRemaining: number;
  maxTime: number;
  isExploding?: boolean;
}

export function Bomb({ timeRemaining, maxTime, isExploding }: BombProps) {
  const [shake, setShake] = useState(false);
  const percentage = (timeRemaining / maxTime) * 100;

  useEffect(() => {
    if (timeRemaining <= 3 && timeRemaining > 0) {
      setShake(true);
    } else {
      setShake(false);
    }
  }, [timeRemaining]);

  const bombColor =
    percentage > 60
      ? "hsl(var(--neon-orange))"
      : percentage > 30
        ? "hsl(var(--accent))"
        : "hsl(var(--destructive))";

  return (
    <div
      className={`relative flex items-center justify-center ${
        shake ? "animate-shake" : ""
      } ${isExploding ? "animate-explode" : ""}`}
    >
      {/* Bomb body */}
      <div className="relative">
        {/* Glow effect */}
        <div
          className="absolute inset-0 rounded-full blur-xl opacity-50"
          style={{ backgroundColor: bombColor }}
        />

        {/* Main bomb shape */}
        <div className="relative w-40 h-40 md:w-52 md:h-52">
          {/* Bomb circle */}
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {/* Background circle */}
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="hsl(var(--card))"
              stroke="hsl(var(--border))"
              strokeWidth="2"
            />

            {/* Progress arc */}
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke={bombColor}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${percentage * 2.51} 251`}
              transform="rotate(-90 50 50)"
              className="transition-all duration-200"
              style={{
                filter: `drop-shadow(0 0 10px ${bombColor})`,
              }}
            />

            {/* Fuse */}
            <path
              d="M50 5 Q55 -5 60 5 Q65 15 55 10"
              fill="none"
              stroke={timeRemaining <= 3 ? bombColor : "hsl(var(--muted-foreground))"}
              strokeWidth="3"
              strokeLinecap="round"
              className={timeRemaining <= 3 ? "animate-pulse" : ""}
            />

            {/* Spark */}
            {timeRemaining > 0 && (
              <circle
                cx="58"
                cy="5"
                r="4"
                fill={bombColor}
                className="animate-pulse"
                style={{
                  filter: `drop-shadow(0 0 8px ${bombColor})`,
                }}
              />
            )}
          </svg>

          {/* Timer text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span
              className="text-5xl md:text-6xl font-mono font-bold"
              style={{
                color: bombColor,
                textShadow: `0 0 20px ${bombColor}`,
              }}
            >
              {timeRemaining}
            </span>
            <span className="text-xs text-muted-foreground uppercase tracking-widest">
              seconds
            </span>
          </div>
        </div>

        {/* Explosion effect when time runs out */}
        {isExploding && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div
              className="w-60 h-60 rounded-full animate-explode"
              style={{
                background: `radial-gradient(circle, ${bombColor} 0%, transparent 70%)`,
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
