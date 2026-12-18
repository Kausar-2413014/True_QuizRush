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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcrypt"));
const crypto = __importStar(require("crypto"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const prisma_service_1 = require("../prisma/prisma.service");
const moderation_service_1 = require("../moderation/moderation.service");
let AuthService = class AuthService {
    prisma;
    jwtService;
    constructor(prisma, jwtService) {
        this.prisma = prisma;
        this.jwtService = jwtService;
    }
    async login(identifier, password) {
        const cleanIdentifier = identifier.trim();
        const user = await this.prisma.user.findFirst({
            where: {
                OR: [
                    { username: { equals: cleanIdentifier, mode: 'insensitive' } },
                    { email: { equals: cleanIdentifier, mode: 'insensitive' } },
                ],
            },
        });
        const isBcryptHash = /^\$2[aby]\$\d{2}\$/.test(user?.password || '');
        const passwordValid = user
            ? isBcryptHash
                ? await bcrypt.compare(password, user.password)
                : password === user.password
            : false;
        if (!user || !passwordValid) {
            throw new common_1.UnauthorizedException('Username atau Password salah!');
        }
        if (user.isBanned) {
            if (user.bannedUntil && new Date() >= user.bannedUntil) {
                await this.prisma.user.update({
                    where: { username: user.username },
                    data: {
                        isBanned: false,
                        banReason: null,
                        bannedAt: null,
                        bannedUntil: null,
                    },
                });
            }
            else {
                const durationNote = user.bannedUntil
                    ? ` hingga ${(0, moderation_service_1.formatBanUntilIndonesian)(user.bannedUntil)}`
                    : ' secara permanen';
                throw new common_1.ForbiddenException(user.banReason
                    ? `Akun Anda diblokir${durationNote}: ${user.banReason}`
                    : `Akun Anda sedang diblokir${durationNote}.`);
            }
        }
        if (!isBcryptHash) {
            const hashedPassword = await bcrypt.hash(password, 10);
            await this.prisma.user.update({
                where: { username: user.username },
                data: { password: hashedPassword },
            });
        }
        const payload = {
            username: user.username,
            role: user.role,
            name: user.name,
        };
        return {
            access_token: this.jwtService.sign(payload),
            user: {
                name: user.name,
                username: user.username,
                role: user.role,
                schoolLevel: user.schoolLevel,
                avatarUrl: user.avatarUrl ?? null,
            },
        };
    }
    async signup(signUpDto) {
        if (signUpDto.role === client_1.Role.Admin) {
            throw new common_1.ForbiddenException('Akun Admin Developer tidak dapat dibuat melalui registrasi publik.');
        }
        const cleanUsername = signUpDto.username.trim();
        const cleanEmail = signUpDto.email?.trim() || null;
        const existingUser = await this.prisma.user.findFirst({
            where: { username: { equals: cleanUsername, mode: 'insensitive' } },
        });
        if (existingUser) {
            throw new common_1.BadRequestException('Username sudah digunakan!');
        }
        if (cleanEmail) {
            const existingEmail = await this.prisma.user.findFirst({
                where: { email: { equals: cleanEmail, mode: 'insensitive' } },
            });
            if (existingEmail) {
                throw new common_1.BadRequestException('Email sudah digunakan!');
            }
        }
        const hashedPassword = await bcrypt.hash(signUpDto.password, 10);
        const user = await this.prisma.user.create({
            data: {
                username: cleanUsername,
                password: hashedPassword,
                name: signUpDto.name.trim(),
                email: cleanEmail,
                role: signUpDto.role,
                schoolLevel: signUpDto.schoolLevel,
                coins: 0,
            },
        });
        await this.prisma.achievement.create({
            data: {
                username: user.username,
                extraXp: 0,
                claimedChallengeIds: [],
                redeemedItems: [],
            },
        });
        return {
            message: 'Sign Up Berhasil!',
            user: {
                name: user.name,
                username: user.username,
                role: user.role,
            },
        };
    }
    removeUploadedAvatarIfExists(avatarUrl) {
        if (!avatarUrl || !avatarUrl.startsWith('/uploads/avatars/'))
            return;
        const safeName = path.basename(avatarUrl);
        const fullPath = path.join(process.cwd(), 'uploads', 'avatars', safeName);
        try {
            if (fs.existsSync(fullPath) && fs.lstatSync(fullPath).isFile()) {
                fs.unlinkSync(fullPath);
            }
        }
        catch {
            // Abaikan jika berkas sudah tidak ada atau terkunci
        }
    }
    normalizeAvatarUrl(avatarUrl) {
        if (!avatarUrl)
            return null;
        const trimmed = avatarUrl.trim();
        if (!trimmed)
            return null;
        if (trimmed.startsWith('/avatars/') ||
            trimmed.startsWith('/uploads/avatars/')) {
            return trimmed;
        }
        throw new common_1.BadRequestException('Format URL avatar tidak valid.');
    }
    async getCurrentUser(username) {
        return this.prisma.user.findUnique({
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
    }
    async getDeveloperProfiles() {
        const developers = await this.prisma.user.findMany({
            where: { role: client_1.Role.Admin },
            select: {
                username: true,
                name: true,
                role: true,
                avatarUrl: true,
            },
            orderBy: { createdAt: 'asc' },
        });
        return { developers };
    }
    async updateAvatar(username, avatarUrl) {
        const existing = await this.prisma.user.findUnique({
            where: { username },
            select: { username: true, avatarUrl: true },
        });
        if (!existing) {
            throw new common_1.NotFoundException('Akun tidak ditemukan');
        }
        const normalized = this.normalizeAvatarUrl(avatarUrl);
        if (existing.avatarUrl &&
            existing.avatarUrl !== normalized &&
            existing.avatarUrl.startsWith('/uploads/avatars/')) {
            this.removeUploadedAvatarIfExists(existing.avatarUrl);
        }
        const updatedUser = await this.prisma.user.update({
            where: { username },
            data: { avatarUrl: normalized },
            select: {
                name: true,
                username: true,
                role: true,
                schoolLevel: true,
                avatarUrl: true,
                coins: true,
            },
        });
        return {
            message: normalized
                ? 'Foto profil berhasil diperbarui!'
                : 'Foto profil dikembalikan ke ikon default.',
            avatarUrl: updatedUser.avatarUrl,
            user: updatedUser,
        };
    }
    async updateProfile(username, dto) {
        const existing = await this.prisma.user.findUnique({
            where: { username },
            select: { username: true, avatarUrl: true },
        });
        if (!existing) {
            throw new common_1.NotFoundException('Akun tidak ditemukan');
        }
        const hasAvatarChange = dto.avatarUrl !== undefined;
        const normalizedAvatar = hasAvatarChange
            ? this.normalizeAvatarUrl(dto.avatarUrl)
            : undefined;
        if (hasAvatarChange &&
            existing.avatarUrl &&
            existing.avatarUrl !== normalizedAvatar &&
            existing.avatarUrl.startsWith('/uploads/avatars/')) {
            this.removeUploadedAvatarIfExists(existing.avatarUrl);
        }
        const updatedUser = await this.prisma.user.update({
            where: { username },
            data: {
                name: dto.name.trim(),
                schoolLevel: dto.schoolLevel,
                ...(hasAvatarChange ? { avatarUrl: normalizedAvatar } : {}),
            },
            select: {
                name: true,
                username: true,
                role: true,
                schoolLevel: true,
                avatarUrl: true,
                coins: true,
            },
        });
        await this.prisma.$transaction([
            this.prisma.class.updateMany({
                where: { teacherUsername: username },
                data: { teacherName: updatedUser.name },
            }),
            this.prisma.quiz.updateMany({
                where: { authorUsername: username },
                data: { authorName: updatedUser.name },
            }),
            this.prisma.classSubmission.updateMany({
                where: { studentUsername: username },
                data: { studentName: updatedUser.name },
            }),
        ]);
        const access_token = this.jwtService.sign({
            username: updatedUser.username,
            role: updatedUser.role,
            name: updatedUser.name,
        });
        return {
            message: 'Identitas akun berhasil diperbarui!',
            access_token,
            user: updatedUser,
        };
    }
    async forgotPassword(identifier) {
        const cleanIdentifier = identifier.trim();
        const foundUser = await this.prisma.user.findFirst({
            where: {
                OR: [
                    { username: { equals: cleanIdentifier, mode: 'insensitive' } },
                    { email: { equals: cleanIdentifier, mode: 'insensitive' } },
                ],
            },
        });
        if (!foundUser) {
            return {
                message: 'Jika akun ditemukan, link reset password telah dikirim',
            };
        }
        const resetToken = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date(Date.now() + 30 * 60 * 1000);
        await this.prisma.passwordResetToken.deleteMany({
            where: { username: foundUser.username },
        });
        await this.prisma.passwordResetToken.create({
            data: {
                username: foundUser.username,
                token: resetToken,
                expiresAt,
            },
        });
        const appUrl = process.env.APP_URL || 'http://localhost:3000';
        const resetUrl = `${appUrl}/Login/ResetPassword?token=${resetToken}`;
        console.log('\n=================================');
        console.log('PASSWORD RESET REQUEST');
        console.log('=================================');
        console.log(`User: ${foundUser.name} (${foundUser.username})`);
        console.log(`Reset Link: ${resetUrl}`);
        console.log(`Expires: ${expiresAt.toLocaleString()}`);
        console.log('=================================\n');
        return {
            message: 'Link reset password telah dikirim. Cek terminal/console untuk link reset.',
            resetUrl: process.env.NODE_ENV !== 'production' ? resetUrl : undefined,
        };
    }
    async resetPassword(token, newPassword) {
        const tokenRecord = await this.prisma.passwordResetToken.findUnique({
            where: { token },
        });
        if (!tokenRecord) {
            throw new common_1.BadRequestException('Token tidak valid');
        }
        if (Date.now() > tokenRecord.expiresAt.getTime()) {
            await this.prisma.passwordResetToken.delete({
                where: { token },
            });
            throw new common_1.BadRequestException('Token sudah expired. Silakan request reset password lagi');
        }
        const user = await this.prisma.user.findUnique({
            where: { username: tokenRecord.username },
        });
        if (!user) {
            throw new common_1.NotFoundException('User tidak ditemukan');
        }
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await this.prisma.$transaction([
            this.prisma.user.update({
                where: { username: user.username },
                data: { password: hashedPassword },
            }),
            this.prisma.passwordResetToken.delete({
                where: { token },
            }),
        ]);
        return {
            message: 'Password berhasil diubah! Silakan login dengan password baru',
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService])
], AuthService);
