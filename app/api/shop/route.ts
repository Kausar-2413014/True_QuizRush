import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import fs from 'fs';
import path from 'path';
import { SHOP_CATALOG, ShopTransaction } from '@/app/Shop/catalog';

interface StoredUser {
  name: string;
  username: string;
  password?: string;
  schoolLevel?: string;
  role: string;
  coins?: number;
}

interface UserActivityStats {
  quizzesCreated: number;
  gamesJoined: number;
  dailyClaims: number;
  readMaterialIds: string[];
  joinedGameCodes: string[];
  activeDates: string[];
}

interface UserAchievementRecord {
  username: string;
  extraXp: number;
  claimedChallengeIds: string[];
  redeemedItems: string[];
  activity?: UserActivityStats;
  shopInventory?: Record<string, number>;
  shopTransactions?: ShopTransaction[];
  lastDailyClaimDate?: string;
}

function getPaths() {
  const dataDir = path.join(process.cwd(), 'data');
  const usersPath = path.join(dataDir, 'users.json');
  const achievementsPath = path.join(dataDir, 'achievements.json');

  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(achievementsPath)) {
    fs.writeFileSync(achievementsPath, '[]', 'utf8');
  }

  return { usersPath, achievementsPath };
}

function readJsonSafe<T>(filePath: string, fallback: T): T {
  if (!fs.existsSync(filePath)) return fallback;
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    return raw.trim() !== '' ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

async function getSessionUsername(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get('quizrush_session')?.value || null;
}

function createEmptyRecord(username: string): UserAchievementRecord {
  return {
    username,
    extraXp: 0,
    claimedChallengeIds: [],
    redeemedItems: [],
    activity: {
      quizzesCreated: 0,
      gamesJoined: 0,
      dailyClaims: 0,
      readMaterialIds: [],
      joinedGameCodes: [],
      activeDates: [],
    },
    shopInventory: {},
    shopTransactions: [],
  };
}

export async function GET() {
  try {
    const sessionUsername = await getSessionUsername();
    if (!sessionUsername) {
      return NextResponse.json(
        { error: 'Silakan login terlebih dahulu.' },
        { status: 401 }
      );
    }

    const { usersPath, achievementsPath } = getPaths();
    const users = readJsonSafe<StoredUser[]>(usersPath, []);
    const currentUser = users.find((u) => u.username === sessionUsername);

    if (!currentUser) {
      return NextResponse.json(
        { error: 'Akun tidak ditemukan.' },
        { status: 404 }
      );
    }

    const records = readJsonSafe<UserAchievementRecord[]>(achievementsPath, []);
    const record =
      records.find((r) => r.username === currentUser.username) ||
      createEmptyRecord(currentUser.username);

    const shopInventory = record.shopInventory || {};
    const transactions = Array.isArray(record.shopTransactions)
      ? record.shopTransactions
      : [];

    const today = new Date().toISOString().slice(0, 10);
    const dailyClaimedToday = record.lastDailyClaimDate === today;

    const totalStock = Object.values(shopInventory).reduce(
      (sum, count) => sum + Number(count || 0),
      0
    );

    return NextResponse.json(
      {
        profile: {
          name: currentUser.name,
          username: currentUser.username,
          role: currentUser.role,
          schoolLevel: currentUser.schoolLevel || 'SMP',
          coins: Number(currentUser.coins || 0),
        },
        catalog: SHOP_CATALOG,
        shopInventory,
        transactions,
        totalStock,
        dailyClaimedToday,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('GET /api/shop error:', error);
    return NextResponse.json(
      { error: 'Gagal memuat data toko.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const sessionUsername = await getSessionUsername();
    if (!sessionUsername) {
      return NextResponse.json(
        { error: 'Silakan login terlebih dahulu.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { action } = body as { action?: string };

    const { usersPath, achievementsPath } = getPaths();
    const users = readJsonSafe<StoredUser[]>(usersPath, []);
    const userIndex = users.findIndex((u) => u.username === sessionUsername);

    if (userIndex === -1) {
      return NextResponse.json(
        { error: 'Akun tidak ditemukan.' },
        { status: 404 }
      );
    }

    const records = readJsonSafe<UserAchievementRecord[]>(achievementsPath, []);
    let recIndex = records.findIndex((r) => r.username === sessionUsername);
    if (recIndex === -1) {
      records.push(createEmptyRecord(sessionUsername));
      recIndex = records.length - 1;
    }

    const record = records[recIndex];
    if (!record.activity) {
      record.activity = createEmptyRecord(sessionUsername).activity;
    }
    if (!Array.isArray(record.redeemedItems)) record.redeemedItems = [];
    if (!record.shopInventory) record.shopInventory = {};
    if (!Array.isArray(record.shopTransactions)) record.shopTransactions = [];

    // 1. Beli Power-Up di Shop
    if (action === 'buy') {
      const { itemId } = body as { itemId?: string };
      const item = SHOP_CATALOG.find((i) => i.id === itemId);

      if (!item) {
        return NextResponse.json(
          { error: 'Power-Up tidak ditemukan di toko.' },
          { status: 404 }
        );
      }

      const currentCoins = Number(users[userIndex].coins || 0);
      if (currentCoins < item.cost) {
        return NextResponse.json(
          {
            error: `Saldo Koin tidak cukup (butuh ${item.cost} Koin, saldo kamu ${currentCoins} Koin).`,
          },
          { status: 400 }
        );
      }

      const newCoins = currentCoins - item.cost;
      users[userIndex].coins = newCoins;

      record.shopInventory[item.id] = (record.shopInventory[item.id] || 0) + 1;
      if (!record.redeemedItems.includes(item.id)) {
        record.redeemedItems.push(item.id);
      }

      const newTx: ShopTransaction = {
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        itemId: item.id,
        itemName: item.name,
        category: item.category,
        cost: item.cost,
        purchasedAt: new Date().toISOString(),
      };
      record.shopTransactions.unshift(newTx);

      const today = new Date().toISOString().slice(0, 10);
      if (!record.activity!.activeDates.includes(today)) {
        record.activity!.activeDates.push(today);
      }

      fs.writeFileSync(usersPath, JSON.stringify(users, null, 2), 'utf8');
      fs.writeFileSync(
        achievementsPath,
        JSON.stringify(records, null, 2),
        'utf8'
      );

      return NextResponse.json(
        {
          message: `Berhasil membeli "${item.name}"! (+1 Stok)`,
          newCoins,
          shopInventory: record.shopInventory,
          transaction: newTx,
        },
        { status: 200 }
      );
    }

    // 2. Klaim Bonus Koin Harian (+500 Koin, 1x per hari)
    if (action === 'claim_daily') {
      const today = new Date().toISOString().slice(0, 10);
      if (record.lastDailyClaimDate === today) {
        return NextResponse.json(
          { error: 'Bonus koin harian hari ini sudah diklaim.' },
          { status: 400 }
        );
      }

      const reward = 500;
      const newCoins = Number(users[userIndex].coins || 0) + reward;
      users[userIndex].coins = newCoins;

      record.lastDailyClaimDate = today;
      record.activity!.dailyClaims = (record.activity!.dailyClaims || 0) + 1;
      if (!record.activity!.activeDates.includes(today)) {
        record.activity!.activeDates.push(today);
      }

      fs.writeFileSync(usersPath, JSON.stringify(users, null, 2), 'utf8');
      fs.writeFileSync(
        achievementsPath,
        JSON.stringify(records, null, 2),
        'utf8'
      );

      return NextResponse.json(
        {
          message: `Klaim harian berhasil! +${reward} Koin ditambahkan.`,
          newCoins,
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      { error: 'Aksi tidak dikenal.' },
      { status: 400 }
    );
  } catch (error) {
    console.error('POST /api/shop error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan pada server.' },
      { status: 500 }
    );
  }
}
