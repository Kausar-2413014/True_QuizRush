'use client';

import React, { useMemo, useState } from 'react';
import { Backpack, Loader2, Sparkles, X } from 'lucide-react';
import {
  SHOP_CATALOG,
  SHOP_CATEGORIES,
  ShopCategory,
  ShopItem,
  isRareShopItem,
} from '@/app/Shop/catalog';
import {
  CARD_ACCENT_STYLES,
  renderPowerUpIcon,
} from '@/app/Shop/components/ShopIcons';

interface ShopPowerUpBagProps {
  shopInventory: Record<string, number>;
  usingShopItemId: string | null;
  disabled: boolean;
  onUseShopItem: (item: ShopItem) => Promise<boolean> | void;
}

type BagFilter = 'all' | 'rare' | ShopCategory;

export default function ShopPowerUpBag({
  shopInventory,
  usingShopItemId,
  disabled,
  onUseShopItem,
}: ShopPowerUpBagProps) {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [filter, setFilter] = useState<BagFilter>('all');

  const ownedItems = useMemo(() => {
    return SHOP_CATALOG.map((item) => ({
      item,
      qty: Number(shopInventory[item.id]) || 0,
      isRare: Boolean(item.isRare || isRareShopItem(item.id)),
    }))
      .filter((entry) => entry.qty > 0)
      .sort((a, b) => {
        if (a.isRare !== b.isRare) return a.isRare ? -1 : 1;
        return b.qty - a.qty;
      });
  }, [shopInventory]);

  const totalStock = useMemo(
    () => ownedItems.reduce((sum, entry) => sum + entry.qty, 0),
    [ownedItems]
  );

  const rareStockCount = useMemo(
    () =>
      ownedItems
        .filter((entry) => entry.isRare)
        .reduce((sum, entry) => sum + entry.qty, 0),
    [ownedItems]
  );

  const visibleItems = useMemo(() => {
    return ownedItems.filter((entry) => {
      if (filter === 'all') return true;
      if (filter === 'rare') return entry.isRare;
      return entry.item.category === filter;
    });
  }, [ownedItems, filter]);

  const handleActivate = async (item: ShopItem) => {
    if (disabled || usingShopItemId) return;
    const ok = await onUseShopItem(item);
    if (ok !== false) {
      setIsOpen(false);
    }
  };

  return (
    <div className="relative flex items-end">
      {/* Popover Panel Tas Power-Up Shop */}
      {isOpen && (
        <div className="fixed sm:absolute bottom-24 sm:bottom-[calc(100%+10px)] right-3 sm:right-0 z-50 w-[calc(100vw-24px)] sm:w-[410px] max-h-[68vh] flex flex-col rounded-2xl bg-[#100d29]/98 backdrop-blur-xl border-2 border-purple-400/55 shadow-[0_0_38px_rgba(168,85,247,0.35)] animate-popIn overflow-hidden">
          {/* Header Tas */}
          <div className="px-4 py-3 border-b border-white/10 bg-linear-to-r from-purple-950/80 via-[#151238] to-cyan-950/60 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-purple-500/25 border border-purple-400/55 flex items-center justify-center text-purple-200 shrink-0">
                <Backpack className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-xs sm:text-sm font-black text-white flex items-center gap-1.5">
                  <span>Tas Power-Up Shop</span>
                  <span className="px-1.5 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/45 text-[10px] font-extrabold text-cyan-200">
                    {totalStock} Stok
                  </span>
                </h3>
                <p className="text-[10px] text-gray-300 truncate">
                  Seluruh Power-Up Shop termasuk item ★ Langka siap dipakai
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              title="Tutup Tas"
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-gray-300 hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Filter Kategori di dalam Tas */}
          {ownedItems.length > 0 && (
            <div className="px-3 py-2 border-b border-white/10 flex items-center gap-1.5 overflow-x-auto shrink-0 cbt-nav-scroll">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border whitespace-nowrap transition-all cursor-pointer ${
                  filter === 'all'
                    ? 'bg-cyan-500 text-[#071324] border-cyan-300'
                    : 'bg-white/5 text-gray-300 border-white/10 hover:border-cyan-400/40'
                }`}
              >
                Semua ({totalStock})
              </button>

              {rareStockCount > 0 && (
                <button
                  type="button"
                  onClick={() => setFilter('rare')}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border whitespace-nowrap transition-all cursor-pointer ${
                    filter === 'rare'
                      ? 'bg-fuchsia-500 text-white border-fuchsia-300'
                      : 'bg-fuchsia-500/15 text-fuchsia-200 border-fuchsia-400/35 hover:border-fuchsia-400/65'
                  }`}
                >
                  ★ Langka ({rareStockCount})
                </button>
              )}

              {SHOP_CATEGORIES.map((cat) => {
                const countInCat = ownedItems
                  .filter((e) => e.item.category === cat.id)
                  .reduce((s, e) => s + e.qty, 0);
                if (countInCat === 0) return null;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setFilter(cat.id)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border whitespace-nowrap transition-all cursor-pointer ${
                      filter === cat.id
                        ? 'bg-purple-500 text-white border-purple-300'
                        : 'bg-white/5 text-gray-300 border-white/10 hover:border-purple-400/40'
                    }`}
                  >
                    {cat.shortLabel} ({countInCat})
                  </button>
                );
              })}
            </div>
          )}

          {/* Daftar Power-Up di dalam Tas */}
          <div className="p-3 overflow-y-auto flex-1 space-y-2 cbt-nav-scroll">
            {ownedItems.length === 0 ? (
              <div className="rounded-xl bg-[#09071c]/90 border border-dashed border-purple-400/30 p-6 text-center space-y-2">
                <Backpack className="w-8 h-8 text-purple-300/60 mx-auto" />
                <p className="text-xs font-bold text-gray-200">
                  Tas Power-Up Shop masih kosong
                </p>
                <p className="text-[11px] text-gray-400 leading-relaxed">
                  Beli Power-Up biasa maupun Power-Up ★ Langka di halaman{' '}
                  <strong className="text-cyan-300">Shop</strong> dengan koinmu,
                  lalu gunakan langsung di sini saat bermain Quiz Latihan!
                </p>
              </div>
            ) : visibleItems.length === 0 ? (
              <div className="rounded-xl bg-[#09071c]/90 border border-white/10 p-5 text-center text-xs text-gray-400">
                Tidak ada Power-Up pada kategori ini.
              </div>
            ) : (
              visibleItems.map(({ item, qty, isRare }) => {
                const style = CARD_ACCENT_STYLES[item.accent];
                const isBusy = usingShopItemId === item.id;
                const isBtnDisabled = disabled || Boolean(usingShopItemId);

                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isBtnDisabled}
                    onClick={() => void handleActivate(item)}
                    className={`w-full text-left p-2.5 rounded-xl bg-[#151238]/95 border transition-all flex items-center gap-3 group ${
                      isBtnDisabled
                        ? 'opacity-50 cursor-not-allowed border-white/10'
                        : `${style.border} hover:bg-[#1b1748] cursor-pointer active:scale-[0.99]`
                    }`}
                  >
                    <div
                      className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${style.iconHalo} ${style.iconColor}`}
                    >
                      {isBusy ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        renderPowerUpIcon(item.iconKey, 'w-5 h-5')
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-extrabold text-white group-hover:text-cyan-200 truncate">
                          {item.name}
                        </span>
                        {isRare && (
                          <span className="px-1.5 py-0.2 rounded-full bg-fuchsia-500/20 border border-fuchsia-400/50 text-[9px] font-black text-fuchsia-200 shrink-0">
                            ★ LANGKA
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-gray-300/85 line-clamp-2 mt-0.5 leading-snug">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="px-2 py-0.5 rounded-lg bg-amber-400/20 border border-amber-400/45 text-[10px] font-black text-amber-200 tabular-nums">
                        x{qty}
                      </span>
                      <span className="text-[9px] font-extrabold uppercase tracking-wider text-cyan-300 group-hover:text-cyan-200">
                        {isBusy ? '...' : 'Pakai'}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Tombol Icon Tas (Bag) di samping Inventory */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        title={`Tas Power-Up Shop (${totalStock} item tersedia — termasuk item langka)`}
        className={`relative h-[86px] w-[76px] rounded-2xl backdrop-blur-md border-2 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
          isOpen
            ? 'bg-purple-600/35 border-cyan-300 text-white shadow-[0_0_24px_rgba(34,211,238,0.45)]'
            : totalStock > 0
            ? 'bg-[#100d29]/95 border-purple-400/65 hover:border-cyan-300 text-purple-100 shadow-[0_0_20px_rgba(168,85,247,0.3)]'
            : 'bg-[#100d29]/95 border-indigo-400/35 hover:border-purple-400/60 text-gray-300'
        }`}
      >
        {/* Badge Jumlah Stok */}
        <span
          className={`absolute -top-2 -right-2 min-w-6 h-6 px-1.5 rounded-full border text-[10px] font-black flex items-center justify-center tabular-nums shadow-md ${
            totalStock > 0
              ? 'bg-linear-to-r from-amber-400 to-yellow-500 border-amber-200 text-[#0b1026]'
              : 'bg-[#1a1642] border-white/20 text-gray-400'
          }`}
        >
          {totalStock}
        </span>

        {/* Indikator Item Langka */}
        {rareStockCount > 0 && (
          <span
            title={`${rareStockCount} Power-Up Langka tersedia`}
            className="absolute -top-2 -left-1.5 w-5 h-5 rounded-full bg-fuchsia-500 border border-fuchsia-200 text-white flex items-center justify-center shadow-[0_0_10px_rgba(217,70,239,0.8)]"
          >
            <Sparkles className="w-3 h-3" />
          </span>
        )}

        <Backpack
          className={`w-6 h-6 ${
            totalStock > 0 ? 'text-purple-300' : 'text-gray-400'
          }`}
        />
        <span className="text-[10px] font-black uppercase tracking-wider text-purple-200 leading-none">
          Tas
        </span>
        <span className="text-[9px] font-semibold text-cyan-300/90 leading-none">
          Shop
        </span>
      </button>
    </div>
  );
}
