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
exports.ClassesController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const fs = __importStar(require("fs"));
const multer_1 = require("multer");
const path = __importStar(require("path"));
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const classes_service_1 = require("./classes.service");
const class_dto_1 = require("./dto/class.dto");
const BLOCKED_UPLOAD_EXTENSIONS = /\.(exe|bat|cmd|com|msi|dll|ps1|sh|vbs|vbe|scr|pif|html|htm|php|jsp|asp|aspx)$/i;
const classUploadStorage = (0, multer_1.diskStorage)({
    destination: (_req, _file, cb) => {
        const dir = path.join(process.cwd(), 'uploads', 'class');
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        cb(null, dir);
    },
    filename: (_req, file, cb) => {
        const baseName = path.basename(file.originalname || 'file');
        const safeName = `${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 6)}-${baseName.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
        cb(null, safeName);
    },
});
const classUploadOptions = {
    storage: classUploadStorage,
    limits: {
        fileSize: 15 * 1024 * 1024, // 15 MB per file
        files: 10,
    },
    fileFilter: (_req, file, cb) => {
        if (BLOCKED_UPLOAD_EXTENSIONS.test(file.originalname || '')) {
            cb(new common_1.BadRequestException(`Tipe file "${path.basename(file.originalname)}" tidak diizinkan demi keamanan.`), false);
            return;
        }
        cb(null, true);
    },
};
let ClassesController = class ClassesController {
    classesService;
    constructor(classesService) {
        this.classesService = classesService;
    }
    async findAll(req) {
        return this.classesService.findAllForUser(req.user.username);
    }
    async createClass(dto, req) {
        return this.classesService.createClass(dto, req.user);
    }
    async joinClass(dto, req) {
        return this.classesService.joinClass(dto.code, req.user);
    }
    async getClassDetail(id, req) {
        return this.classesService.getClassDetail(id, req.user);
    }
    async createContent(id, body, files, req) {
        return this.classesService.createContent(id, body, files || [], req.user);
    }
    async updateContent(id, contentId, dto, req) {
        return this.classesService.updateContent(id, contentId, dto, req.user);
    }
    async deleteContent(id, contentId, req) {
        return this.classesService.deleteContent(id, contentId, req.user);
    }
    async submitAssignment(id, contentId, body, files, req) {
        return this.classesService.submitAssignment(id, contentId, body, files || [], req.user);
    }
    async unsubmitAssignment(id, contentId, req) {
        return this.classesService.unsubmitAssignment(id, contentId, req.user);
    }
    async submitQuizUlangan(id, contentId, dto, req) {
        return this.classesService.submitQuizUlangan(id, contentId, dto, req.user);
    }
    async gradeSubmission(id, contentId, dto, req) {
        return this.classesService.gradeSubmission(id, contentId, dto, req.user);
    }
    async addPrivateComment(id, contentId, dto, req) {
        return this.classesService.addPrivateComment(id, contentId, dto, req.user);
    }
    async addClassComment(id, contentId, dto, req) {
        return this.classesService.addClassComment(id, contentId, dto, req.user);
    }
};
exports.ClassesController = ClassesController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ClassesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [class_dto_1.CreateClassDto, Object]),
    __metadata("design:returntype", Promise)
], ClassesController.prototype, "createClass", null);
__decorate([
    (0, common_1.Post)('join'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [class_dto_1.JoinClassDto, Object]),
    __metadata("design:returntype", Promise)
], ClassesController.prototype, "joinClass", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ClassesController.prototype, "getClassDetail", null);
__decorate([
    (0, common_1.Post)(':id/contents'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FilesInterceptor)('files', 10, classUploadOptions)),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.UploadedFiles)()),
    __param(3, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Array, Object]),
    __metadata("design:returntype", Promise)
], ClassesController.prototype, "createContent", null);
__decorate([
    (0, common_1.Patch)(':id/contents/:contentId'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('contentId')),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, class_dto_1.UpdateClassContentDto, Object]),
    __metadata("design:returntype", Promise)
], ClassesController.prototype, "updateContent", null);
__decorate([
    (0, common_1.Delete)(':id/contents/:contentId'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('contentId')),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], ClassesController.prototype, "deleteContent", null);
__decorate([
    (0, common_1.Post)(':id/contents/:contentId/submit'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FilesInterceptor)('files', 10, classUploadOptions)),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('contentId')),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, common_1.UploadedFiles)()),
    __param(4, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object, Array, Object]),
    __metadata("design:returntype", Promise)
], ClassesController.prototype, "submitAssignment", null);
__decorate([
    (0, common_1.Post)(':id/contents/:contentId/unsubmit'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('contentId')),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], ClassesController.prototype, "unsubmitAssignment", null);
__decorate([
    (0, common_1.Post)(':id/contents/:contentId/submit-quiz'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('contentId')),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, class_dto_1.SubmitQuizUlanganDto, Object]),
    __metadata("design:returntype", Promise)
], ClassesController.prototype, "submitQuizUlangan", null);
__decorate([
    (0, common_1.Patch)(':id/contents/:contentId/grade'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('contentId')),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, class_dto_1.GradeSubmissionDto, Object]),
    __metadata("design:returntype", Promise)
], ClassesController.prototype, "gradeSubmission", null);
__decorate([
    (0, common_1.Post)(':id/contents/:contentId/private-comment'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('contentId')),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, class_dto_1.PrivateCommentDto, Object]),
    __metadata("design:returntype", Promise)
], ClassesController.prototype, "addPrivateComment", null);
__decorate([
    (0, common_1.Post)(':id/contents/:contentId/comments'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('contentId')),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, class_dto_1.AddClassCommentDto, Object]),
    __metadata("design:returntype", Promise)
], ClassesController.prototype, "addClassComment", null);
exports.ClassesController = ClassesController = __decorate([
    (0, common_1.Controller)('classes'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [classes_service_1.ClassesService])
], ClassesController);
