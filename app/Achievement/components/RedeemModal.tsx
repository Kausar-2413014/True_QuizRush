'use client';

import React, { useState } from 'react';
import { X, Gift, CircleDollarSign, Check } from 'lucide-react';
import { usePopup } from '@/app/components/PopupProvider';
import { apiClient } from '@/app/lib/api-client';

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
      const data = await apiClient.redeemAchievementItem(
        item.id,
        item.name,
        item.cost
      );
      await showSuccess(data.message, 'Penukaran Berhasil!', 'Keren!');
      onRedeemSuccess(data.newCoins, item.id);
    } catch (error: unknown) {
      console.error('Error redeem:', error);
      const message =
        error instanceof Error ? error.message : 'Gagal menukar koin';
      await showError(message, 'Penukaran Gagal');
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A1B2E]/75 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-[#F2F6FB] border border-[#C4D2E1] rounded-3xl p-6 text-[#0A1B2E] shadow-2xl shadow-[#0A1B2E]/50">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-[#E1E8F0] hover:bg-[#C4D2E1] text-[#34506D] hover:text-[#0A1B2E] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5 mb-2">
          <Gift className="w-6 h-6 text-[#112A46]" />
          <h2 className="text-xl font-extrabold text-[#0A1B2E]">Tukar Saldo Koin</h2>
        </div>

        <p className="text-xs text-[#34506D] mb-4">
          Saldo Koin kamu saat ini:{' '}
          <span className="font-extrabold text-amber-700">{coins} Koin</span>
        </p>

        <div className="space-y-3">
          {REDEEM_CATALOG.map((item) => {
            const owned = redeemedItems.includes(item.id);
            const canAfford = coins >= item.cost;

            return (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-[#E1E8F0] border border-[#C4D2E1] flex items-center justify-between gap-3"
              >
                <div>
                  <span className="inline-block px-2 py-0.5 rounded bg-white border border-[#C4D2E1] text-[#112A46] text-[10px] font-bold mb-1">
                    {item.tag}
                  </span>
                  <h3 className="text-sm font-bold text-[#0A1B2E]">{item.name}</h3>
                  <p className="text-[11px] text-[#34506D] mt-0.5">{item.description}</p>
                </div>

                {owned ? (
                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold shrink-0">
                    <Check className="w-3.5 h-3.5" /> Dimiliki
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={!canAfford || loadingId === item.id}
                    onClick={() => handleRedeem(item)}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] text-xs font-extrabold shrink-0 disabled:opacity-40 transition-all cursor-pointer"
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