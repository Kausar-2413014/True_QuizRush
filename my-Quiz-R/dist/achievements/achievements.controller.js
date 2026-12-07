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
exports.AchievementsController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const achievements_service_1 = require("./achievements.service");
const achievement_dto_1 = require("./dto/achievement.dto");
let AchievementsController = class AchievementsController {
    achievementsService;
    constructor(achievementsService) {
        this.achievementsService = achievementsService;
    }
    async getAchievements(username, req) {
        if (req.user.username !== username) {
            throw new common_1.ForbiddenException('Anda hanya dapat mengakses pencapaian akun sendiri.');
        }
        return this.achievementsService.getAchievements(req.user.username);
    }
    async claimDailyReward(username, req) {
        if (req.user.username !== username) {
            throw new common_1.ForbiddenException('Anda hanya dapat mengklaim hadiah untuk akun sendiri.');
        }
        return this.achievementsService.claimDailyReward(req.user.username);
    }
    async trackEvent(req, body) {
        return this.achievementsService.trackEvent(req.user.username, body.event, body.refId);
    }
    async claimChallenge(req, body) {
        return this.achievementsService.claimChallenge(req.user.username, body.challengeId);
    }
    async redeemItem(req, body) {
        return this.achievementsService.redeemItem(req.user.username, body.itemId);
    }
};
exports.AchievementsController = AchievementsController;
__decorate([
    (0, common_1.Get)(':username'),
    __param(0, (0, common_1.Param)('username')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AchievementsController.prototype, "getAchievements", null);
__decorate([
    (0, common_1.Post)(':username/daily-claim'),
    __param(0, (0, common_1.Param)('username')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AchievementsController.prototype, "claimDailyReward", null);
__decorate([
    (0, common_1.Post)('track'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, achievement_dto_1.TrackEventDto]),
    __metadata("design:returntype", Promise)
], AchievementsController.prototype, "trackEvent", null);
__decorate([
    (0, common_1.Post)('claim-challenge'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, achievement_dto_1.ClaimChallengeDto]),
    __metadata("design:returntype", Promise)
], AchievementsController.prototype, "claimChallenge", null);
__decorate([
    (0, common_1.Post)('redeem'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, achievement_dto_1.RedeemItemDto]),
    __metadata("design:returntype", Promise)
], AchievementsController.prototype, "redeemItem", null);
exports.AchievementsController = AchievementsController = __decorate([
    (0, common_1.Controller)('achievements'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [achievements_service_1.AchievementsService])
], AchievementsController);
