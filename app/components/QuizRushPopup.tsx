'use client';

import React, { useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';

export type PopupVariant = 'success' | 'error' | 'warning' | 'confirm';

export interface QuizRushPopupProps {
  isOpen: boolean;
  variant?: PopupVariant;
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm?: () => void;
  onCancel?: () => void;
  onClose: () => void;
}

function SuccessCrocIllustration() {
  return (
    <div className="relative w-52 h-44 mx-auto flex items-center justify-center select-none pointer-events-none">
      {/* Ambient emerald/cyan glow behind mascot */}
      <div className="absolute inset-x-6 top-3 bottom-4 rounded-full bg-emerald-400/15 blur-2xl" />

      <svg
        viewBox="0 0 240 190"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-[0_10px_18px_rgba(0,0,0,0.4)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="qrCrocSkinSuccess" x1="65" y1="55" x2="130" y2="175" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4ade80" />
            <stop offset="55%" stopColor="#16a34a" />
            <stop offset="100%" stopColor="#15803d" />
          </linearGradient>
          <linearGradient id="qrCrocBellySuccess" x1="80" y1="85" x2="120" y2="140" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#86efac" />
            <stop offset="100%" stopColor="#22c55e" />
          </linearGradient>
          <linearGradient id="qrTrumpetBody" x1="128" y1="88" x2="195" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="60%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#ea580c" />
          </linearGradient>
          <linearGradient id="qrTorsoFadeSuccess" x1="0" y1="145" x2="0" y2="184" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#13223b" stopOpacity="0" />
            <stop offset="100%" stopColor="#13223b" stopOpacity="1" />
          </linearGradient>
        </defs>

        {/* Confetti lines & ribbons */}
        <g className="animate-quizrush-float">
          {/* Top confetti dots & strips */}
          <rect x="76" y="14" width="7" height="3.2" rx="1.6" transform="rotate(-24 76 14)" fill="#22d3ee" />
          <rect x="148" y="18" width="8" height="3.2" rx="1.6" transform="rotate(32 148 18)" fill="#f472b6" />
          <rect x="176" y="34" width="7" height="3.2" rx="1.6" transform="rotate(-40 176 34)" fill="#facc15" />
          <rect x="48" y="42" width="7" height="3.2" rx="1.6" transform="rotate(28 48 42)" fill="#38bdf8" />
          <circle cx="118" cy="14" r="2.6" fill="#fde047" />
          <circle cx="195" cy="90" r="2.8" fill="#34d399" />

          {/* Curled ribbons */}
          <path
            d="M88 30 C83 24, 92 19, 95 25 C97 29, 91 34, 88 39"
            stroke="#facc15"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M135 41 C131 35, 139 30, 142 36 C144 41, 137 44, 135 50"
            stroke="#f472b6"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M167 24 C172 19, 179 25, 174 31 C170 35, 177 40, 181 36"
            stroke="#fb7185"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M54 114 C48 109, 55 102, 59 107 C62 111, 56 117, 54 122"
            stroke="#fb923c"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M174 138 C179 133, 186 139, 181 144 C177 148, 184 153, 189 149"
            stroke="#2dd4bf"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {/* Four-leaf clovers */}
          <g transform="translate(115 36) rotate(-14)">
            <circle cx="-4" cy="-4" r="4.5" fill="#4ade80" />
            <circle cx="4" cy="-4" r="4.5" fill="#22c55e" />
            <circle cx="-4" cy="4" r="4.5" fill="#22c55e" />
            <circle cx="4" cy="4" r="4.5" fill="#16a34a" />
            <path d="M0 0 L0 11" stroke="#86efac" strokeWidth="1.6" strokeLinecap="round" />
          </g>
          <g transform="translate(46 82) rotate(18)">
            <circle cx="-3.8" cy="-3.8" r="4.2" fill="#4ade80" />
            <circle cx="3.8" cy="-3.8" r="4.2" fill="#22c55e" />
            <circle cx="-3.8" cy="3.8" r="4.2" fill="#22c55e" />
            <circle cx="3.8" cy="3.8" r="4.2" fill="#16a34a" />
            <path d="M0 0 L-3 10" stroke="#86efac" strokeWidth="1.5" strokeLinecap="round" />
          </g>
          <g transform="translate(194 112) rotate(24)">
            <circle cx="-4" cy="-4" r="4.4" fill="#4ade80" />
            <circle cx="4" cy="-4" r="4.4" fill="#22c55e" />
            <circle cx="-4" cy="4" r="4.4" fill="#22c55e" />
            <circle cx="4" cy="4" r="4.4" fill="#16a34a" />
            <path d="M0 0 L2 10" stroke="#86efac" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        </g>

        {/* Crocodile Spikes along neck/head back */}
        <path
          d="M72 78 L63 72 L73 68 L66 60 L77 58 L74 49 L85 52 L87 44 L95 51"
          fill="#15803d"
        />

        {/* Crocodile Left Arm (trailing down) */}
        <path
          d="M74 134 C54 136, 44 151, 44 172"
          stroke="url(#qrCrocSkinSuccess)"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <path d="M38 172 C39 178, 49 178, 50 172" fill="#16a34a" />

        {/* Crocodile Neck & Torso */}
        <path
          d="M76 80 C74 104, 70 128, 66 174 L132 174 C130 144, 126 122, 118 106 Z"
          fill="url(#qrCrocSkinSuccess)"
        />

        {/* Dark Skull T-Shirt */}
        <path
          d="M70 130 C84 123, 112 123, 127 131 L133 174 L65 174 Z"
          fill="#0b1224"
          stroke="#22d3ee"
          strokeOpacity="0.28"
          strokeWidth="1.5"
        />
        {/* Sleeve cuffs */}
        <path d="M68 128 C61 131, 58 139, 60 145 L73 145 Z" fill="#0b1224" />
        <path d="M126 130 C134 132, 138 139, 136 146 L123 146 Z" fill="#0b1224" />

        {/* White Skull Emblem on Shirt */}
        <g transform="translate(99, 154)">
          <circle cx="0" cy="-2" r="9.5" fill="#f8fafc" />
          <rect x="-5.5" y="4" width="11" height="6" rx="2.5" fill="#f8fafc" />
          <circle cx="-3.6" cy="-2" r="2.2" fill="#0b1224" />
          <circle cx="3.6" cy="-2" r="2.2" fill="#0b1224" />
          <path d="M-1.2 2.5 L0 0.5 L1.2 2.5 Z" fill="#0b1224" />
          <line x1="-2.5" y1="6.5" x2="-2.5" y2="9.5" stroke="#0b1224" strokeWidth="1.3" strokeLinecap="round" />
          <line x1="0" y1="6.5" x2="0" y2="9.5" stroke="#0b1224" strokeWidth="1.3" strokeLinecap="round" />
          <line x1="2.5" y1="6.5" x2="2.5" y2="9.5" stroke="#0b1224" strokeWidth="1.3" strokeLinecap="round" />
        </g>

        {/* Crocodile Head & Snout lifted toward trumpet */}
        <path
          d="M78 78 C78 56, 98 46, 115 55 C121 58, 128 63, 140 65 C150 67, 152 80, 142 87 C134 93, 121 97, 110 100 C95 103, 78 96, 78 78 Z"
          fill="url(#qrCrocSkinSuccess)"
        />
        {/* Lighter cheek/jaw */}
        <path
          d="M96 90 C112 91, 126 88, 138 82 C132 92, 117 98, 102 98 C93 98, 89 92, 96 90 Z"
          fill="url(#qrCrocBellySuccess)"
          opacity="0.7"
        />
        {/* Happy closed eye arc */}
        <path
          d="M96 67 C96 71.5, 103 71.5, 103 67"
          stroke="#062c1b"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Cute teeth */}
        <path d="M124 89 L126.5 84.5 L129 89 Z" fill="#ffffff" />
        <path d="M132 87 L134 83 L136 87 Z" fill="#ffffff" />

        {/* Right Arm raised holding trumpet */}
        <path
          d="M129 138 C149 133, 155 113, 150 93"
          stroke="url(#qrCrocSkinSuccess)"
          strokeWidth="15"
          strokeLinecap="round"
        />
        <circle cx="150" cy="91" r="7.5" fill="#22c55e" />

        {/* Golden Trumpet */}
        <g className="animate-quizrush-sway" style={{ transformOrigin: '144px 80px' }}>
          <path
            d="M142 78 L178 52 L191 74 L145 84 Z"
            fill="url(#qrTrumpetBody)"
          />
          {/* Trumpet valves */}
          <rect x="155" y="61" width="3" height="8" rx="1.2" transform="rotate(-32 155 61)" fill="#fef08a" />
          <rect x="160" y="57" width="3" height="8" rx="1.2" transform="rotate(-32 160 57)" fill="#fef08a" />
          <rect x="165" y="53" width="3" height="8" rx="1.2" transform="rotate(-32 165 53)" fill="#fef08a" />
          {/* Trumpet inner bell */}
          <ellipse
            cx="185"
            cy="63"
            rx="6"
            ry="13.5"
            transform="rotate(-31 185 63)"
            fill="#ea580c"
            stroke="#fde047"
            strokeWidth="2"
          />
          {/* Sound wave squiggle */}
          <path
            d="M196 52 C202 47, 206 53, 200 57 C207 57, 209 64, 201 66 C207 69, 204 75, 197 73"
            stroke="#fb7185"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        {/* Soft bottom fade to blend smoothly into card */}
        <rect x="35" y="152" width="170" height="32" fill="url(#qrTorsoFadeSuccess)" />
      </svg>
    </div>
  );
}

function SorryCrocIllustration() {
  return (
    <div className="relative w-52 h-44 mx-auto flex items-center justify-center select-none pointer-events-none">
      {/* Ambient rose/purple glow behind mascot */}
      <div className="absolute inset-x-6 top-3 bottom-4 rounded-full bg-rose-500/15 blur-2xl" />

      <svg
        viewBox="0 0 240 190"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-[0_10px_18px_rgba(0,0,0,0.45)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="qrCrocSkinSorry" x1="88" y1="30" x2="145" y2="170" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4ade80" />
            <stop offset="55%" stopColor="#16a34a" />
            <stop offset="100%" stopColor="#15803d" />
          </linearGradient>
          <linearGradient id="qrMapGradient" x1="48" y1="110" x2="195" y2="150" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#a5f3fc" />
            <stop offset="50%" stopColor="#67e8f9" />
            <stop offset="100%" stopColor="#99f6e4" />
          </linearGradient>
        </defs>

        {/* Tangled Thorny Vines Behind Crocodile */}
        <g stroke="#94a3b8" strokeOpacity="0.65" strokeLinecap="round" strokeLinejoin="round">
          {/* Left vine branches */}
          <path d="M58 158 C42 125, 44 80, 62 46 C72 28, 86 24, 92 34" strokeWidth="2.4" />
          <path d="M50 112 C34 94, 34 65, 48 48" strokeWidth="2" />
          <path d="M62 85 C74 75, 80 60, 74 44" strokeWidth="1.8" />
          {/* Left thorns */}
          <path d="M46 118 L39 113 M44 92 L37 88 M53 66 L46 61 M68 42 L64 34 M42 64 L35 61" strokeWidth="2" />

          {/* Right vine branches */}
          <path d="M180 158 C196 125, 194 78, 174 45 C164 29, 150 26, 145 38" strokeWidth="2.4" />
          <path d="M188 115 C204 98, 204 68, 188 50" strokeWidth="2" />
          <path d="M174 86 C160 76, 155 60, 162 44" strokeWidth="1.8" />
          {/* Right thorns */}
          <path d="M192 118 L199 113 M193 92 L201 88 M183 64 L191 59 M168 41 L172 33 M198 68 L205 64" strokeWidth="2" />
        </g>

        {/* Crocodile Tail peeking at bottom */}
        <path d="M84 150 C72 158, 66 168, 62 174 L86 174 Z" fill="#15803d" />
        <path d="M150 148 C162 156, 168 166, 172 174 L148 174 Z" fill="#15803d" />

        {/* Back Spikes behind head */}
        <path
          d="M100 50 L96 42 L105 44 L106 35 L114 40 L118 33 L123 41"
          fill="#15803d"
        />

        {/* Crocodile Head & Snout (facing right, slightly confused) */}
        <path
          d="M97 56 C97 42, 118 38, 130 46 C138 50, 148 48, 156 54 C162 59, 160 72, 149 76 C139 79, 126 79, 116 80 L97 80 Z"
          fill="url(#qrCrocSkinSorry)"
        />
        {/* Two round confused eyes */}
        <circle cx="116" cy="50" r="5" fill="#ffffff" />
        <circle cx="127" cy="49" r="5" fill="#ffffff" />
        <circle cx="117.5" cy="50.5" r="2.2" fill="#0f172a" />
        <circle cx="128.5" cy="49.5" r="2.2" fill="#0f172a" />

        {/* Nostril */}
        <circle cx="151" cy="55" r="1.5" fill="#064e3b" />

        {/* Teeth along snout */}
        <path d="M132 76 L135 71 L138 76 Z" fill="#ffffff" />
        <path d="M141 75 L144 70 L147 75 Z" fill="#ffffff" />
        <path d="M149 74 L152 70 L154 74 Z" fill="#ffffff" />

        {/* Torso & Skull T-shirt */}
        <path
          d="M96 78 L138 78 L146 135 L90 135 Z"
          fill="#0b1224"
          stroke="#fb7185"
          strokeOpacity="0.28"
          strokeWidth="1.5"
        />
        {/* Sleeves */}
        <path d="M97 81 L83 96 L94 103 L100 91 Z" fill="#0b1224" />
        <path d="M137 81 L152 95 L142 103 L134 91 Z" fill="#0b1224" />

        {/* White Skull Emblem */}
        <g transform="translate(117, 101)">
          <circle cx="0" cy="-2" r="8.5" fill="#f8fafc" />
          <rect x="-4.8" y="3.5" width="9.6" height="5.2" rx="2.2" fill="#f8fafc" />
          <circle cx="-3.2" cy="-2" r="2" fill="#0b1224" />
          <circle cx="3.2" cy="-2" r="2" fill="#0b1224" />
          <path d="M-1 2 L0 0.3 L1 2 Z" fill="#0b1224" />
        </g>

        {/* Crocodile Arms holding the map */}
        <path d="M88 99 L72 117" stroke="#22c55e" strokeWidth="11" strokeLinecap="round" />
        <path d="M147 98 L164 116" stroke="#22c55e" strokeWidth="11" strokeLinecap="round" />

        {/* Unfolded Folded Map */}
        <g className="animate-quizrush-sway" style={{ transformOrigin: '120px 135px' }}>
          {/* Left panel */}
          <polygon points="44,124 78,108 88,148 56,164" fill="#67e8f9" fillOpacity="0.88" stroke="#cffafe" strokeWidth="1.2" />
          {/* Center-left panel */}
          <polygon points="78,108 116,120 118,158 88,148" fill="#22d3ee" fillOpacity="0.78" stroke="#cffafe" strokeWidth="1.2" />
          {/* Center-right panel */}
          <polygon points="116,120 156,108 150,148 118,158" fill="#5eead4" fillOpacity="0.82" stroke="#cffafe" strokeWidth="1.2" />
          {/* Right panel */}
          <polygon points="156,108 194,124 182,162 150,148" fill="#a5f3fc" fillOpacity="0.9" stroke="#cffafe" strokeWidth="1.2" />

          {/* Dashed trail on map */}
          <path
            d="M66 142 C82 126, 98 144, 114 136 C132 128, 140 144, 158 130"
            stroke="#0f172a"
            strokeOpacity="0.6"
            strokeWidth="2.2"
            strokeDasharray="4 4"
            strokeLinecap="round"
            fill="none"
          />

          {/* Red X mark on right side of map */}
          <path
            d="M162 125 L176 139 M176 125 L162 139"
            stroke="#f43f5e"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
        </g>

        {/* Cute thumbs/hands gripping map edges */}
        <circle cx="71" cy="117" r="6" fill="#4ade80" />
        <circle cx="165" cy="116" r="6" fill="#4ade80" />
      </svg>
    </div>
  );
}

export default function QuizRushPopup({
  isOpen,
  variant = 'success',
  title,
  message,
  confirmText,
  cancelText,
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
  onClose,
}: QuizRushPopupProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) {
        if (onCancel) onCancel();
        else onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, loading, onCancel, onClose]);

  if (!isOpen) return null;

  const isSuccess = variant === 'success';
  const showCancel = Boolean(cancelText || onCancel || variant === 'confirm');

  const resolvedTitle =
    title ??
    (isSuccess
      ? 'Selamat!'
      : variant === 'confirm'
      ? 'Konfirmasi Aksi'
      : variant === 'warning'
      ? 'Perhatian!'
      : 'Oh, Maaf!');

  const resolvedConfirmText =
    confirmText ??
    (isSuccess
      ? 'Lanjutkan'
      : variant === 'confirm'
      ? 'Ya, Lanjutkan'
      : 'Coba Lagi');

  const resolvedCancelText = cancelText ?? 'Batal';

  const cardThemeClass = isSuccess
    ? 'bg-gradient-to-b from-[#132b38] via-[#141d3b] to-[#10162f] border-emerald-400/55 shadow-[0_0_55px_rgba(16,185,129,0.28),0_0_25px_rgba(0,195,255,0.2)]'
    : variant === 'warning' || (variant === 'confirm' && !destructive)
    ? 'bg-gradient-to-b from-[#2b2232] via-[#191a39] to-[#10162f] border-amber-400/55 shadow-[0_0_55px_rgba(251,191,36,0.22),0_0_25px_rgba(168,85,247,0.18)]'
    : 'bg-gradient-to-b from-[#2e162e] via-[#1c1637] to-[#10162f] border-rose-400/55 shadow-[0_0_55px_rgba(244,63,94,0.28),0_0_25px_rgba(168,85,247,0.18)]';

  const primaryBtnClass = isSuccess
    ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:via-teal-400 hover:to-cyan-400 text-white shadow-[0_8px_24px_rgba(20,184,166,0.42)]'
    : variant === 'warning' || (variant === 'confirm' && !destructive)
    ? 'bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 hover:from-amber-300 hover:to-orange-400 text-[#0b1026] shadow-[0_8px_24px_rgba(245,158,11,0.38)]'
    : 'bg-gradient-to-r from-rose-500 via-pink-500 to-orange-500 hover:from-rose-400 hover:via-pink-400 hover:to-orange-400 text-white shadow-[0_8px_24px_rgba(244,63,94,0.42)]';

  const handleBackdropClick = () => {
    if (loading) return;
    if (onCancel) onCancel();
    else onClose();
  };

  const handlePrimaryClick = () => {
    if (loading) return;
    if (onConfirm) onConfirm();
    else onClose();
  };

  const handleCancelClick = () => {
    if (loading) return;
    if (onCancel) onCancel();
    else onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quizrush-popup-title"
      onClick={handleBackdropClick}
      className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-[#060919]/80 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-[385px] rounded-[28px] border-2 px-7 pt-6 pb-8 text-center text-white animate-quizrush-popup ${cardThemeClass}`}
      >
        {/* Subtle top-right close button */}
        <button
          type="button"
          onClick={handleCancelClick}
          disabled={loading}
          aria-label="Tutup pop-up"
          className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white transition-colors disabled:opacity-40 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Mascot Illustration matching template */}
        <div className="mb-2">
          {isSuccess ? <SuccessCrocIllustration /> : <SorryCrocIllustration />}
        </div>

        {/* Heading */}
        <h2
          id="quizrush-popup-title"
          className="text-2xl font-extrabold tracking-tight text-white mb-2"
        >
          {resolvedTitle}
        </h2>

        {/* Message */}
        <p className="text-sm text-slate-300 leading-relaxed max-w-[300px] mx-auto mb-7 whitespace-pre-line">
          {message}
        </p>

        {/* Pill CTA Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          {showCancel && (
            <button
              type="button"
              disabled={loading}
              onClick={handleCancelClick}
              className="min-w-[120px] px-6 py-3 rounded-full text-sm font-bold text-slate-200 bg-white/10 hover:bg-white/15 border border-white/15 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              {resolvedCancelText}
            </button>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={handlePrimaryClick}
            className={`min-w-[165px] inline-flex items-center justify-center gap-2 px-8 py-3 rounded-full text-sm font-extrabold tracking-wide transition-all active:scale-95 disabled:opacity-60 cursor-pointer ${primaryBtnClass}`}
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{resolvedConfirmText}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
