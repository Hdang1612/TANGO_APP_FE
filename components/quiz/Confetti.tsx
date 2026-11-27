'use client';

import { useState } from 'react';

const COLORS = [
  'var(--color-blue-500)',
  'var(--color-purple-400)',
  'var(--color-green-400)',
  'var(--color-amber-400)',
  'var(--color-red-400)',
];

/** Pháo giấy bằng CSS, rơi một lần rồi biến mất */
export function Confetti() {
  const [pieces] = useState(() =>
    Array.from({ length: 80 }, (_, index) => ({
      left: Math.random() * 100,
      delay: Math.random() * 0.8,
      duration: 2 + Math.random() * 1.5,
      drift: Math.random() * 160 - 80,
      color: COLORS[index % COLORS.length],
    })),
  );

  return (
    <div
      aria-hidden
      className="confetti pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {pieces.map((piece, index) => (
        <span
          key={index}
          style={
            {
              left: `${piece.left}%`,
              background: piece.color,
              animationDelay: `${piece.delay}s`,
              animationDuration: `${piece.duration}s`,
              '--drift': `${piece.drift}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
