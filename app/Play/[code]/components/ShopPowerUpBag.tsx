'use client';

import React, { useMemo, useState } from 'react';
import { Loader2, Sparkles, X } from 'lucide-react';
import {
  SHOP_CATALOG,
  SHOP_CATEGORIES,
  ShopCategory,
  ShopItem,
  isRareShopItem,
} from '@/app/Shop/catalog';
import AnimatedModal from '@/app/components/AnimatedModal';
import AppIcon from '@/app/components/AppIcon';
import PowerUpSvgIcon, {
  getPowerUpVisualTheme,
} from '@/app/components/PowerUpSvgIcon';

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
    [ownedItems],
  );

  const rareStockCount = useMemo(
    () =>
      ownedItems
        .filter((entry) => entry.isRare)
        .reduce((sum, entry) => sum + entry.qty, 0),
    [ownedItems],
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
    <>
      {/* Tombol Tactile Dock Tas Power-Up Shop */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        title={`Tas Power-Up Shop (${totalStock} item tersedia — termasuk item langka)`}
        className={`relative h-[86px] w-[78px] rounded-2xl border-[1.5px] border-b-4 active:translate-y-[2px] flex flex-col items-center justify-center gap-1 transition-all duration-150 cursor-pointer shadow-md dark:shadow-none ${
          isOpen
            ? 'bg-violet-50 dark:bg-violet-500/25 border-violet-500 border-b-violet-700 text-violet-text'
            : totalStock > 0
              ? 'bg-surface border-violet-300 dark:border-violet-500/45 border-b-violet-400/80 dark:border-b-slate-950 hover:border-violet-500 text-violet-text'
              : 'bg-surface border-slate-300 dark:border-border-subtle border-b-slate-300/90 dark:border-b-slate-950 hover:border-violet-400 text-text-secondary'
        }`}
      >
        {/* Badge Jumlah Stok */}
        <span
          className={`absolute -top-2 -right-2 min-w-6 h-6 px-1.5 rounded-full border text-[10px] font-mono font-bold flex items-center justify-center tabular-nums shadow-xs ${
            totalStock > 0
              ? 'bg-reward border-reward-lip text-[#0F131F]'
              : 'bg-elevated border-slate-300 dark:border-border-subtle text-text-muted'
          }`}
        >
          {totalStock}
        </span>

        {/* Indikator Item Langka */}
        {rareStockCount > 0 && (
          <span
            title={`${rareStockCount} Power-Up Langka tersedia`}
            className="absolute -top-2 -left-1.5 w-5 h-5 rounded-full bg-violet border border-white/60 text-white flex items-center justify-center shadow-xs"
          >
            <Sparkles className="w-3 h-3" />
          </span>
        )}

        <AppIcon
          name="solar:bag-4-bold-duotone"
          size={24}
          className={
            totalStock > 0 ? 'text-violet-text' : 'text-text-muted'
          }
        />
        <span className="text-[10px] font-bold uppercase tracking-wider text-text-primary leading-none">
          Tas
        </span>
        <span className="text-[9px] font-bold text-violet-text leading-none">
          Shop
        </span>
      </button>

      {/* Modal Isi Tas Power-Up Shop menggunakan AnimatedModal */}
      <AnimatedModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        size="lg"
        accent="violet"
        panelClassName="max-h-[82vh] flex flex-col"
        ariaLabelledBy="shop-powerup-bag-title"
      >
        {/* Header Tas */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-border-subtle bg-inset flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-violet-soft border border-violet/35 text-violet-text flex items-center justify-center shrink-0">
              <AppIcon name="solar:bag-4-bold-duotone" size={22} />
            </div>
            <div className="min-w-0">
              <h3
                id="shop-powerup-bag-title"
                className="font-heading text-sm sm:text-base font-bold text-text-primary flex items-center gap-2"
              >
                <span className="truncate">Tas Power-Up Shop</span>
                <span className="px-2 py-0.5 rounded-lg bg-violet-soft border border-violet/30 text-[11px] font-mono font-bold text-violet-text tabular-nums shrink-0">
                  {totalStock} Stok
                </span>
              </h3>
              <p className="text-xs text-text-secondary truncate">
                Seluruh Power-Up Shop termasuk item ★ Langka siap dipakai
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Tutup Tas Power-Up"
            className="p-2 rounded-xl bg-surface hover:bg-elevated border border-slate-300 dark:border-border-subtle text-text-secondary hover:text-text-primary transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter Kategori */}
        {ownedItems.length > 0 && (
          <div className="px-5 py-2.5 border-b border-slate-200 dark:border-border-subtle flex items-center gap-1.5 overflow-x-auto shrink-0">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border whitespace-nowrap transition-all cursor-pointer tabular-nums ${
                filter === 'all'
                  ? 'bg-accent text-white border-accent-lip'
                  : 'bg-inset text-text-secondary border-slate-300 dark:border-border-subtle hover:text-text-primary'
              }`}
            >
              Semua ({totalStock})
            </button>

            {rareStockCount > 0 && (
              <button
                type="button"
                onClick={() => setFilter('rare')}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border whitespace-nowrap transition-all cursor-pointer tabular-nums ${
                  filter === 'rare'
                    ? 'bg-violet text-white border-violet-lip'
                    : 'bg-violet-soft text-violet-text border-violet/35 hover:bg-violet/20'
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
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border whitespace-nowrap transition-all cursor-pointer tabular-nums ${
                    filter === cat.id
                      ? 'bg-slate-800 dark:bg-elevated text-white dark:text-text-primary border-slate-900 dark:border-border-strong'
                      : 'bg-inset text-text-secondary border-slate-300 dark:border-border-subtle hover:text-text-primary'
                  }`}
                >
                  {cat.shortLabel} ({countInCat})
                </button>
              );
            })}
          </div>
        )}

        {/* Daftar Power-Up */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-2.5">
          {ownedItems.length === 0 ? (
            <div className="rounded-2xl bg-inset border-2 border-dashed border-slate-300 dark:border-border-subtle p-7 text-center space-y-2.5">
              <div className="w-12 h-12 rounded-2xl bg-violet-soft border border-violet/30 text-violet-text flex items-center justify-center mx-auto">
                <AppIcon name="solar:bag-4-bold-duotone" size={26} />
              </div>
              <p className="font-heading text-sm font-bold text-text-primary">
                Tas Power-Up Shop masih kosong
              </p>
              <p className="text-xs text-text-secondary leading-relaxed max-w-sm mx-auto">
                Beli Power-Up biasa maupun Power-Up ★ Langka di halaman{' '}
                <strong className="text-accent-text">Shop</strong> dengan
                koinmu, lalu gunakan langsung di sini saat bermain Quiz Latihan!
              </p>
            </div>
          ) : visibleItems.length === 0 ? (
            <div className="rounded-xl bg-inset border border-slate-300 dark:border-border-subtle p-6 text-center text-xs text-text-secondary font-medium">
              Tidak ada Power-Up pada kategori ini.
            </div>
          ) : (
            visibleItems.map(({ item, qty, isRare }) => {
              const visualTheme = getPowerUpVisualTheme(item.id, item.name);
              const isBusy = usingShopItemId === item.id;
              const isBtnDisabled = disabled || Boolean(usingShopItemId);

              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={isBtnDisabled}
                  onClick={() => void handleActivate(item)}
                  className={`w-full text-left p-3 rounded-xl bg-inset border-[1.5px] border-b-[3px] transition-all flex items-center gap-3 group ${
                    isBtnDisabled
                      ? 'opacity-50 cursor-not-allowed border-slate-300 dark:border-border-subtle'
                      : 'border-slate-300 dark:border-border-subtle border-b-slate-300/90 dark:border-b-slate-950 hover:border-violet-500 hover:bg-elevated cursor-pointer active:translate-y-[1px]'
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-xl border-[1.5px] flex items-center justify-center shrink-0 bg-surface ${visualTheme.glowRingClass}`}
                  >
                    {isBusy ? (
                      <Loader2 className="w-5 h-5 animate-spin text-violet-text" />
                    ) : (
                      <PowerUpSvgIcon
                        id={item.id}
                        name={item.name}
                        size={36}
                      />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs sm:text-sm font-bold text-text-primary group-hover:text-violet-text truncate transition-colors">
                        {item.name}
                      </span>
                      {isRare && (
                        <span className="px-1.5 py-0.5 rounded-md bg-violet-soft border border-violet/35 text-[9px] font-bold text-violet-text shrink-0">
                          ★ LANGKA
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-text-secondary line-clamp-2 mt-0.5 leading-snug">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="px-2 py-0.5 rounded-lg bg-amber-100 dark:bg-reward-soft border border-amber-300 dark:border-reward/35 text-[11px] font-mono font-bold text-reward-text tabular-nums">
                      x{qty}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-accent text-white text-[10px] font-bold uppercase tracking-wider group-hover:bg-accent-hover transition-colors">
                      {isBusy ? '...' : 'Pakai'}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </AnimatedModal>
    </>
  );
}
