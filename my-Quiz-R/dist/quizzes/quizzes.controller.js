"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.QuizzesController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const fs = __importStar(require("fs"));
const multer_1 = require("multer");
const path = __importStar(require("path"));
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const moderation_service_1 = require("../moderation/moderation.service");
const quiz_dto_1 = require("./dto/quiz.dto");
const quizzes_service_1 = require("./quizzes.service");
const ALLOWED_QUESTION_IMAGE_MIME = /^image\/(png|jpe?g|webp|gif)$/i;
const ALLOWED_QUESTION_IMAGE_EXT = /\.(png|jpe?g|webp|gif)$/i;
const questionImageUploadOptions = {
    storage: (0, multer_1.diskStorage)({
        destination: (_req, _file, cb) => {
            const dir = path.join(process.cwd(), 'uploads', 'quiz-questions');
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }
            cb(null, dir);
        },
        filename: (_req, file, cb) => {
            const ext = path.extname(file.originalname || '.png').toLowerCase() || '.png';
            const safeExt = ALLOWED_QUESTION_IMAGE_EXT.test(ext) ? ext : '.png';
            const safeName = `qimg-${Date.now()}-${Math.random()
                .toString(36)
                .slice(2, 8)}${safeExt}`;
            cb(null, safeName);
        },
    }),
    limits: {
        fileSize: 5 * 1024 * 1024, // 5 MB per gambar soal
    },
    fileFilter: (_req, file, cb) => {
        if (!ALLOWED_QUESTION_IMAGE_MIME.test(file.mimetype || '') &&
            !ALLOWED_QUESTION_IMAGE_EXT.test(file.originalname || '')) {
            cb(new common_1.BadRequestException('Hanya file gambar (PNG, JPG, JPEG, WEBP, GIF) yang diizinkan untuk gambar soal.'), false);
            return;
        }
        cb(null, true);
    },
};
let QuizzesController = class QuizzesController {
    quizzesService;
    moderationService;
    constructor(quizzesService, moderationService) {
        this.quizzesService = quizzesService;
        this.moderationService = moderationService;
    }
    async findAll(code, author, schoolLevel, mode, search) {
        if (code?.trim()) {
            return this.quizzesService.findByCode(code);
        }
        return this.quizzesService.findAll({
            author,
            schoolLevel,
            mode,
            search,
        });
    }
    async findByCode(code) {
        return this.quizzesService.findByCode(code);
    }
    async exportQuiz(id) {
        return this.quizzesService.exportQuiz(id);
    }
    async findById(id) {
        return this.quizzesService.findById(id);
    }
    async uploadQuestionImage(req, file) {
        if (!file) {
            throw new common_1.BadRequestException('File gambar soal wajib dipilih.');
        }
        await this.moderationService.assertCleanOrPenalize({
            username: req.user.username,
            files: [file],
        });
        return {
            imageUrl: `/uploads/quiz-questions/${file.filename}`,
            fileName: file.originalname,
            size: file.size,
        };
    }
    async create(createQuizDto, req) {
        return this.quizzesService.create(createQuizDto, req.user);
    }
    async importQuestions(id, dto, req) {
        return this.quizzesService.importQuestions(id, dto, req.user);
    }
    async update(id, updateQuizDto, req) {
        return this.quizzesService.update(id, updateQuizDto, req.user);
    }
    async delete(id, req) {
        return this.quizzesService.delete(id, req.user);
    }
};
exports.QuizzesController = QuizzesController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('code')),
    __param(1, (0, common_1.Query)('author')),
    __param(2, (0, common_1.Query)('schoolLevel')),
    __param(3, (0, common_1.Query)('mode')),
    __param(4, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], QuizzesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('code/:code'),
    __param(0, (0, common_1.Param)('code')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], QuizzesController.prototype, "findByCode", null);
__decorate([
    (0, common_1.Get)(':id/export'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], QuizzesController.prototype, "exportQuiz", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], QuizzesController.prototype, "findById", null);
__decorate([
    (0, common_1.Post)('question-image/upload'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', questionImageUploadOptions)),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], QuizzesController.prototype, "uploadQuestionImage", null);
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [quiz_dto_1.CreateQuizDto, Object]),
    __metadata("design:returntype", Promise)
], QuizzesController.prototype, "create", null);
__decorate([
    (0, common_1.Post)(':id/import'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, quiz_dto_1.ImportQuestionsDto, Object]),
    __metadata("design:returntype", Promise)
], QuizzesController.prototype, "importQuestions", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, quiz_dto_1.UpdateQuizDto, Object]),
    __metadata("design:returntype", Promise)
], QuizzesController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], QuizzesController.prototype, "delete", null);
exports.QuizzesController = QuizzesController = __decorate([
    (0, common_1.Controller)('quizzes'),
    __metadata("design:paramtypes", [quizzes_service_1.QuizzesService,
        moderation_service_1.ModerationService])
], QuizzesController);
