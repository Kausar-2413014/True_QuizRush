'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Backpack,
  CheckCircle2,
  Coins,
  Loader2,
  Search,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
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
      <div className="relative min-h-screen w-full bg-[#0b1026] text-white flex flex-col items-center justify-center">
        <Background />
        <div className="relative z-10 flex flex-col items-center gap-3">
          <Loader2 className="w-10 h-10 text-cyan-400 animate-spin" />
          <p className="text-sm text-cyan-200 font-medium tracking-wide">
            Memuat Power-Up Shop...
          </p>
        </div>
      </div>
    );
  }

  const { profile, shopInventory, totalStock, dailyClaimedToday } = data;

  return (
    <div className="relative min-h-screen w-full bg-[#0b1026] text-white overflow-x-hidden select-none">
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
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#161B33]/85 hover:bg-[#1e2647] border border-cyan-500/30 text-xs font-bold text-cyan-200 transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Beranda</span>
            </Link>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/Account"
                title="Pengaturan Akun & Foto Profil"
                className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-xl bg-[#161B33]/90 hover:bg-[#1e2647] border border-cyan-500/35 transition-all"
              >
                <UserAvatar
                  avatarUrl={profile.avatarUrl}
                  name={profile.name}
                  size="xs"
                />
                <span className="text-xs font-extrabold text-white max-w-36 truncate">
                  {profile.name}
                </span>
                {profile.role === 'Admin' && <DeveloperBadge compact />}
              </Link>

              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#161B33]/90 border border-purple-500/40 text-xs font-bold text-purple-200">
                <Backpack className="w-4 h-4 text-purple-300" />
                <span>Stok Power-Up: {totalStock}</span>
              </div>

              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#ffb800]/15 border border-[#ffb800]/50 text-xs font-extrabold text-[#ffcf40] shadow-[0_0_15px_rgba(255,184,0,0.2)]">
                <Coins className="w-4 h-4 text-[#ffb800]" />
                <span>{profile.coins.toLocaleString('id-ID')} Koin</span>
              </div>
            </div>
          </div>

          {/* Hero Section (terinspirasi layout tengah gambar referensi + tema QuizRush) */}
          <section className="text-center max-w-2xl mx-auto mb-8">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-300 text-[11px] font-bold uppercase tracking-wider mb-4">
              <Image
                src="/icons/shopping-bag.png"
                alt="Shop"
                width={14}
                height={14}
                className="w-3.5 h-3.5 object-contain brightness-0 invert"
              />
              <span>QuizRush Power-Up Store</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-wider uppercase text-transparent bg-clip-text bg-linear-to-r from-cyan-300 via-white to-purple-300 drop-shadow-[0_0_20px_rgba(0,195,255,0.35)]">
              POWER-UP SHOP
            </h1>

            <p className="text-sm text-gray-300/90 mt-3 leading-relaxed">
              Belanjakan koinmu untuk mengoleksi bantuan menjawab, pengendali
              waktu, pengganda skor, pertahanan, hingga item langka eksklusif
              Shop — semuanya tersinkron otomatis ke <strong>Tas (Bag)</strong>{' '}
              saat bermain Quiz Latihan!
            </p>

            {/* Search Bar */}
            <div className="relative max-w-md mx-auto mt-6">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-300/70" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari power-up (contoh: 50:50, Freeze, Shield)..."
                className="w-full pl-11 pr-4 py-3 bg-[#161B33]/90 border border-cyan-500/35 rounded-xl text-sm text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_18px_rgba(34,211,238,0.25)] transition-all"
              />
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-5">
              <button
                type="button"
                onClick={() => setActiveFilter('all')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  activeFilter === 'all'
                    ? 'bg-cyan-500 text-[#0b1026] border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.4)]'
                    : 'bg-[#161B33]/80 text-gray-300 border-white/10 hover:border-cyan-400/50'
                }`}
              >
                Semua (24)
              </button>

              {SHOP_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveFilter(cat.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                    activeFilter === cat.id
                      ? 'bg-purple-500 text-white border-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.45)]'
                      : 'bg-[#161B33]/80 text-gray-300 border-white/10 hover:border-purple-400/50'
                  }`}
                >
                  {cat.shortLabel}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setActiveFilter('rare')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  activeFilter === 'rare'
                    ? 'bg-fuchsia-500 text-white border-fuchsia-300 shadow-[0_0_15px_rgba(217,70,239,0.45)]'
                    : 'bg-[#161B33]/80 text-fuchsia-200 border-fuchsia-400/35 hover:border-fuchsia-400/70'
                }`}
              >
                ★ Langka (Eksklusif Shop)
              </button>

              <button
                type="button"
                onClick={() => setActiveFilter('owned')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  activeFilter === 'owned'
                    ? 'bg-amber-400 text-[#0b1026] border-amber-300 shadow-[0_0_15px_rgba(251,191,36,0.4)]'
                    : 'bg-[#161B33]/80 text-amber-200 border-amber-400/30 hover:border-amber-400/60'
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
                  ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                  : 'bg-rose-500/15 border-rose-400/50 text-rose-200'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-300 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          {/* Grid Kategori & Kartu Power-Up (4 Elemen Ringkas per Kartu) */}
          {filteredSections.length === 0 ? (
            <div className="bg-[#161B33]/85 border border-dashed border-cyan-500/30 rounded-2xl p-12 text-center max-w-2xl mx-auto my-8">
              <p className="text-sm text-gray-300 font-semibold">
                {activeFilter === 'owned'
                  ? 'Kamu belum memiliki stok Power-Up. Beli item pertamamu dengan Koin!'
                  : 'Power-Up yang kamu cari tidak ditemukan.'}
              </p>
              {activeFilter === 'owned' && (
                <button
                  type="button"
                  onClick={() => setActiveFilter('all')}
                  className="mt-4 px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-[#0b1026] text-xs font-extrabold cursor-pointer transition-all"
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
                    <span className="text-xs font-semibold text-gray-400">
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
                          className={`relative bg-[#161B33]/85 backdrop-blur-md border rounded-2xl p-5 flex flex-col items-center text-center justify-between gap-4 transition-all duration-200 ${style.border}`}
                        >
                          {/* Badge Langka (tidak tersedia di Spinning Power-Ups) */}
                          {isRare && (
                            <span
                              title="Power-Up Langka — Eksklusif Shop (tidak ada di Spinning Power-Up)"
                              className="absolute top-3 left-3 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-fuchsia-500/20 text-fuchsia-200 border border-fuchsia-400/45"
                            >
                              ★ Langka
                            </span>
                          )}

                          {/* Indikator stok jika sudah punya */}
                          {ownedCount > 0 && (
                            <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-cyan-500/20 text-cyan-200 border border-cyan-400/40">
                              Dimiliki: {ownedCount}
                            </span>
                          )}

                          {/* 1. Ikon Neon di Tengah */}
                          <div
                            className={`mt-2 w-16 h-16 rounded-2xl border flex items-center justify-center ${style.iconHalo} ${style.iconColor} ${style.iconGlow}`}
                          >
                            {renderPowerUpIcon(item.iconKey, 'w-8 h-8')}
                          </div>

                          {/* 2. Nama Power-Up & 3. Sub-teks Efek Singkat */}
                          <div className="space-y-1.5 flex-1 flex flex-col justify-center">
                            <h3 className="text-sm md:text-base font-extrabold text-white leading-snug">
                              {item.name}
                            </h3>
                            <p className="text-xs text-gray-300/80 leading-relaxed">
                              {item.description}
                            </p>
                          </div>

                          {/* 4. Tombol Harga Koin Berwarna Emas di Bawah */}
                          <button
                            type="button"
                            disabled={!canAfford || isBusy}
                            onClick={() => handleBuyItem(item)}
                            className={`w-full py-2.5 px-4 rounded-xl text-xs font-extrabold uppercase tracking-wide inline-flex items-center justify-center gap-1.5 transition-all ${
                              canAfford
                                ? 'bg-linear-to-r from-[#ffb800] via-amber-400 to-yellow-500 hover:brightness-110 text-[#0b1026] shadow-[0_0_15px_rgba(255,184,0,0.35)] cursor-pointer active:scale-95'
                                : 'bg-amber-500/15 text-amber-300/50 border border-amber-400/20 cursor-not-allowed'
                            }`}
                          >
                            {isBusy ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Coins className="w-4 h-4" />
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

          {/* Banner Bawah (adaptasi banner promo bawah pada gambar referensi) */}
          <section className="mt-12 bg-[#161B33]/90 backdrop-blur-md border border-purple-500/40 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4 shadow-[0_0_25px_rgba(139,92,246,0.18)]">
            <div className="flex items-center gap-4 text-center md:text-left">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-amber-300 shrink-0 hidden sm:flex">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-white">
                  Butuh Tambahan Koin untuk Membeli Power-Up?
                </h3>
                <p className="text-xs text-gray-300/80 mt-0.5">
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
                className={`px-4 py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition-all ${
                  dailyClaimedToday
                    ? 'bg-gray-800/70 text-gray-400 border border-gray-700 cursor-not-allowed'
                    : 'bg-linear-to-r from-[#ffb800] to-amber-500 hover:brightness-110 text-[#0b1026] shadow-[0_0_14px_rgba(255,184,0,0.3)] cursor-pointer active:scale-95'
                }`}
              >
                <Coins className="w-4 h-4" />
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
                className="px-4 py-2.5 rounded-xl bg-linear-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-[0_0_15px_rgba(139,92,246,0.4)] transition-all"
              >
                <Trophy className="w-4 h-4" />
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
