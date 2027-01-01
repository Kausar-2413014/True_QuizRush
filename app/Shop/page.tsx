'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Loader2, XCircle } from 'lucide-react';
import AppIcon from '@/app/components/AppIcon';
import Background from '@/app/Login/components/Background';
import DashboardNavbar from '@/app/Dashboard/components/DashboardNavbar';
import CreateQuizModal from '@/app/Dashboard/components/CreateQuizModal';
import { UserData } from '@/app/Dashboard/components/UserProfileCard';
import DeveloperBadge from '@/app/components/DeveloperBadge';
import UserAvatar from '@/app/components/UserAvatar';
import {
  SHOP_CATEGORIES,
  ShopCategory,
  ShopItem,
  ShopTransaction,
  isRareShopItem,
} from './catalog';
import { CARD_ACCENT_STYLES, renderPowerUpIcon } from './components/ShopIcons';
import { apiClient } from '@/app/lib/api-client';

interface ShopApiResponse {
  profile: UserData & { coins: number };
  catalog: ShopItem[];
  shopInventory: Record<string, number>;
  transactions: ShopTransaction[];
  totalStock: number;
  dailyClaimedToday: boolean;
}

type CategoryFilter = 'all' | 'owned' | 'rare' | ShopCategory;

export default function ShopPage() {
  const router = useRouter();

  const [data, setData] = useState<ShopApiResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isQuizModalOpen, setIsQuizModalOpen] = useState<boolean>(false);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>('all');
  const [busyItemId, setBusyItemId] = useState<string | null>(null);
  const [claimingDaily, setClaimingDaily] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const refreshShop = useCallback(async () => {
    try {
      const json: ShopApiResponse = await apiClient.getShopData();
      setData(json);
    } catch (error) {
      console.error('Gagal memuat ulang toko:', error);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const initShop = async () => {
      try {
        const json: ShopApiResponse = await apiClient.getShopData();
        if (active) setData(json);
      } catch (error) {
        console.error('Error loading shop:', error);
        router.push('/Login');
      } finally {
        if (active) setLoading(false);
      }
    };
    void initShop();
    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 4000);
    return () => clearTimeout(timer);
  }, [feedback]);

  const handleBuyItem = async (item: ShopItem) => {
    if (busyItemId) return;
    setBusyItemId(item.id);
    setFeedback(null);

    try {
      const resJson = await apiClient.purchaseItem(item.id);
      setFeedback({ type: 'success', text: resJson.message });
      await refreshShop();
    } catch (error: unknown) {
      setFeedback({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal membeli Power-Up.',
      });
    } finally {
      setBusyItemId(null);
    }
  };

  const handleClaimDaily = async () => {
    if (claimingDaily || data?.dailyClaimedToday) return;
    setClaimingDaily(true);
    setFeedback(null);

    try {
      const resJson = await apiClient.claimDailyCoins();
      setFeedback({ type: 'success', text: resJson.message });
      await refreshShop();
    } catch (error: unknown) {
      setFeedback({
        type: 'error',
        text:
          error instanceof Error ? error.message : 'Bonus harian sudah diklaim.',
      });
    } finally {
      setClaimingDaily(false);
    }
  };

  const filteredSections = useMemo(() => {
    if (!data) return [];
    const q = searchQuery.trim().toLowerCase();

    return SHOP_CATEGORIES.filter(
      (cat) =>
        activeFilter === 'all' ||
        activeFilter === 'owned' ||
        activeFilter === 'rare' ||
        activeFilter === cat.id
    )
      .map((cat) => {
        const items = data.catalog.filter((item) => {
          if (item.category !== cat.id) return false;
          if (activeFilter === 'owned') {
            const count = data.shopInventory[item.id] || 0;
            if (count <= 0) return false;
          }
          if (activeFilter === 'rare') {
            if (!item.isRare && !isRareShopItem(item.id)) return false;
          }
          if (!q) return true;
          return (
            item.name.toLowerCase().includes(q) ||
            item.description.toLowerCase().includes(q)
          );
        });
        return { ...cat, items };
      })
      .filter((sec) => sec.items.length > 0);
  }, [data, searchQuery, activeFilter]);

  if (loading || !data) {
    return (
      <div className="relative min-h-screen w-full bg-[#112A46] text-[#F2F6FB] flex flex-col items-center justify-center">
        <Background />
        <div className="relative z-10 flex flex-col items-center gap-3">
          <Loader2 className="w-10 h-10 text-[#C4D2E1] animate-spin" />
          <p className="text-sm text-[#E1E8F0] font-medium tracking-wide">
            Memuat Power-Up Shop...
          </p>
        </div>
      </div>
    );
  }

  const { profile, shopInventory, totalStock, dailyClaimedToday } = data;

  return (
    <div className="relative min-h-screen w-full bg-[#112A46] text-[#F2F6FB] overflow-x-hidden select-none">
      <Background />

      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Navbar sama persis dengan halaman Dashboard */}
        <DashboardNavbar
          role={profile.role}
          onOpenCreateQuiz={() => setIsQuizModalOpen(true)}
        />

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 py-8">
          {/* Top Breadcrumb + Saldo Koin & Inventaris */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <Link
              href="/Dashboard"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#1B3B5A] hover:bg-[#34506D] border border-[#557392] text-xs font-bold text-[#F2F6FB] transition-all"
            >
              <AppIcon name="solar:arrow-left-bold-duotone" className="w-4 h-4" />
              <span>Kembali ke Beranda</span>
            </Link>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/Account"
                title="Pengaturan Akun & Foto Profil"
                className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-xl bg-[#1B3B5A] hover:bg-[#34506D] border border-[#557392] transition-all"
              >
                <UserAvatar
                  avatarUrl={profile.avatarUrl}
                  name={profile.name}
                  size="xs"
                />
                <span className="text-xs font-extrabold text-[#F2F6FB] max-w-36 truncate">
                  {profile.name}
                </span>
                {profile.role === 'Admin' && <DeveloperBadge compact />}
              </Link>

              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1B3B5A] border border-[#557392] text-xs font-semibold text-[#E1E8F0] font-mono-num">
                <AppIcon name="fluent-emoji-flat:backpack" className="w-4 h-4" />
                <span>Stok Power-Up: {totalStock}</span>
              </div>

              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F2F6FB] border border-[#C4D2E1] text-xs font-bold text-[#0A1B2E] font-mono-num">
                <AppIcon name="fluent-color:coin-multiple-24" className="w-4 h-4" />
                <span>{profile.coins.toLocaleString('id-ID')} Koin</span>
              </div>
            </div>
          </div>

          {/* Hero Section */}
          <section className="text-center max-w-2xl mx-auto mb-8">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1B3B5A] border border-[#557392] text-[#E1E8F0] text-[11px] font-bold uppercase tracking-wider mb-4">
              <AppIcon name="fluent-emoji-flat:backpack" className="w-4 h-4" />
              <span>QuizRush Power-Up Store</span>
            </div>

            <h1 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight uppercase text-[#F2F6FB]">
              POWER-UP SHOP
            </h1>

            <p className="text-sm text-[#C4D2E1] mt-3 leading-relaxed">
              Belanjakan koinmu untuk mengoleksi bantuan menjawab, pengendali
              waktu, pengganda skor, pertahanan, hingga item langka eksklusif
              Shop — semuanya tersinkron otomatis ke <strong>Tas (Bag)</strong>{' '}
              saat bermain Quiz Latihan!
            </p>

            {/* Search Bar */}
            <div className="relative max-w-md mx-auto mt-6">
              <AppIcon name="solar:magnifer-bold-duotone" className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#557392]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari power-up (contoh: 50:50, Freeze, Shield)..."
                className="w-full pl-11 pr-4 py-3 bg-[#F2F6FB] border border-[#C4D2E1] rounded-xl text-sm text-[#0A1B2E] placeholder-[#7A8CA6] focus:outline-none focus:border-[#557392] transition-colors"
              />
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-5">
              <button
                type="button"
                onClick={() => setActiveFilter('all')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  activeFilter === 'all'
                    ? 'bg-[#F2F6FB] text-[#0A1B2E] border-[#F2F6FB]'
                    : 'bg-[#1B3B5A] text-[#E1E8F0] border-[#34506D] hover:bg-[#34506D]'
                }`}
              >
                Semua (24)
              </button>

              {SHOP_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveFilter(cat.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                    activeFilter === cat.id
                      ? 'bg-[#F2F6FB] text-[#0A1B2E] border-[#F2F6FB]'
                      : 'bg-[#1B3B5A] text-[#E1E8F0] border-[#34506D] hover:bg-[#34506D]'
                  }`}
                >
                  {cat.shortLabel}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setActiveFilter('rare')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  activeFilter === 'rare'
                    ? 'bg-[#F2F6FB] text-[#0A1B2E] border-[#F2F6FB]'
                    : 'bg-[#1B3B5A] text-[#E1E8F0] border-[#34506D] hover:bg-[#34506D]'
                }`}
              >
                Langka (Eksklusif Shop)
              </button>

              <button
                type="button"
                onClick={() => setActiveFilter('owned')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  activeFilter === 'owned'
                    ? 'bg-[#F2F6FB] text-[#0A1B2E] border-[#F2F6FB]'
                    : 'bg-[#1B3B5A] text-[#E1E8F0] border-[#34506D] hover:bg-[#34506D]'
                }`}
              >
                Milik Saya ({totalStock})
              </button>
            </div>
          </section>

          {/* Notifikasi Toast Hasil Transaksi */}
          {feedback && (
            <div
              className={`max-w-2xl mx-auto mb-6 flex items-center gap-2.5 px-4 py-3 rounded-xl border text-xs font-bold shadow-lg ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : 'bg-rose-50 border-rose-300 text-rose-800'
              }`}
            >
              {feedback.type === 'success' ? (
                <AppIcon name="fluent-color:checkmark-circle-24" className="w-4 h-4 shrink-0" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-700 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          {/* Grid Kategori & Kartu Power-Up (4 Elemen Ringkas per Kartu) */}
          {filteredSections.length === 0 ? (
            <div className="qr-card border-dashed rounded-2xl p-12 text-center max-w-2xl mx-auto my-8">
              <p className="text-sm text-[#34506D] font-semibold">
                {activeFilter === 'owned'
                  ? 'Kamu belum memiliki stok Power-Up. Beli item pertamamu dengan Koin!'
                  : 'Power-Up yang kamu cari tidak ditemukan.'}
              </p>
              {activeFilter === 'owned' && (
                <button
                  type="button"
                  onClick={() => setActiveFilter('all')}
                  className="mt-4 px-5 py-2 rounded-xl bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] text-xs font-extrabold cursor-pointer transition-all"
                >
                  Lihat Semua Power-Up
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-10">
              {filteredSections.map((section) => (
                <section key={section.id}>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <h2
                      className={`text-sm md:text-base font-extrabold uppercase tracking-wider ${
                        CARD_ACCENT_STYLES[section.accent].headingColor
                      }`}
                    >
                      {section.title}
                    </h2>
                    <span className="text-xs font-semibold text-[#C4D2E1]">
                      {section.items.length} Item
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {section.items.map((item) => {
                      const style = CARD_ACCENT_STYLES[item.accent];
                      const ownedCount = shopInventory[item.id] || 0;
                      const canAfford = profile.coins >= item.cost;
                      const isBusy = busyItemId === item.id;
                      const isRare = Boolean(item.isRare || isRareShopItem(item.id));

                      return (
                        <div
                          key={item.id}
                          className={`relative bg-[#F2F6FB] text-[#0A1B2E] border rounded-2xl p-5 flex flex-col items-center text-center justify-between gap-4 transition-colors duration-200 ${style.border}`}
                        >
                          {/* Badge Langka (tidak tersedia di Spinning Power-Ups) */}
                          {isRare && (
                            <span
                              title="Power-Up Langka — Eksklusif Shop (tidak ada di Spinning Power-Up)"
                              className="absolute top-3 left-3 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-300"
                            >
                              Langka
                            </span>
                          )}

                          {/* Indikator stok jika sudah punya */}
                          {ownedCount > 0 && (
                            <span className="font-mono-num absolute top-3 right-3 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E1E8F0] text-[#112A46] border border-[#C4D2E1]">
                              Dimiliki: {ownedCount}
                            </span>
                          )}

                          {/* 1. Ikon di Tengah */}
                          <div
                            className={`mt-2 w-16 h-16 rounded-2xl border flex items-center justify-center ${style.iconHalo} ${style.iconColor}`}
                          >
                            {renderPowerUpIcon(item.iconKey, 'w-8 h-8')}
                          </div>

                          {/* 2. Nama Power-Up & 3. Sub-teks Efek Singkat */}
                          <div className="space-y-1.5 flex-1 flex flex-col justify-center">
                            <h3 className="font-heading text-sm md:text-base font-bold text-[#0A1B2E] leading-snug">
                              {item.name}
                            </h3>
                            <p className="text-xs text-[#34506D] leading-relaxed">
                              {item.description}
                            </p>
                          </div>

                          {/* 4. Tombol Harga Koin di Bawah */}
                          <button
                            type="button"
                            disabled={!canAfford || isBusy}
                            onClick={() => handleBuyItem(item)}
                            className={`font-mono-num w-full py-2.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wide inline-flex items-center justify-center gap-1.5 transition-colors ${
                              canAfford
                                ? 'bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] cursor-pointer active:scale-95'
                                : 'bg-[#E1E8F0] text-[#7A8CA6] border border-[#C4D2E1] cursor-not-allowed'
                            }`}
                          >
                            {isBusy ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <AppIcon name="fluent-color:coin-multiple-24" className="w-4 h-4" />
                            )}
                            <span>
                              {isBusy ? 'Membeli...' : `${item.cost} Koin`}
                            </span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}

          {/* Banner Bawah */}
          <section className="mt-12 qr-card rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4 text-center md:text-left">
              <div className="w-12 h-12 rounded-xl bg-[#E1E8F0] border border-[#C4D2E1] flex items-center justify-center text-[#112A46] shrink-0 hidden sm:flex">
                <AppIcon name="fluent-emoji-flat:sparkles" className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-heading text-base font-bold text-[#0A1B2E]">
                  Butuh Tambahan Koin untuk Membeli Power-Up?
                </h3>
                <p className="text-xs text-[#34506D] mt-0.5">
                  Klaim bonus koin harian atau selesaikan misi di halaman
                  Achievement untuk mengumpulkan lebih banyak Koin QuizRush.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
              <button
                type="button"
                disabled={dailyClaimedToday || claimingDaily}
                onClick={handleClaimDaily}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                  dailyClaimedToday
                    ? 'bg-[#E1E8F0] text-[#7A8CA6] border border-[#C4D2E1] cursor-not-allowed'
                    : 'bg-[#112A46] hover:bg-[#1B3B5A] text-[#F2F6FB] cursor-pointer active:scale-95'
                }`}
              >
                <AppIcon name="fluent-color:coin-multiple-24" className="w-4 h-4" />
                <span>
                  {claimingDaily
                    ? 'Mengklaim...'
                    : dailyClaimedToday
                    ? 'Koin Harian Diklaim'
                    : 'Klaim +500 Koin'}
                </span>
              </button>

              <Link
                href="/Achievement"
                className="px-4 py-2.5 rounded-xl bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
              >
                <AppIcon name="fluent-color:trophy-24" className="w-4 h-4" />
                <span>Buka Achievement</span>
              </Link>
            </div>
          </section>
        </main>
      </div>

      {/* Modal Buat Quiz dari Navbar */}
      <CreateQuizModal
        isOpen={isQuizModalOpen}
        onClose={() => setIsQuizModalOpen(false)}
        user={profile}
      />
    </div>
  );
}
