"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShopService = void 0;
const common_1 = require("@nestjs/common");
const achievements_service_1 = require("../achievements/achievements.service");
const prisma_service_1 = require("../prisma/prisma.service");
const shop_catalog_1 = require("./shop-catalog");
let ShopService = class ShopService {
    prisma;
    achievementsService;
    constructor(prisma, achievementsService) {
        this.prisma = prisma;
        this.achievementsService = achievementsService;
    }
    getItems() {
        return shop_catalog_1.SHOP_CATALOG;
    }
    async getShopData(username) {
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
            throw new common_1.NotFoundException('Akun tidak ditemukan.');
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
        const shopInventory = achievement.shopInventory || {};
        const today = new Date().toISOString().slice(0, 10);
        const dailyClaimedToday = achievement.lastDailyClaimDate === today;
        const totalStock = Object.values(shopInventory).reduce((sum, count) => sum + Number(count || 0), 0);
        const catalogById = new Map(shop_catalog_1.SHOP_CATALOG.map((item) => [item.id, item]));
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
            catalog: shop_catalog_1.SHOP_CATALOG,
            shopInventory,
            transactions,
            totalStock,
            dailyClaimedToday,
        };
    }
    async purchaseItem(username, itemId, quantity = 1) {
        const item = shop_catalog_1.SHOP_CATALOG.find((i) => i.id === itemId);
        if (!item) {
            throw new common_1.NotFoundException('Power-Up tidak ditemukan di toko.');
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
                throw new common_1.NotFoundException('Akun tidak ditemukan.');
            }
            if (user.coins < totalCost) {
                throw new common_1.BadRequestException(`Saldo Koin tidak cukup (butuh ${totalCost} Koin, saldo kamu ${user.coins} Koin).`);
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
            const currentInventory = achievement.shopInventory || {};
            const updatedInventory = {
                ...currentInventory,
                [item.id]: (Number(currentInventory[item.id]) || 0) + safeQty,
            };
            const redeemedItems = achievement.redeemedItems.includes(item.id)
                ? achievement.redeemedItems
                : [...achievement.redeemedItems, item.id];
            const activeDates = achievement.activeDates.includes(today)
                ? achievement.activeDates
                : [...achievement.activeDates, today];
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
    async useItem(username, itemId) {
        const item = shop_catalog_1.SHOP_CATALOG.find((i) => i.id === itemId);
        if (!item) {
            throw new common_1.NotFoundException('Power-Up tidak ditemukan di toko.');
        }
        return this.prisma.$transaction(async (tx) => {
            const achievement = await tx.achievement.upsert({
                where: { username },
                update: {},
                create: { username },
            });
            const currentInventory = achievement.shopInventory || {};
            const currentQty = Number(currentInventory[item.id]) || 0;
            if (currentQty <= 0) {
                throw new common_1.BadRequestException(`Stok "${item.name}" kamu habis.`);
            }
            const updatedInventory = {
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
    async claimDaily(username) {
        return this.achievementsService.claimDailyReward(username);
    }
};
exports.ShopService = ShopService;
exports.ShopService = ShopService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        achievements_service_1.AchievementsService])
], ShopService);
