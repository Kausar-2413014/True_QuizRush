'use client';

import React from 'react';

export type HeroIllustrationVariant = 'arena' | 'daily' | 'shop' | 'classroom';

interface HeroIllustrationProps {
  variant: HeroIllustrationVariant;
  className?: string;
}

const HALO_BY_VARIANT: Record<HeroIllustrationVariant, string> = {
  arena: 'rgba(139, 92, 246, 0.34)',
  daily: 'rgba(249, 115, 22, 0.32)',
  shop: 'rgba(245, 158, 11, 0.32)',
  classroom: 'rgba(16, 185, 129, 0.32)',
};

export default function HeroIllustration({
  variant,
  className = '',
}: HeroIllustrationProps) {
  const haloColor = HALO_BY_VARIANT[variant];

  return (
    <div
      aria-hidden="true"
      className={`relative flex items-center justify-center pointer-events-none select-none ${className}`}
    >
      {/* Halo radial lembut di belakang ilustrasi agar outline gelap tetap tajam di Dark Mode */}
      <div
        className="absolute inset-4 rounded-full blur-2xl opacity-35 dark:opacity-55 transition-opacity duration-200"
        style={{
          background: `radial-gradient(circle, ${haloColor} 0%, transparent 72%)`,
        }}
      />

      <svg
        viewBox="0 0 320 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 w-full h-full max-w-[300px] lg:max-w-[320px] overflow-visible"
      >
        {/* Pola Titik Halus Latar Belakang */}
        <g className="text-slate-400/55 dark:text-slate-300/30" fill="currentColor">
          <circle cx="48" cy="48" r="2" />
          <circle cx="64" cy="48" r="2" />
          <circle cx="80" cy="48" r="2" />
          <circle cx="48" cy="64" r="2" />
          <circle cx="64" cy="64" r="2" />
          <circle cx="248" cy="166" r="2" />
          <circle cx="264" cy="166" r="2" />
          <circle cx="280" cy="166" r="2" />
          <circle cx="264" cy="182" r="2" />
          <circle cx="280" cy="182" r="2" />
        </g>

        {/* Garis Lengkung Putus-Putus Organik */}
        <path
          d="M36 164 C54 114, 90 54, 156 42 C214 31, 266 56, 286 112"
          stroke="currentColor"
          className="text-slate-400/50 dark:text-slate-400/35"
          strokeWidth="2"
          strokeDasharray="5 6"
          strokeLinecap="round"
        />

        {/* Elemen Mikro Dekoratif: Kotak Kecil Miring & Sparkles 4-Sudut */}
        <g className="qr-hero-float-b">
          <rect
            x="40"
            y="108"
            width="11"
            height="11"
            rx="2.5"
            transform="rotate(-16 40 108)"
            fill="#FACC15"
            stroke="#0F172A"
            strokeWidth="2"
          />
        </g>
        <g className="qr-hero-float-a">
          <rect
            x="272"
            y="58"
            width="10"
            height="10"
            rx="2.5"
            transform="rotate(20 272 58)"
            fill="#3B82F6"
            stroke="#0F172A"
            strokeWidth="2"
          />
        </g>
        <g className="qr-hero-float-c">
          <path
            d="M254 32 L257.5 41.5 L267 45 L257.5 48.5 L254 58 L250.5 48.5 L241 45 L250.5 41.5 Z"
            fill="#FACC15"
            stroke="#0F172A"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>
        <g className="qr-hero-float-a">
          <path
            d="M72 174 L74.5 180.5 L81 183 L74.5 185.5 L72 192 L69.5 185.5 L63 183 L69.5 180.5 Z"
            fill="#F43F5E"
            stroke="#0F172A"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </g>
        <path
          d="M288 138 L290 143 L295 145 L290 147 L288 152 L286 147 L281 145 L286 143 Z"
          fill="#10B981"
          stroke="#0F172A"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />

        {/* SLIDE 1: QUIZRUSH ARENA (Gamepad + Wheel + Petir + Badge) */}
        {variant === 'arena' && (
          <g>
            {/* Segmen Spinning Wheel di Kanan Atas */}
            <g className="qr-hero-float-b">
              <circle
                cx="228"
                cy="78"
                r="34"
                fill="#8B5CF6"
                stroke="#0F172A"
                strokeWidth="2.5"
              />
              <path
                d="M228 78 L228 44 A34 34 0 0 1 258 62 Z"
                fill="#FACC15"
                stroke="#0F172A"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path
                d="M228 78 L258 62 A34 34 0 0 1 254 102 Z"
                fill="#10B981"
                stroke="#0F172A"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path
                d="M228 78 L254 102 A34 34 0 0 1 206 104 Z"
                fill="#F43F5E"
                stroke="#0F172A"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <circle
                cx="228"
                cy="78"
                r="9"
                fill="#FFFFFF"
                stroke="#0F172A"
                strokeWidth="2.5"
              />
            </g>

            {/* Bayangan Dasar Lunak */}
            <ellipse
              cx="154"
              cy="182"
              rx="74"
              ry="10"
              fill="#0F172A"
              fillOpacity="0.18"
            />

            {/* Gamepad Utama Bold-Outline */}
            <g transform="rotate(-7 154 126)">
              <path
                d="M84 96 C84 82, 96 74, 112 74 H196 C212 74, 224 82, 224 96 L232 142 C234 156, 222 168, 208 164 L186 154 H122 L100 164 C86 168, 74 156, 76 142 Z"
                fill="#3B82F6"
                stroke="#0F172A"
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
              {/* Panel Depan Terang */}
              <rect
                x="96"
                y="86"
                width="116"
                height="54"
                rx="22"
                fill="#EFF6FF"
                stroke="#0F172A"
                strokeWidth="2.4"
              />
              {/* D-Pad Kuning */}
              <path
                d="M118 100 H128 V108 H136 V118 H128 V126 H118 V118 H110 V108 H118 Z"
                fill="#FACC15"
                stroke="#0F172A"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              {/* 4 Tombol Aksi Berwarna */}
              <circle
                cx="186"
                cy="101"
                r="6.5"
                fill="#F43F5E"
                stroke="#0F172A"
                strokeWidth="2.2"
              />
              <circle
                cx="199"
                cy="113"
                r="6.5"
                fill="#10B981"
                stroke="#0F172A"
                strokeWidth="2.2"
              />
              <circle
                cx="186"
                cy="125"
                r="6.5"
                fill="#F59E0B"
                stroke="#0F172A"
                strokeWidth="2.2"
              />
              <circle
                cx="173"
                cy="113"
                r="6.5"
                fill="#8B5CF6"
                stroke="#0F172A"
                strokeWidth="2.2"
              />
              {/* Strip Tengah */}
              <rect
                x="148"
                y="110"
                width="14"
                height="6"
                rx="3"
                fill="#94A3B8"
                stroke="#0F172A"
                strokeWidth="1.8"
              />
            </g>

            {/* Badge Petir Melayang Kiri Atas */}
            <g className="qr-hero-float-a">
              <g transform="rotate(-12 94 58)">
                <rect
                  x="72"
                  y="38"
                  width="44"
                  height="38"
                  rx="11"
                  fill="#FACC15"
                  stroke="#0F172A"
                  strokeWidth="2.5"
                />
                <path
                  d="M97 45 L86 59 H94 L91 70 L103 55 H95 Z"
                  fill="#FFFFFF"
                  stroke="#0F172A"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
              </g>
            </g>
          </g>
        )}

        {/* SLIDE 2: TANTANGAN HARIAN (Target Bullseye + Dart + Koin Emas + Badge +100) */}
        {variant === 'daily' && (
          <g>
            {/* Bayangan Dasar */}
            <ellipse
              cx="162"
              cy="184"
              rx="66"
              ry="10"
              fill="#0F172A"
              fillOpacity="0.18"
            />

            {/* Target Bullseye Besar */}
            <circle
              cx="160"
              cy="116"
              r="58"
              fill="#F43F5E"
              stroke="#0F172A"
              strokeWidth="2.8"
            />
            <circle
              cx="160"
              cy="116"
              r="42"
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth="2.5"
            />
            <circle
              cx="160"
              cy="116"
              r="26"
              fill="#F97316"
              stroke="#0F172A"
              strokeWidth="2.5"
            />
            <circle
              cx="160"
              cy="116"
              r="11"
              fill="#FACC15"
              stroke="#0F172A"
              strokeWidth="2.5"
            />

            {/* Anak Panah Menancap Tepat di Tengah */}
            <g className="qr-hero-float-c">
              <line
                x1="162"
                y1="114"
                x2="232"
                y2="58"
                stroke="#0F172A"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <line
                x1="162"
                y1="114"
                x2="232"
                y2="58"
                stroke="#3B82F6"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M214 72 L222 50 L240 52 L232 60 Z"
                fill="#10B981"
                stroke="#0F172A"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path
                d="M214 72 L236 68 L238 84 L222 78 Z"
                fill="#FACC15"
                stroke="#0F172A"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
            </g>

            {/* Koin Emas Kiri Bawah */}
            <g className="qr-hero-float-a">
              <circle
                cx="96"
                cy="148"
                r="22"
                fill="#F59E0B"
                stroke="#0F172A"
                strokeWidth="2.5"
              />
              <circle
                cx="96"
                cy="148"
                r="14"
                fill="#FACC15"
                stroke="#0F172A"
                strokeWidth="2"
              />
              <path
                d="M96 140 L98.5 145 L104 146 L100 150 L101 155.5 L96 153 L91 155.5 L92 150 L88 146 L93.5 145 Z"
                fill="#FFFBEB"
                stroke="#0F172A"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </g>

            {/* Badge +100 Miring Kiri Atas */}
            <g className="qr-hero-float-b">
              <g transform="rotate(-11 98 64)">
                <rect
                  x="64"
                  y="46"
                  width="68"
                  height="32"
                  rx="10"
                  fill="#FACC15"
                  stroke="#0F172A"
                  strokeWidth="2.5"
                />
                <text
                  x="98"
                  y="67"
                  textAnchor="middle"
                  fill="#0F172A"
                  fontSize="15"
                  fontWeight="800"
                  fontFamily="var(--font-heading), sans-serif"
                >
                  +100
                </text>
              </g>
            </g>

            {/* Koin Kecil Kanan Bawah */}
            <g className="qr-hero-float-b">
              <circle
                cx="236"
                cy="154"
                r="16"
                fill="#FACC15"
                stroke="#0F172A"
                strokeWidth="2.5"
              />
              <circle
                cx="236"
                cy="154"
                r="9"
                fill="#F59E0B"
                stroke="#0F172A"
                strokeWidth="1.8"
              />
            </g>
          </g>
        )}

        {/* SLIDE 3: QUIZRUSH SHOP (Tas Power-Up + Kristal Ungu + Koin + Perisai) */}
        {variant === 'shop' && (
          <g>
            {/* Bayangan Dasar */}
            <ellipse
              cx="162"
              cy="184"
              rx="68"
              ry="10"
              fill="#0F172A"
              fillOpacity="0.18"
            />

            {/* Kristal Ungu Menyembul di Belakang Tas */}
            <g className="qr-hero-float-a">
              <polygon
                points="162,38 190,74 162,110 134,74"
                fill="#8B5CF6"
                stroke="#0F172A"
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              <polygon
                points="162,38 176,74 162,110 148,74"
                fill="#C4B5FD"
                stroke="#0F172A"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </g>

            {/* Tas Power-Up Arcade */}
            <path
              d="M132 90 C132 64, 192 64, 192 90"
              stroke="#0F172A"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d="M132 90 C132 64, 192 64, 192 90"
              stroke="#FACC15"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M104 88 H220 L210 166 C209 173 203 178 196 178 H128 C121 178 115 173 114 166 Z"
              fill="#F59E0B"
              stroke="#0F172A"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            {/* Lipatan Atas Tas */}
            <rect
              x="102"
              y="84"
              width="120"
              height="18"
              rx="6"
              fill="#FACC15"
              stroke="#0F172A"
              strokeWidth="2.6"
            />
            {/* Emblem Petir di Tengah Tas */}
            <circle
              cx="162"
              cy="138"
              r="22"
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth="2.5"
            />
            <path
              d="M165 123 L152 140 H161 L158 153 L172 135 H163 Z"
              fill="#3B82F6"
              stroke="#0F172A"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />

            {/* Perisai Emerald Kanan Bawah */}
            <g className="qr-hero-float-b">
              <path
                d="M236 116 L258 124 V142 C258 156 248 166 236 171 C224 166 214 156 214 142 V124 Z"
                fill="#10B981"
                stroke="#0F172A"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <path
                d="M227 143 L234 150 L246 135"
                stroke="#FFFFFF"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            {/* Koin Emas Kiri Bawah */}
            <g className="qr-hero-float-c">
              <circle
                cx="88"
                cy="144"
                r="20"
                fill="#FACC15"
                stroke="#0F172A"
                strokeWidth="2.5"
              />
              <circle
                cx="88"
                cy="144"
                r="12"
                fill="#F59E0B"
                stroke="#0F172A"
                strokeWidth="1.8"
              />
              <text
                x="88"
                y="149"
                textAnchor="middle"
                fill="#0F172A"
                fontSize="13"
                fontWeight="800"
              >
                ★
              </text>
            </g>
          </g>
        )}

        {/* SLIDE 4: RUANG KELAS (3 Buku Warna-Warni + Topi Wisuda + Pensil + Badge A+ + Centang Hijau) */}
        {variant === 'classroom' && (
          <g>
            {/* Bayangan Dasar */}
            <ellipse
              cx="162"
              cy="184"
              rx="78"
              ry="10"
              fill="#0F172A"
              fillOpacity="0.18"
            />

            {/* Buku 3 (Paling Bawah — Hijau Emerald) */}
            <g>
              <rect
                x="92"
                y="146"
                width="136"
                height="28"
                rx="7"
                fill="#10B981"
                stroke="#0F172A"
                strokeWidth="2.6"
              />
              <rect
                x="108"
                y="152"
                width="106"
                height="16"
                rx="3"
                fill="#ECFDF5"
                stroke="#0F172A"
                strokeWidth="2"
              />
            </g>

            {/* Buku 2 (Tengah — Biru) */}
            <g>
              <rect
                x="102"
                y="120"
                width="126"
                height="28"
                rx="7"
                fill="#3B82F6"
                stroke="#0F172A"
                strokeWidth="2.6"
              />
              <rect
                x="116"
                y="126"
                width="98"
                height="16"
                rx="3"
                fill="#EFF6FF"
                stroke="#0F172A"
                strokeWidth="2"
              />
            </g>

            {/* Buku 1 (Atas — Oranye / Amber) */}
            <g>
              <rect
                x="96"
                y="94"
                width="124"
                height="28"
                rx="7"
                fill="#F59E0B"
                stroke="#0F172A"
                strokeWidth="2.6"
              />
              <rect
                x="110"
                y="100"
                width="96"
                height="16"
                rx="3"
                fill="#FFFBEB"
                stroke="#0F172A"
                strokeWidth="2"
              />
            </g>

            {/* Topi Wisuda di Atas Tumpukan Buku */}
            <g transform="translate(0, -2)">
              <path
                d="M126 76 V92 C126 98, 190 98, 190 92 V76 Z"
                fill="#1E293B"
                stroke="#0F172A"
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              <polygon
                points="158,46 216,70 158,90 100,70"
                fill="#334155"
                stroke="#0F172A"
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              {/* Rumbai Kuning Topi Wisuda */}
              <path
                d="M158 68 L202 78 V98"
                stroke="#FACC15"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle
                cx="158"
                cy="68"
                r="4.5"
                fill="#FACC15"
                stroke="#0F172A"
                strokeWidth="2"
              />
              <circle
                cx="202"
                cy="101"
                r="5"
                fill="#FACC15"
                stroke="#0F172A"
                strokeWidth="2"
              />
            </g>

            {/* Pensil Kuning Miring di Kanan */}
            <g className="qr-hero-float-c">
              <g transform="rotate(28 242 112)">
                <rect
                  x="234"
                  y="74"
                  width="16"
                  height="64"
                  rx="3"
                  fill="#FACC15"
                  stroke="#0F172A"
                  strokeWidth="2.4"
                />
                <rect
                  x="234"
                  y="66"
                  width="16"
                  height="11"
                  rx="3"
                  fill="#F43F5E"
                  stroke="#0F172A"
                  strokeWidth="2.4"
                />
                <polygon
                  points="234,138 250,138 242,154"
                  fill="#FDE68A"
                  stroke="#0F172A"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
                <polygon points="239,148 245,148 242,154" fill="#0F172A" />
              </g>
            </g>

            {/* Badge A+ Biru Muda Miring di Kiri Atas */}
            <g className="qr-hero-float-a">
              <g transform="rotate(-14 82 64)">
                <rect
                  x="56"
                  y="44"
                  width="52"
                  height="38"
                  rx="11"
                  fill="#38BDF8"
                  stroke="#0F172A"
                  strokeWidth="2.5"
                />
                <text
                  x="82"
                  y="69"
                  textAnchor="middle"
                  fill="#0F172A"
                  fontSize="18"
                  fontWeight="800"
                  fontFamily="var(--font-heading), sans-serif"
                >
                  A+
                </text>
              </g>
            </g>

            {/* Lingkaran Centang Hijau Emerald di Kanan Bawah */}
            <g className="qr-hero-float-b">
              <circle
                cx="228"
                cy="158"
                r="20"
                fill="#10B981"
                stroke="#0F172A"
                strokeWidth="2.6"
              />
              <path
                d="M219 158 L225.5 164.5 L238 151"
                stroke="#FFFFFF"
                strokeWidth="3.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </g>
        )}
      </svg>
    </div>
  );
}
