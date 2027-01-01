'use client';

import React, { useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import AppIcon from '@/app/components/AppIcon';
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
        <div className="fixed sm:absolute bottom-24 sm:bottom-[calc(100%+10px)] right-3 sm:right-0 z-50 w-[calc(100vw-24px)] sm:w-[410px] max-h-[68vh] flex flex-col rounded-2xl bg-[#F2F6FB] border border-[#C4D2E1] text-[#0A1B2E] shadow-2xl shadow-black/40 animate-popIn overflow-hidden">
          {/* Header Tas */}
          <div className="px-4 py-3 border-b border-[#C4D2E1] bg-[#E1E8F0] flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-[#112A46] border border-[#112A46] flex items-center justify-center text-[#F2F6FB] shrink-0">
                <AppIcon name="fluent-emoji-flat:backpack" className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-heading text-xs sm:text-sm font-bold text-[#0A1B2E] flex items-center gap-1.5">
                  <span>Tas Power-Up Shop</span>
                  <span className="font-mono-num px-1.5 py-0.5 rounded-full bg-[#112A46]/10 border border-[#C4D2E1] text-[10px] font-bold text-[#112A46]">
                    {totalStock} Stok
                  </span>
                </h3>
                <p className="text-[10px] text-[#34506D] truncate">
                  Seluruh Power-Up Shop termasuk item Langka siap dipakai
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              title="Tutup Tas"
              className="p-1.5 rounded-lg bg-[#F2F6FB] hover:bg-[#C4D2E1]/50 text-[#34506D] hover:text-[#0A1B2E] transition-colors cursor-pointer shrink-0"
            >
              <AppIcon name="solar:close-circle-bold-duotone" className="w-4 h-4" />
            </button>
          </div>

          {/* Filter Kategori di dalam Tas */}
          {ownedItems.length > 0 && (
            <div className="px-3 py-2 border-b border-[#C4D2E1] bg-[#F2F6FB] flex items-center gap-1.5 overflow-x-auto shrink-0 cbt-nav-scroll">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border whitespace-nowrap transition-all cursor-pointer ${
                  filter === 'all'
                    ? 'bg-[#112A46] text-[#F2F6FB] border-[#112A46]'
                    : 'bg-[#E1E8F0] text-[#34506D] border-[#C4D2E1] hover:border-[#557392]'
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
                      ? 'bg-[#557392] text-[#F2F6FB] border-[#34506D]'
                      : 'bg-amber-50 text-amber-800 border-amber-300 hover:border-amber-400'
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
                        ? 'bg-[#112A46] text-[#F2F6FB] border-[#112A46]'
                        : 'bg-[#E1E8F0] text-[#34506D] border-[#C4D2E1] hover:border-[#557392]'
                    }`}
                  >
                    {cat.shortLabel} ({countInCat})
                  </button>
                );
              })}
            </div>
          )}

          {/* Daftar Power-Up di dalam Tas */}
          <div className="p-3 overflow-y-auto flex-1 space-y-2 bg-[#F2F6FB] cbt-nav-scroll">
            {ownedItems.length === 0 ? (
              <div className="rounded-xl bg-[#E1E8F0] border border-dashed border-[#7A8CA6] p-6 text-center space-y-2">
                <AppIcon name="fluent-emoji-flat:backpack" className="w-8 h-8 mx-auto" />
                <p className="text-xs font-bold text-[#0A1B2E]">
                  Tas Power-Up Shop masih kosong
                </p>
                <p className="text-[11px] text-[#34506D] leading-relaxed">
                  Beli Power-Up biasa maupun Power-Up ★ Langka di halaman{' '}
                  <strong className="text-[#112A46]">Shop</strong> dengan koinmu,
                  lalu gunakan langsung di sini saat bermain Quiz Latihan!
                </p>
              </div>
            ) : visibleItems.length === 0 ? (
              <div className="rounded-xl bg-[#E1E8F0] border border-[#C4D2E1] p-5 text-center text-xs text-[#34506D]">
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
                    className={`w-full text-left p-2.5 rounded-xl bg-white border transition-all flex items-center gap-3 group ${
                      isBtnDisabled
                        ? 'opacity-50 cursor-not-allowed border-[#C4D2E1]'
                        : `${style.border} hover:bg-[#E1E8F0]/75 cursor-pointer active:scale-[0.99]`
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
                        <span className="text-xs font-extrabold text-[#0A1B2E] group-hover:text-[#112A46] truncate">
                          {item.name}
                        </span>
                        {isRare && (
                          <span className="px-1.5 py-0.2 rounded-full bg-amber-50 border border-amber-300 text-[9px] font-black text-amber-800 shrink-0">
                            ★ LANGKA
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-[#34506D] line-clamp-2 mt-0.5 leading-snug">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="px-2 py-0.5 rounded-lg bg-amber-50 border border-amber-300 text-[10px] font-black text-amber-800 tabular-nums">
                        x{qty}
                      </span>
                      <span className="text-[9px] font-extrabold uppercase tracking-wider text-[#112A46] group-hover:text-[#557392]">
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
            ? 'bg-[#F2F6FB] border-[#112A46] text-[#0A1B2E] shadow-lg'
            : totalStock > 0
            ? 'bg-[#1B3B5A] border-[#7A8CA6] hover:border-[#F2F6FB] text-[#F2F6FB]'
            : 'bg-[#1B3B5A]/80 border-[#557392]/60 hover:border-[#A1B2C4] text-[#C4D2E1]'
        }`}
      >
        {/* Badge Jumlah Stok */}
        <span
          className={`absolute -top-2 -right-2 min-w-6 h-6 px-1.5 rounded-full border text-[10px] font-black flex items-center justify-center tabular-nums shadow-md ${
            totalStock > 0
              ? 'bg-amber-400 border-amber-200 text-[#0A1B2E]'
              : 'bg-[#0A1B2E] border-[#557392] text-[#A1B2C4]'
          }`}
        >
          {totalStock}
        </span>

        {/* Indikator Item Langka */}
        {rareStockCount > 0 && (
          <span
            title={`${rareStockCount} Power-Up Langka tersedia`}
            className="absolute -top-2 -left-1.5 w-5 h-5 rounded-full bg-[#557392] border border-[#F2F6FB] text-[#F2F6FB] flex items-center justify-center shadow-sm"
          >
            <AppIcon name="fluent-emoji-flat:sparkles" className="w-3 h-3" />
          </span>
        )}

        <AppIcon name="fluent-emoji-flat:backpack" className="w-7 h-7" />
        <span
          className={`text-[10px] font-black uppercase tracking-wider leading-none ${
            isOpen ? 'text-[#0A1B2E]' : 'text-[#F2F6FB]'
          }`}
        >
          Tas
        </span>
        <span
          className={`text-[9px] font-semibold leading-none ${
            isOpen ? 'text-[#557392]' : 'text-[#C4D2E1]'
          }`}
        >
          Shop
        </span>
      </button>
    </div>
  );
}
