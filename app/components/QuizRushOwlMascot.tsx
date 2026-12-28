'use client';

import React from 'react';
import type { OwlMood } from './OwlBotContext';

interface QuizRushOwlMascotProps {
  mood: OwlMood;
  className?: string;
}

export default function QuizRushOwlMascot({
  mood,
  className = 'w-14 h-14',
}: QuizRushOwlMascotProps) {
  const isHappy = mood === 'correct' || mood === 'celebrate';
  const isExcited = mood === 'excited' || mood === 'greeting';
  const isWrong = mood === 'wrong';
  const isPartialOrAlert =
    mood === 'partial' || mood === 'alert' || mood === 'encourage';
  const isCelebrate = mood === 'celebrate';

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} select-none overflow-visible`}
      aria-hidden="true"
    >
      <defs>
        {/* Bulu tubuh burung hantu QuizRush (Royal Cosmic Navy -> Electric Blue) */}
        <linearGradient
          id="qrOwlBodyGrad"
          x1="60"
          y1="26"
          x2="60"
          y2="108"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#1d71c9" />
          <stop offset="45%" stopColor="#0c4da2" />
          <stop offset="100%" stopColor="#071e4a" />
        </linearGradient>

        {/* Perut burung hantu terang kebiruan sesuai palet quiz-rush-logo */}
        <linearGradient
          id="qrOwlBellyGrad"
          x1="60"
          y1="62"
          x2="60"
          y2="104"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#f3f7fc" />
          <stop offset="65%" stopColor="#cfe3f7" />
          <stop offset="100%" stopColor="#89b4e3" />
        </linearGradient>

        {/* Sayap burung hantu */}
        <linearGradient
          id="qrOwlWingGrad"
          x1="20"
          y1="54"
          x2="34"
          y2="98"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="35%" stopColor="#0f61e9" />
          <stop offset="100%" stopColor="#062356" />
        </linearGradient>

        {/* Topi Toga QuizRush */}
        <linearGradient
          id="qrOwlCapGrad"
          x1="25"
          y1="10"
          x2="95"
          y2="34"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#162856" />
          <stop offset="55%" stopColor="#0a132b" />
          <stop offset="100%" stopColor="#050a19" />
        </linearGradient>

        {/* Paruh & Kaki Emas */}
        <linearGradient
          id="qrOwlGoldGrad"
          x1="54"
          y1="55"
          x2="66"
          y2="70"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="60%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>

      {/* Efek Partikel / Konfeti saat Benar atau Rank Tinggi */}
      {isHappy && (
        <g className="animate-owl-sparkle">
          <path
            d="M16 26 L18.5 31 L24 33.5 L18.5 36 L16 41 L13.5 36 L8 33.5 L13.5 31 Z"
            fill="#fde047"
          />
          <path
            d="M103 22 L105 26.2 L109.2 28.2 L105 30.2 L103 34.4 L101 30.2 L96.8 28.2 L101 26.2 Z"
            fill="#34d399"
          />
          <circle cx="14" cy="52" r="2.6" fill="#22d3ee" />
          <circle cx="107" cy="48" r="2.8" fill="#fbbf24" />
        </g>
      )}

      {/* Mahkota Kecil Ekstra saat Celebrate (Streak tinggi / Rank S-A) */}
      {isCelebrate && (
        <g transform="translate(60, 7)" className="animate-bounce">
          <path
            d="M-11 4 L-8 -5 L-2 0 L0 -7 L2 0 L8 -5 L11 4 Z"
            fill="#fde047"
            stroke="#f59e0b"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </g>
      )}

      {/* Tetes Keringat Empatik saat Jawaban Salah */}
      {isWrong && (
        <path
          d="M98 34 C98 34 104 42 104 46 C104 49.3 101.3 52 98 52 C94.7 52 92 49.3 92 46 C92 42 98 34 98 34 Z"
          fill="#38bdf8"
          stroke="#bae6fd"
          strokeWidth="1.3"
          className="animate-pulse"
        />
      )}

      {/* Bayangan Bawah */}
      <ellipse
        cx="60"
        cy="111"
        rx="28"
        ry="5"
        fill="#030714"
        fillOpacity="0.55"
      />

      {/* Kaki / Cakar Emas Burung Hantu */}
      <g fill="url(#qrOwlGoldGrad)" stroke="#78350f" strokeWidth="1">
        <ellipse cx="47" cy="105.5" rx="3.4" ry="4.5" />
        <ellipse cx="52" cy="106" rx="3.2" ry="4.2" />
        <ellipse cx="68" cy="106" rx="3.2" ry="4.2" />
        <ellipse cx="73" cy="105.5" rx="3.4" ry="4.5" />
      </g>

      {/* Sayap Kiri (bergerak ekspresif sesuai mood) */}
      <g
        style={{
          transformOrigin: '30px 66px',
          transform: isHappy
            ? 'rotate(24deg) translate(-3px, -4px)'
            : isExcited
            ? 'rotate(14deg) translate(-1px, -2px)'
            : isWrong
            ? 'rotate(-10deg) translate(1px, 3px)'
            : 'rotate(0deg)',
          transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <path
          d="M31 58 C17 61 12 77 18 92 C21 97 28 96 32 89 C35 83 35 69 31 58 Z"
          fill="url(#qrOwlWingGrad)"
          stroke="#38bdf8"
          strokeOpacity="0.55"
          strokeWidth="1.5"
        />
        <path
          d="M21 73 C23 78 26 83 29 86"
          stroke="#bae6fd"
          strokeOpacity="0.5"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>

      {/* Sayap Kanan */}
      <g
        style={{
          transformOrigin: '90px 66px',
          transform: isHappy
            ? 'rotate(-24deg) translate(3px, -4px)'
            : isExcited
            ? 'rotate(-14deg) translate(1px, -2px)'
            : isWrong
            ? 'rotate(10deg) translate(-1px, 3px)'
            : 'rotate(0deg)',
          transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <path
          d="M89 58 C103 61 108 77 102 92 C99 97 92 96 88 89 C85 83 85 69 89 58 Z"
          fill="url(#qrOwlWingGrad)"
          stroke="#38bdf8"
          strokeOpacity="0.55"
          strokeWidth="1.5"
        />
        <path
          d="M99 73 C97 78 94 83 91 86"
          stroke="#bae6fd"
          strokeOpacity="0.5"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>

      {/* Tubuh & Kepala Bulat Burung Hantu */}
      <path
        d="M31 32 L24 21 L40 26 C46 23 53 22 60 22 C67 22 74 23 80 26 L96 21 L89 32 C95 40 97 52 96 66 C95 89 81 105 60 105 C39 105 25 89 24 66 C23 52 25 40 31 32 Z"
        fill="url(#qrOwlBodyGrad)"
        stroke="#38bdf8"
        strokeOpacity="0.6"
        strokeWidth="1.8"
      />

      {/* Perut Berbulu Terang + Emblem Petir QuizRush */}
      <path
        d="M39 73 C39 62 48 58 60 58 C72 58 81 62 81 73 C81 90 73 102 60 102 C47 102 39 90 39 73 Z"
        fill="url(#qrOwlBellyGrad)"
      />

      {/* Pola Bulu Dada Halus */}
      <path
        d="M49 74 Q52 77 55 74 M65 74 Q68 77 71 74 M54 89 Q57 92 60 89 Q63 92 66 89"
        stroke="#496da2"
        strokeOpacity="0.55"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      />

      {/* Emblem Petir Neon QuizRush di Dada */}
      <path
        d="M61.5 72 L55 81 H60 L58.5 89 L65.5 79.5 H60.5 L61.5 72 Z"
        fill="#0f61e9"
        stroke="#22d3ee"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />

      {/* Bingkai Wajah / Lingkar Kacamata Mata Burung Hantu */}
      <circle
        cx="44.5"
        cy="49.5"
        r="14.5"
        fill="#e9f2fc"
        stroke="#062356"
        strokeWidth="2.4"
      />
      <circle
        cx="75.5"
        cy="49.5"
        r="14.5"
        fill="#e9f2fc"
        stroke="#062356"
        strokeWidth="2.4"
      />
      {/* Lingkar Kacamata Pintar Cyan Neon */}
      <circle
        cx="44.5"
        cy="49.5"
        r="14.8"
        stroke="#22d3ee"
        strokeOpacity="0.7"
        strokeWidth="1.2"
      />
      <circle
        cx="75.5"
        cy="49.5"
        r="14.8"
        stroke="#22d3ee"
        strokeOpacity="0.7"
        strokeWidth="1.2"
      />
      <path
        d="M58.8 49.5 H61.2"
        stroke="#22d3ee"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* EKSPRESI MATA DINAMIS BERDASARKAN MOOD */}
      {isHappy ? (
        /* Mata Bahagia Melengkung (^ ^) + Pipi Merona */
        <g>
          <path
            d="M36.5 51.5 C39 44.5 50 44.5 52.5 51.5"
            stroke="#050a19"
            strokeWidth="3.4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M67.5 51.5 C70 44.5 81 44.5 83.5 51.5"
            stroke="#050a19"
            strokeWidth="3.4"
            strokeLinecap="round"
            fill="none"
          />
          <ellipse
            cx="35"
            cy="58"
            rx="4"
            ry="2.2"
            fill="#fb7185"
            fillOpacity="0.55"
          />
          <ellipse
            cx="85"
            cy="58"
            rx="4"
            ry="2.2"
            fill="#fb7185"
            fillOpacity="0.55"
          />
        </g>
      ) : isWrong ? (
        /* Mata Empatik / Kaget (> <) saat Salah Jawab */
        <g>
          <path
            d="M38 45 L48 49.5 L38 54"
            stroke="#050a19"
            strokeWidth="3.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path
            d="M82 45 L72 49.5 L82 54"
            stroke="#050a19"
            strokeWidth="3.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          {/* Alis sedih/empatik */}
          <path
            d="M33 35 L48 39"
            stroke="#fda4af"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M87 35 L72 39"
            stroke="#fda4af"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
      ) : (
        /* Mata Bulat Besar Cerdas (Berkedip Halus saat Idle) */
        <g className="animate-owl-blink" style={{ transformOrigin: '60px 49.5px' }}>
          {/* Iris Biru Kosmik */}
          <circle cx="45.5" cy="49.5" r="8.8" fill="#0a2558" />
          <circle cx="74.5" cy="49.5" r="8.8" fill="#0a2558" />
          <circle
            cx="45.5"
            cy="49.5"
            r="6.8"
            fill={isPartialOrAlert ? '#d97706' : '#0f61e9'}
          />
          <circle
            cx="74.5"
            cy="49.5"
            r="6.8"
            fill={isPartialOrAlert ? '#d97706' : '#0f61e9'}
          />
          {/* Pupil */}
          <circle cx="45.5" cy="49.5" r="4.1" fill="#030712" />
          <circle cx="74.5" cy="49.5" r="4.1" fill="#030712" />
          {/* Kilau Mata Bintang */}
          <circle cx="48.2" cy="46.8" r="2.2" fill="#ffffff" />
          <circle cx="77.2" cy="46.8" r="2.2" fill="#ffffff" />
          <circle cx="43.2" cy="52" r="1.1" fill="#67e8f9" />
          <circle cx="72.2" cy="52" r="1.1" fill="#67e8f9" />

          {/* Alis Semangat saat Partial / Alert / Excited */}
          {(isPartialOrAlert || isExcited) && (
            <>
              <path
                d="M34 37 L50 35"
                stroke="#38bdf8"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M86 37 L70 35"
                stroke="#38bdf8"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </>
          )}
        </g>
      )}

      {/* Paruh Emas Burung Hantu */}
      <path
        d={
          isHappy
            ? 'M54 57 Q60 54.5 66 57 L60 67.5 Z'
            : 'M55 57.5 L65 57.5 L60 65.5 Z'
        }
        fill="url(#qrOwlGoldGrad)"
        stroke="#78350f"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* Topi Toga Sarjana QuizRush (Sesuai Siluet Logo QuizRush) */}
      <g>
        {/* Dudukan topi */}
        <path
          d="M41 24 C47 28 73 28 79 24 L76 17 L44 17 Z"
          fill="#0a1636"
          stroke="#22d3ee"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
        {/* Papan mortarboard atas */}
        <polygon
          points="60,8 92,18 60,27 28,18"
          fill="url(#qrOwlCapGrad)"
          stroke="#38bdf8"
          strokeOpacity="0.75"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Kancing tengah & Tali Rumbai Emas/Cyan */}
        <circle cx="60" cy="17.5" r="2.3" fill="#fbbf24" />
        <path
          d="M60 17.5 Q76 19 85 24 L85 33"
          stroke="#fbbf24"
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="85" cy="34" r="2.5" fill="#22d3ee" />
      </g>
    </svg>
  );
}
