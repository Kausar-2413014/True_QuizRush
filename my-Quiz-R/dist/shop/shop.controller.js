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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShopController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const shop_dto_1 = require("./dto/shop.dto");
const shop_service_1 = require("./shop.service");
let ShopController = class ShopController {
    shopService;
    constructor(shopService) {
        this.shopService = shopService;
    }
    async getShopData(req) {
        return this.shopService.getShopData(req.user.username);
    }
    getItems() {
        return this.shopService.getItems();
    }
    async purchaseItem(req, dto) {
        return this.shopService.purchaseItem(req.user.username, dto.itemId, dto.quantity);
    }
    async useItem(req, dto) {
        return this.shopService.useItem(req.user.username, dto.itemId);
    }
    async claimDaily(req) {
        return this.shopService.claimDaily(req.user.username);
    }
};
exports.ShopController = ShopController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ShopController.prototype, "getShopData", null);
__decorate([
    (0, common_1.Get)('items'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ShopController.prototype, "getItems", null);
__decorate([
    (0, common_1.Post)('purchase'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, shop_dto_1.PurchaseItemDto]),
    __metadata("design:returntype", Promise)
], ShopController.prototype, "purchaseItem", null);
__decorate([
    (0, common_1.Post)('use'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, shop_dto_1.UseItemDto]),
    __metadata("design:returntype", Promise)
], ShopController.prototype, "useItem", null);
__decorate([
    (0, common_1.Post)('daily-claim'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ShopController.prototype, "claimDaily", null);
exports.ShopController = ShopController = __decorate([
    (0, common_1.Controller)('shop'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [shop_service_1.ShopService])
], ShopController);
