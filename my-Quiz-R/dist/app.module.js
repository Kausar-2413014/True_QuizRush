"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const app_controller_1 = require("./app.controller");
const achievements_module_1 = require("./achievements/achievements.module");
const admin_module_1 = require("./admin/admin.module");
const auth_module_1 = require("./auth/auth.module");
const classes_module_1 = require("./classes/classes.module");
const daily_challenge_module_1 = require("./daily-challenge/daily-challenge.module");
const moderation_module_1 = require("./moderation/moderation.module");
const prisma_module_1 = require("./prisma/prisma.module");
const progress_module_1 = require("./progress/progress.module");
const quizzes_module_1 = require("./quizzes/quizzes.module");
const shop_module_1 = require("./shop/shop.module");
const users_controller_1 = require("./users.controller");
const users_service_1 = require("./users.service");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            prisma_module_1.PrismaModule,
            moderation_module_1.ModerationModule,
            auth_module_1.AuthModule,
            admin_module_1.AdminModule,
            quizzes_module_1.QuizzesModule,
            classes_module_1.ClassesModule,
            achievements_module_1.AchievementsModule,
            shop_module_1.ShopModule,
            progress_module_1.ProgressModule,
            daily_challenge_module_1.DailyChallengeModule,
        ],
        controllers: [app_controller_1.AppController, users_controller_1.UsersController],
        providers: [users_service_1.UsersService],
    })
], AppModule);
