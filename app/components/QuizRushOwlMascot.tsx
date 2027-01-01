'use client';

import React from 'react';
import type { OwlMood } from './OwlBotContext';

<<<<<<< HEAD
interface QuizRushOwlMascotProps {
  mood: OwlMood;
  className?: string;
=======
export type OwlIdleAction = 'none' | 'dance' | 'read' | 'capDrop' | 'think';

interface QuizRushOwlMascotProps {
  mood: OwlMood;
  className?: string;
  withBranch?: boolean;
  isHovered?: boolean;
  isDancing?: boolean;
  idleAction?: OwlIdleAction;
>>>>>>> b21b9b5 (KACAU)
}

export default function QuizRushOwlMascot({
  mood,
  className = 'w-14 h-14',
<<<<<<< HEAD
=======
  withBranch = false,
  isHovered = false,
  isDancing = false,
  idleAction = 'none',
>>>>>>> b21b9b5 (KACAU)
}: QuizRushOwlMascotProps) {
  const isHappy = mood === 'correct' || mood === 'celebrate';
  const isExcited = mood === 'excited' || mood === 'greeting';
  const isWrong = mood === 'wrong';
  const isPartialOrAlert =
    mood === 'partial' || mood === 'alert' || mood === 'encourage';
  const isCelebrate = mood === 'celebrate';
<<<<<<< HEAD
=======
  const activeIdleAction: OwlIdleAction =
    !isWrong && !isHappy && !isHovered
      ? idleAction !== 'none'
        ? idleAction
        : isDancing
        ? 'dance'
        : 'none'
      : 'none';
  const showHoverJoy = isHovered && !isWrong && !isHappy;
  const showDanceEffects = activeIdleAction === 'dance';
  const isReading = activeIdleAction === 'read';
  const isCapDropping = activeIdleAction === 'capDrop';
  const isThinking = activeIdleAction === 'think';
>>>>>>> b21b9b5 (KACAU)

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
<<<<<<< HEAD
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
=======

        {/* Batang Pohon & Daun Tempat Bertengger */}
        <linearGradient
          id="qrOwlBranchGrad"
          x1="0"
          y1="104"
          x2="0"
          y2="122"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#9a5b25" />
          <stop offset="48%" stopColor="#7c4218" />
          <stop offset="100%" stopColor="#4a240b" />
        </linearGradient>
        <linearGradient
          id="qrOwlLeafGrad"
          x1="0"
          y1="0"
          x2="1"
          y2="1"
        >
          <stop offset="0%" stopColor="#4ade80" />
          <stop offset="100%" stopColor="#15803d" />
        </linearGradient>
      </defs>

      {/* Efek Partikel / Konfeti saat Benar, Rank Tinggi, Joget Otomatis, atau Hover */}
      {(isHappy || showHoverJoy || showDanceEffects || isReading) && (
        <g className="animate-owl-sparkle">
          <path
            d="M16 26 L18.5 31 L24 33.5 L18.5 36 L16 41 L13.5 36 L8 33.5 L13.5 31 Z"
            fill={isHappy ? '#34d399' : '#fde047'}
          />
          <path
            d="M103 22 L105 26.2 L109.2 28.2 L105 30.2 L103 34.4 L101 30.2 L96.8 28.2 L101 26.2 Z"
            fill="#38bdf8"
          />
          <circle cx="14" cy="52" r="2.8" fill="#22d3ee" />
          <circle cx="107" cy="48" r="2.8" fill="#fbbf24" />
          {isHappy && (
            <>
              <circle cx="24" cy="14" r="2.4" fill="#fde047" />
              <circle cx="96" cy="12" r="2.4" fill="#34d399" />
              <path
                d="M108 62 L110 66 L114 68 L110 70 L108 74 L106 70 L102 68 L106 66 Z"
                fill="#fde047"
              />
            </>
          )}
        </g>
      )}

      {/* Balon Berpikir (?, ..., Ide) di kanan atas saat animasi Think */}
      {isThinking && (
        <g className="animate-owl-think-bubbles">
          <circle
            cx="93"
            cy="37"
            r="2.4"
            fill="#f3f7fc"
            stroke="#38bdf8"
            strokeWidth="1.2"
          />
          <circle
            cx="99"
            cy="30"
            r="3.4"
            fill="#f3f7fc"
            stroke="#38bdf8"
            strokeWidth="1.3"
          />
          <path
            d="M96 15 C96 9.5 101 5.5 107.5 5.5 C113.5 5.5 118.5 9.2 118.5 14.5 C118.5 19.8 114 23.5 108 23.5 C103 23.5 96 21 96 15 Z"
            fill="#f3f7fc"
            stroke="#38bdf8"
            strokeWidth="1.5"
          />
          <text
            x="107.2"
            y="18.2"
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="800"
            fill="#0f61e9"
          >
            ?
          </text>
        </g>
      )}

      {/* Tanda Kaget (!) saat Topi Wowo Jatuh */}
      {isCapDropping && (
        <g className="animate-owl-sparkle">
          <path
            d="M15 24 L17 34 M16 38.5 V39"
            stroke="#fbbf24"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M98 16 L104 20 M100 24 L108 24"
            stroke="#38bdf8"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Notasi Musik & Efek Joget Selama Beberapa Detik */}
      {(showHoverJoy || showDanceEffects) && !isHappy && (
        <g className="animate-owl-music">
          <path
            d="M106 16 V7 L113 5 V14"
            stroke="#fde047"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="104" cy="16.5" r="2.4" fill="#fde047" />
          <circle cx="111" cy="14.5" r="2.4" fill="#fde047" />
          {showDanceEffects && (
            <g>
              <path
                d="M12 22 V13 L18 11.5 V20"
                stroke="#38bdf8"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="10" cy="22.5" r="2.2" fill="#38bdf8" />
              <circle cx="16" cy="20.5" r="2.2" fill="#38bdf8" />
              <circle
                cx="60"
                cy="58"
                r="49"
                stroke="#38bdf8"
                strokeOpacity="0.28"
                strokeWidth="1.6"
                strokeDasharray="5 5"
              />
            </g>
          )}
>>>>>>> b21b9b5 (KACAU)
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

<<<<<<< HEAD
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
=======
      {/* Efek Keringat & Tanda Silang Merah saat Jawaban Salah */}
      {isWrong && (
        <g>
          <path
            d="M98 34 C98 34 104 42 104 46 C104 49.3 101.3 52 98 52 C94.7 52 92 49.3 92 46 C92 42 98 34 98 34 Z"
            fill="#38bdf8"
            stroke="#bae6fd"
            strokeWidth="1.3"
            className="animate-pulse"
          />
          <g className="animate-owl-sparkle">
            <path
              d="M14 25 L22 33 M22 25 L14 33"
              stroke="#fb7185"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M103 60 L109 66 M109 60 L103 66"
              stroke="#fb7185"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </g>
        </g>
      )}

      {/* Batang Pohon (agar tidak melayang & burung bertengger kokoh) */}
      {withBranch ? (
        <g>
          {/* Ranting kecil bercabang di kanan */}
          <path
            d="M98 110 Q114 103 125 94"
            stroke="#6b3813"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <path
            d="M98 109.5 Q114 102.5 125 93.5"
            stroke="#9a5b25"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Daun hijau segar pada ranting kanan */}
          <g transform="translate(122, 92) rotate(-25)">
            <path
              d="M0 0 C5 -7 15 -7 19 0 C15 7 5 7 0 0 Z"
              fill="url(#qrOwlLeafGrad)"
              stroke="#14532d"
              strokeWidth="1.1"
            />
            <path d="M2 0 L15 0" stroke="#bbf7d0" strokeWidth="1" strokeLinecap="round" />
          </g>
          <g transform="translate(115, 97) rotate(32)">
            <path
              d="M0 0 C4 -5 12 -5 15 0 C12 5 4 5 0 0 Z"
              fill="url(#qrOwlLeafGrad)"
              stroke="#14532d"
              strokeWidth="1"
            />
          </g>

          {/* Batang Pohon Utama Tumbuh dari Sisi Kiri */}
          <path
            d="M-36 111 C-8 109 28 106 60 106 C90 106 114 109 130 112 C133 112.6 134 117 130 118.5 C112 121.5 85 119 60 119 C28 119 -8 122 -36 124 Z"
            fill="url(#qrOwlBranchGrad)"
            stroke="#361806"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Tekstur Kulit Kayu & Highlight Atas Batang */}
          <path
            d="M-30 112.5 C4 110 34 107.8 62 107.8 C88 107.8 108 110 124 113"
            stroke="#c07c3e"
            strokeOpacity="0.65"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M-12 117 Q6 114.5 22 116.5 M42 114.5 Q60 112.5 76 114.5 M88 115 Q102 116.5 116 115.5"
            stroke="#361806"
            strokeOpacity="0.55"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          {/* Simpul Kayu (Wood Knot) */}
          <ellipse
            cx="21"
            cy="115"
            rx="4.2"
            ry="2.2"
            fill="#4a240b"
            stroke="#9a5b25"
            strokeWidth="0.9"
          />
          {/* Daun Kecil di Pangkal Kiri */}
          <g transform="translate(8, 108) rotate(-145)">
            <path
              d="M0 0 C4 -5.5 12 -5.5 16 0 C12 5.5 4 5.5 0 0 Z"
              fill="url(#qrOwlLeafGrad)"
              stroke="#14532d"
              strokeWidth="1"
            />
          </g>
        </g>
      ) : (
        /* Bayangan Bawah untuk ikon di dalam panel menu */
        <ellipse
          cx="60"
          cy="111"
          rx="28"
          ry="5"
          fill="#030714"
          fillOpacity="0.55"
        />
      )}

      {/* Kaki / Cakar Emas Burung Hantu (menggenggam dahan pohon) */}
      <g fill="url(#qrOwlGoldGrad)" stroke="#78350f" strokeWidth="1.1">
        <ellipse cx="47" cy="106.5" rx="3.4" ry="4.5" />
        <ellipse cx="52" cy="107" rx="3.2" ry="4.2" />
        <ellipse cx="68" cy="107" rx="3.2" ry="4.2" />
        <ellipse cx="73" cy="106.5" rx="3.4" ry="4.5" />
      </g>

      {/* Grup Tubuh & Kepala (Joget, Baca Buku, Topi Jatuh, Berpikir, Hop Senang, Geleng Salah, & Hover) */}
      <g
        className={
          isHappy
            ? 'animate-owl-happy-hop'
            : isWrong
            ? 'animate-owl-sad-wobble'
            : showDanceEffects
            ? 'animate-owl-dance'
            : isReading
            ? 'animate-owl-read-body'
            : isCapDropping
            ? 'animate-owl-startle'
            : isThinking
            ? 'animate-owl-think-body'
            : ''
        }
        style={{
          transformOrigin: '60px 104px',
          ...(isCapDropping || showDanceEffects || isReading || isThinking || isHappy || isWrong
            ? {}
            : {
                transform: showHoverJoy
                  ? 'translateY(-2px) rotate(-3deg) scale(1.03)'
                  : 'translateY(0px) rotate(0deg) scale(1)',
                transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
              }),
        }}
      >
        {/* Sayap Kiri (bergerak ekspresif sesuai mood, joget, baca buku, mikir, atau melambai saat hover) */}
        <g
          className={
            isHappy || showHoverJoy || showDanceEffects
              ? 'animate-owl-wing-left'
              : ''
          }
          style={{
            transformOrigin: '30px 66px',
            transform: isReading
              ? 'rotate(-24deg) translate(9px, 8px)'
              : isThinking
              ? 'rotate(-14deg) translate(6px, 4px)'
              : isCapDropping
              ? 'rotate(18deg) translate(-3px, -4px)'
              : isExcited
              ? 'rotate(14deg) translate(-1px, -2px)'
              : isWrong
              ? 'rotate(-14deg) translate(2px, 4px)'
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

        {/* Sayap Kanan (melambai, pegang buku, mikir, atau menjangkau & mengambil topi yang jatuh) */}
        <g
          className={
            isHappy || showHoverJoy || showDanceEffects
              ? 'animate-owl-wing-right'
              : isCapDropping
              ? 'animate-owl-cap-wing'
              : ''
          }
          style={{
            transformOrigin: '88px 66px',
            ...(isHappy || showHoverJoy || showDanceEffects || isCapDropping
              ? {}
              : {
                  transform: isReading
                    ? 'rotate(24deg) translate(-9px, 8px)'
                    : isThinking
                    ? 'rotate(54deg) translate(-15px, -11px)'
                    : isExcited
                    ? 'rotate(-14deg) translate(1px, -2px)'
                    : isWrong
                    ? 'rotate(14deg) translate(-2px, 4px)'
                    : 'rotate(0deg)',
                  transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
                }),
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
>>>>>>> b21b9b5 (KACAU)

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

<<<<<<< HEAD
      {/* EKSPRESI MATA DINAMIS BERDASARKAN MOOD */}
      {isHappy ? (
=======
      {/* EKSPRESI MATA DINAMIS BERDASARKAN MOOD, JOGET, & HOVER */}
      {isHappy || showDanceEffects ? (
>>>>>>> b21b9b5 (KACAU)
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
<<<<<<< HEAD
=======
      ) : showHoverJoy ? (
        /* Reaksi Kursor Hover: Mata Kiri Berbinar + Mata Kanan Mengedip Ramah (^ ) + Pipi Merona */
        <g>
          <circle cx="45.5" cy="49.5" r="8.8" fill="#0a2558" />
          <circle cx="45.5" cy="49.5" r="6.8" fill="#0f61e9" />
          <circle cx="45.5" cy="49.5" r="4.1" fill="#030712" />
          <circle cx="48.5" cy="46.2" r="2.5" fill="#ffffff" />
          <circle cx="43" cy="52" r="1.3" fill="#67e8f9" />

          <path
            d="M67.5 51 C70 44.5 81 44.5 83.5 51"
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
            fillOpacity="0.6"
          />
          <ellipse
            cx="85"
            cy="58"
            rx="4"
            ry="2.2"
            fill="#fb7185"
            fillOpacity="0.6"
          />
        </g>
>>>>>>> b21b9b5 (KACAU)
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
<<<<<<< HEAD
=======
      ) : isReading ? (
        /* Mata Fokus Membaca Buku (melirik kanan-kiri ke bawah) */
        <g>
          <g className="animate-owl-read-eyes">
            <circle cx="45.5" cy="49.5" r="8.2" fill="#0a2558" />
            <circle cx="74.5" cy="49.5" r="8.2" fill="#0a2558" />
            <circle cx="45.5" cy="49.5" r="6.2" fill="#0f61e9" />
            <circle cx="74.5" cy="49.5" r="6.2" fill="#0f61e9" />
            <circle cx="45.5" cy="49.5" r="3.8" fill="#030712" />
            <circle cx="74.5" cy="49.5" r="3.8" fill="#030712" />
            <circle cx="47.8" cy="47.2" r="2" fill="#ffffff" />
            <circle cx="76.8" cy="47.2" r="2" fill="#ffffff" />
          </g>
          {/* Alis konsentrasi */}
          <path
            d="M35 37 L49 38.5"
            stroke="#0f61e9"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M85 37 L71 38.5"
            stroke="#0f61e9"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </g>
      ) : isCapDropping ? (
        /* Mata Kaget lalu Melirik ke Topi yang Jatuh & Mengikuti saat Diambil Lagi */
        <g>
          <g className="animate-owl-cap-eyes">
            <circle cx="45.5" cy="49.5" r="8.6" fill="#0a2558" />
            <circle cx="74.5" cy="49.5" r="8.6" fill="#0a2558" />
            <circle cx="45.5" cy="49.5" r="6.4" fill="#0f61e9" />
            <circle cx="74.5" cy="49.5" r="6.4" fill="#0f61e9" />
            <circle cx="45.5" cy="49.5" r="3.6" fill="#030712" />
            <circle cx="74.5" cy="49.5" r="3.6" fill="#030712" />
            <circle cx="47.8" cy="47" r="2.1" fill="#ffffff" />
            <circle cx="76.8" cy="47" r="2.1" fill="#ffffff" />
          </g>
          {/* Alis terangkat kaget */}
          <path
            d="M34 34 Q44 29.5 52 34.5"
            stroke="#38bdf8"
            strokeWidth="2.3"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M68 34.5 Q76 29.5 86 34"
            stroke="#38bdf8"
            strokeWidth="2.3"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      ) : isThinking ? (
        /* Mata Melirik ke Atas Kanan sambil Berpikir */
        <g>
          <g className="animate-owl-think-eyes">
            <circle cx="45.5" cy="49.5" r="8.2" fill="#0a2558" />
            <circle cx="74.5" cy="49.5" r="8.2" fill="#0a2558" />
            <circle cx="45.5" cy="49.5" r="6.2" fill="#0f61e9" />
            <circle cx="74.5" cy="49.5" r="6.2" fill="#0f61e9" />
            <circle cx="45.5" cy="49.5" r="3.9" fill="#030712" />
            <circle cx="74.5" cy="49.5" r="3.9" fill="#030712" />
            <circle cx="47.8" cy="46.8" r="2" fill="#ffffff" />
            <circle cx="76.8" cy="46.8" r="2" fill="#ffffff" />
          </g>
          {/* Alis asimetris pose berpikir */}
          <path
            d="M35 38 L50 38"
            stroke="#0f61e9"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M70 36 Q78 31 86 34.5"
            stroke="#38bdf8"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />
        </g>
>>>>>>> b21b9b5 (KACAU)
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
<<<<<<< HEAD
          isHappy
            ? 'M54 57 Q60 54.5 66 57 L60 67.5 Z'
=======
          isHappy || showHoverJoy || showDanceEffects
            ? 'M54 57 Q60 54.5 66 57 L60 67.5 Z'
            : isCapDropping
            ? 'M55.5 57.5 L64.5 57.5 L60 66.5 Z'
>>>>>>> b21b9b5 (KACAU)
            : 'M55 57.5 L65 57.5 L60 65.5 Z'
        }
        fill="url(#qrOwlGoldGrad)"
        stroke="#78350f"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

<<<<<<< HEAD
      {/* Topi Toga Sarjana QuizRush (Sesuai Siluet Logo QuizRush) */}
      <g>
=======
      {/* Buku Terbuka saat Wowo Membaca */}
      {isReading && (
        <g className="animate-owl-book" style={{ transformOrigin: '60px 88px' }}>
          {/* Sampul Buku Biru Tua */}
          <path
            d="M33 78 L59 83 L61 83 L87 78 L89 101 L60 105 L31 101 Z"
            fill="#1e3a8a"
            stroke="#0f172a"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Halaman Kiri */}
          <path
            d="M35 76 L59.5 81 V101.5 L34.5 97.5 Z"
            fill="#f8fafc"
            stroke="#cbd5e1"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          {/* Halaman Kanan + Animasi Lembaran Membalik */}
          <path
            d="M85 76 L60.5 81 V101.5 L85.5 97.5 Z"
            fill="#f1f5f9"
            stroke="#cbd5e1"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <path
            d="M60.5 81 C69 78.5 78 78 83 76.5 L83 96 C77 97.5 68 98.5 60.5 101.5 Z"
            fill="#ffffff"
            stroke="#94a3b8"
            strokeWidth="0.9"
            className="animate-owl-page-flip"
            style={{ transformOrigin: '60.5px 90px' }}
          />
          {/* Garis Teks di Halaman Kiri & Kanan */}
          <path
            d="M39 82 L55 85 M39 87 L55 90 M39 92 L52 94.5"
            stroke="#64748b"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M65 85 L81 82 M65 90 L81 87 M65 94.5 L77 92"
            stroke="#0f61e9"
            strokeOpacity="0.65"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Topi Toga Sarjana QuizRush (bisa jatuh & kembali saat idleAction === 'capDrop') */}
      <g
        className={isCapDropping ? 'animate-owl-cap-drop' : ''}
        style={{ transformOrigin: '60px 18px' }}
      >
>>>>>>> b21b9b5 (KACAU)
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
<<<<<<< HEAD
=======
      </g>
>>>>>>> b21b9b5 (KACAU)
    </svg>
  );
}
