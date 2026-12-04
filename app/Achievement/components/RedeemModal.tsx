'use client';

import React, { useState } from 'react';
import { X, Gift, CircleDollarSign, Check } from 'lucide-react';
import { usePopup } from '@/app/components/PopupProvider';

interface RedeemModalProps {
  isOpen: boolean;
  onClose: () => void;
  coins: number;
  role: string;
  redeemedItems: string[];
  onRedeemSuccess: (newCoins: number, itemId: string) => void;
}

const REDEEM_CATALOG = [
  {
    id: 'frame_aurora',
    name: 'Bingkai Profil Aurora Neon',
    description: 'Hiasan bingkai bercahaya untuk profil QuizRush-mu.',
    cost: 300,
    tag: 'Kosmetik',
  },
  {
    id: 'powerup_time',
    name: 'Paket 3x Tambah Waktu',
    description: 'Bonus waktu ekstra saat bermain kuis cepat.',
    cost: 200,
    tag: 'Power-Up',
  },
  {
    id: 'title_champion',
    name: 'Gelar Estetik "Bintang Kelas"',
    description: 'Tampilkan gelar spesial di samping namamu.',
    cost: 500,
    tag: 'Gelar',
  },
];

export default function RedeemModal({
  isOpen,
  onClose,
  coins,
  redeemedItems,
  onRedeemSuccess,
}: RedeemModalProps) {
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const { showSuccess, showError } = usePopup();

  if (!isOpen) return null;

  const handleRedeem = async (item: (typeof REDEEM_CATALOG)[number]) => {
    setLoadingId(item.id);
    try {
      const res = await fetch('/api/achievements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'redeem',
          itemId: item.id,
          itemName: item.name,
          cost: item.cost,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        await showSuccess(data.message, 'Penukaran Berhasil!', 'Keren!');
        onRedeemSuccess(data.newCoins, item.id);
      } else {
        await showError(data.error || 'Gagal menukar koin', 'Penukaran Gagal');
      }
    } catch (error) {
      console.error('Error redeem:', error);
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-[#151c36] border-2 border-amber-400/40 rounded-3xl p-6 text-white shadow-[0_0_35px_rgba(251,191,36,0.25)]">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-white/5 hover:bg-white/15 text-gray-400 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5 mb-2">
          <Gift className="w-6 h-6 text-amber-400" />
          <h2 className="text-xl font-extrabold">Tukar Saldo Koin</h2>
        </div>

        <p className="text-xs text-gray-400 mb-4">
          Saldo Koin kamu saat ini:{' '}
          <span className="font-extrabold text-amber-300">{coins} Koin</span>
        </p>

        <div className="space-y-3">
          {REDEEM_CATALOG.map((item) => {
            const owned = redeemedItems.includes(item.id);
            const canAfford = coins >= item.cost;

            return (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-[#0b1026]/90 border border-cyan-500/20 flex items-center justify-between gap-3"
              >
                <div>
                  <span className="inline-block px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 text-[10px] font-bold mb-1">
                    {item.tag}
                  </span>
                  <h3 className="text-sm font-bold text-white">{item.name}</h3>
                  <p className="text-[11px] text-gray-400 mt-0.5">{item.description}</p>
                </div>

                {owned ? (
                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-300 text-xs font-bold shrink-0">
                    <Check className="w-3.5 h-3.5" /> Dimiliki
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={!canAfford || loadingId === item.id}
                    onClick={() => handleRedeem(item)}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-linear-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-[#0b1026] text-xs font-extrabold shrink-0 disabled:opacity-40 transition-all"
                  >
                    <CircleDollarSign className="w-3.5 h-3.5" />
                    <span>{item.cost}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}