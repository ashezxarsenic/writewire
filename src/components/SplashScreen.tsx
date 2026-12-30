"use client";

import React, { useEffect, useState } from "react";

interface SplashScreenProps {
  onFinish: () => void;
}

export default function SplashScreen({ onFinish }: SplashScreenProps) {
  const [fading, setFading] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Animate progress
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 5;
      });
    }, 60);

    const timer = setTimeout(() => {
      setFading(true);
      setTimeout(() => {
        onFinish();
      }, 500);
    }, 1800);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [onFinish]);

  const handleSkip = () => {
    setFading(true);
    setTimeout(() => {
      onFinish();
    }, 300);
  };

  return (
    <div
      onClick={handleSkip}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#09090b] text-white transition-opacity duration-500 cursor-pointer select-none ${
        fading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      style={{
        background: "radial-gradient(circle at 50% 50%, #0d1a11 0%, #09090b 80%)",
      }}
    >
      {/* Background cyber grid overlay */}
      <div
        className="absolute inset-0 opacity-15 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(#22c55e 1px, transparent 1px), linear-gradient(90deg, #22c55e 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* Main Brand with Jagged Frequency Lines */}
      <div className="relative z-10 flex items-center justify-center gap-2 md:gap-4 px-6 max-w-4xl w-full">
        {/* Left Jagged Frequency / Audiowave Line */}
        <div className="flex-1 flex justify-end items-center overflow-hidden">
          <svg
            className="w-full max-w-[140px] sm:max-w-[200px] md:max-w-[280px] h-16"
            viewBox="0 0 280 60"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M0 30 L40 30 L55 24 L65 36 L78 18 L90 42 L102 12 L115 48 L128 6 L140 54 L152 2 L165 58 L178 8 L190 52 L202 14 L215 46 L228 20 L240 40 L255 26 L265 34 L280 30"
              stroke="#22c55e"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-pulse"
              style={{
                filter: "drop-shadow(0 0 8px #22c55e) drop-shadow(0 0 16px #22c55e)",
              }}
            />
          </svg>
        </div>

        {/* Center Title: writewire in neon green */}
        <div className="flex flex-col items-center">
          <h1
            className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight lowercase text-[#22c55e] font-mono px-2"
            style={{
              textShadow:
                "0 0 10px #22c55e, 0 0 20px #22c55e, 0 0 40px rgba(34, 197, 94, 0.8), 0 0 80px rgba(34, 197, 94, 0.4)",
            }}
          >
            writewire
          </h1>
          <span className="text-[10px] sm:text-xs tracking-[0.25em] text-[#22c55e]/70 uppercase font-mono mt-2">
            Siyuan Bullet Notebook & HTML/CSS/JS Engine
          </span>
        </div>

        {/* Right Jagged Frequency / Audiowave Line */}
        <div className="flex-1 flex justify-start items-center overflow-hidden">
          <svg
            className="w-full max-w-[140px] sm:max-w-[200px] md:max-w-[280px] h-16"
            viewBox="0 0 280 60"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M0 30 L15 34 L25 26 L40 40 L52 20 L65 46 L78 14 L90 52 L102 8 L115 58 L128 2 L140 54 L152 6 L165 48 L178 12 L190 42 L202 18 L215 36 L225 24 L240 30 L280 30"
              stroke="#22c55e"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-pulse"
              style={{
                filter: "drop-shadow(0 0 8px #22c55e) drop-shadow(0 0 16px #22c55e)",
              }}
            />
          </svg>
        </div>
      </div>

      {/* Frequency Bars Indicator */}
      <div className="mt-8 flex items-center gap-1.5">
        {[18, 32, 12, 44, 26, 38, 14, 48, 20, 36, 12, 40, 24, 16].map((h, i) => (
          <div
            key={i}
            className="w-1 bg-[#22c55e] rounded-full transition-all duration-300"
            style={{
              height: `${h}px`,
              opacity: 0.4 + ((i % 3) * 0.25),
              boxShadow: "0 0 8px #22c55e",
            }}
          />
        ))}
      </div>

      {/* Progress & Click to skip */}
      <div className="absolute bottom-10 flex flex-col items-center gap-2 text-xs font-mono text-zinc-500">
        <div className="w-48 h-1 bg-zinc-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#22c55e] transition-all duration-100"
            style={{
              width: `${progress}%`,
              boxShadow: "0 0 10px #22c55e",
            }}
          />
        </div>
        <span className="text-[11px] text-[#22c55e]/60 hover:text-[#22c55e] transition-colors">
          Click anywhere to skip
        </span>
      </div>
    </div>
  );
}
