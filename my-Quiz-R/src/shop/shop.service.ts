import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AchievementsService } from '../achievements/achievements.service';
import { PrismaService } from '../prisma/prisma.service';
import { toStringArray } from '../prisma/json-array';
import { SHOP_CATALOG } from './shop-catalog';

@Injectable()
export class ShopService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly achievementsService: AchievementsService,
  ) {}

  getItems() {
    return SHOP_CATALOG;
  }

  async getShopData(username: string) {
    const user = await this.prisma.user.findUnique({
      where: { username },
      select: {
        name: true,
        username: true,
        role: true,
        schoolLevel: true,
        avatarUrl: true,
        coins: true,
      },
    });

    if (!user) {
      throw new NotFoundException('Akun tidak ditemukan.');
    }

    const achievement = await this.prisma.achievement.upsert({
      where: { username },
      update: {},
      create: { username },
      include: {
        shopTransactions: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    const shopInventory =
      (achievement.shopInventory as Record<string, number> | null) || {};
    const today = new Date().toISOString().slice(0, 10);
    const dailyClaimedToday = achievement.lastDailyClaimDate === today;

    const totalStock = Object.values(shopInventory).reduce(
      (sum, count) => sum + Number(count || 0),
      0,
    );

    const catalogById = new Map(SHOP_CATALOG.map((item) => [item.id, item]));
    const transactions = (achievement.shopTransactions || []).map((tx) => ({
      id: tx.id,
      itemId: tx.itemId,
      itemName: tx.itemName,
      category: catalogById.get(tx.itemId)?.category || 'answer_assists',
      cost: tx.totalCost,
      transactionType: tx.transactionType,
      purchasedAt: tx.createdAt.toISOString(),
    }));

    return {
      profile: {
        name: user.name,
        username: user.username,
        role: user.role,
        schoolLevel: user.schoolLevel,
        avatarUrl: user.avatarUrl ?? null,
        coins: user.coins,
      },
      catalog: SHOP_CATALOG,
      shopInventory,
      transactions,
      totalStock,
      dailyClaimedToday,
    };
  }

  async purchaseItem(username: string, itemId: string, quantity = 1) {
    const item = SHOP_CATALOG.find((i) => i.id === itemId);
    if (!item) {
      throw new NotFoundException('Power-Up tidak ditemukan di toko.');
    }

    const safeQty = Math.max(1, Number(quantity) || 1);
    const totalCost = item.cost * safeQty;
    const today = new Date().toISOString().slice(0, 10);

    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { username },
        select: { coins: true },
      });

      if (!user) {
        throw new NotFoundException('Akun tidak ditemukan.');
      }

      if (user.coins < totalCost) {
        throw new BadRequestException(
          `Saldo Koin tidak cukup (butuh ${totalCost} Koin, saldo kamu ${user.coins} Koin).`,
        );
      }

      const updatedUser = await tx.user.update({
        where: { username },
        data: { coins: { decrement: totalCost } },
        select: { coins: true },
      });

      const achievement = await tx.achievement.upsert({
        where: { username },
        update: {},
        create: { username },
      });

      const currentInventory =
        (achievement.shopInventory as Record<string, number> | null) || {};
      const updatedInventory: Record<string, number> = {
        ...currentInventory,
        [item.id]: (Number(currentInventory[item.id]) || 0) + safeQty,
      };

      const existingRedeemed = toStringArray(achievement.redeemedItems);
      const redeemedItems = existingRedeemed.includes(item.id)
        ? existingRedeemed
        : [...existingRedeemed, item.id];

      const existingActiveDates = toStringArray(achievement.activeDates);
      const activeDates = existingActiveDates.includes(today)
        ? existingActiveDates
        : [...existingActiveDates, today];

      await tx.achievement.update({
        where: { username },
        data: {
          shopInventory: updatedInventory,
          redeemedItems,
          activeDates,
        },
      });

      const createdTx = await tx.shopTransaction.create({
        data: {
          username,
          itemId: item.id,
          itemName: item.name,
          quantity: safeQty,
          totalCost,
          transactionType: 'purchase',
        },
      });

      return {
        message: `Berhasil membeli "${item.name}"! (+${safeQty} Stok)`,
        newCoins: updatedUser.coins,
        shopInventory: updatedInventory,
        transaction: {
          id: createdTx.id,
          itemId: createdTx.itemId,
          itemName: createdTx.itemName,
          category: item.category,
          cost: createdTx.totalCost,
          purchasedAt: createdTx.createdAt.toISOString(),
        },
      };
    });
  }

  async useItem(username: string, itemId: string) {
    const item = SHOP_CATALOG.find((i) => i.id === itemId);
    if (!item) {
      throw new NotFoundException('Power-Up tidak ditemukan di toko.');
    }

    return this.prisma.$transaction(async (tx) => {
      const achievement = await tx.achievement.upsert({
        where: { username },
        update: {},
        create: { username },
      });

      const currentInventory =
        (achievement.shopInventory as Record<string, number> | null) || {};
      const currentQty = Number(currentInventory[item.id]) || 0;

      if (currentQty <= 0) {
        throw new BadRequestException(`Stok "${item.name}" kamu habis.`);
      }

      const updatedInventory: Record<string, number> = {
        ...currentInventory,
        [item.id]: currentQty - 1,
      };
      if (updatedInventory[item.id] <= 0) {
        delete updatedInventory[item.id];
      }

      await tx.achievement.update({
        where: { username },
        data: { shopInventory: updatedInventory },
      });

      await tx.shopTransaction.create({
        data: {
          username,
          itemId: item.id,
          itemName: item.name,
          quantity: 1,
          totalCost: 0,
          transactionType: 'use',
        },
      });

      return {
        message: `Power-Up "${item.name}" berhasil digunakan!`,
        shopInventory: updatedInventory,
      };
    });
  }

  async claimDaily(username: string) {
    return this.achievementsService.claimDailyReward(username);
  }
}
