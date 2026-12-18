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
exports.ClassesService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const prisma_service_1 = require("../prisma/prisma.service");
const moderation_service_1 = require("../moderation/moderation.service");
const file_safety_1 = require("./file-safety");
const MAX_FILES = 10;
const UPLOAD_DIR = path.join(process.cwd(), 'uploads', 'class');
let ClassesService = class ClassesService {
    prisma;
    moderationService;
    constructor(prisma, moderationService) {
        this.prisma = prisma;
        this.moderationService = moderationService;
    }
    ensureUploadDir() {
        if (!fs.existsSync(UPLOAD_DIR)) {
            fs.mkdirSync(UPLOAD_DIR, { recursive: true });
        }
    }
    async generateUniqueClassCode() {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        let code = '';
        let exists = true;
        while (exists) {
            code = Array.from({ length: 6 }, () => chars.charAt(Math.floor(Math.random() * chars.length))).join('');
            const found = await this.prisma.class.findUnique({
                where: { code },
                select: { id: true },
            });
            exists = Boolean(found);
        }
        return code;
    }
    normalizeAttachment(att) {
        const name = att.name || path.basename(att.url || '') || 'file';
        const safety = (0, file_safety_1.inspectFileSafety)(name || att.url || '');
        return {
            name,
            url: att.url || '',
            type: att.type || 'application/octet-stream',
            size: att.size,
            ...(safety.isRisky
                ? { isRisky: true, warningMessage: safety.warningMessage }
                : {}),
        };
    }
    serializeAttachment(att) {
        return JSON.stringify(this.normalizeAttachment(att));
    }
    deserializeAttachment(raw) {
        if (raw.startsWith('{')) {
            try {
                const parsed = JSON.parse(raw);
                return this.normalizeAttachment({
                    name: parsed.name || 'file',
                    url: parsed.url || '',
                    type: parsed.type || 'application/octet-stream',
                    size: parsed.size,
                });
            }
            catch {
                // Fallback to URL string
            }
        }
        return this.normalizeAttachment({
            name: path.basename(raw) || 'file',
            url: raw,
            type: 'application/octet-stream',
        });
    }
    mapFilesToAttachments(files) {
        return (files || []).map((file) => this.normalizeAttachment({
            name: file.originalname,
            url: `/uploads/class/${file.filename}`,
            type: file.mimetype || 'application/octet-stream',
            size: file.size,
        }));
    }
    collectFileWarnings(attachments) {
        return attachments
            .filter((att) => att.isRisky)
            .map((att) => `${att.name}: ${att.warningMessage ||
            'File ini termasuk tipe berpotensi berbahaya. Pastikan sumbernya tepercaya.'}`);
    }
    parseDueDate(dueDate, dueTime) {
        const cleanDate = dueDate?.trim();
        if (!cleanDate)
            return null;
        const cleanTime = dueTime?.trim() || '23:59';
        const parsed = new Date(`${cleanDate}T${cleanTime}:00`);
        return Number.isNaN(parsed.getTime()) ? null : parsed;
    }
    formatDueDateParts(dueDate) {
        if (!dueDate)
            return {};
        const year = dueDate.getFullYear();
        const month = String(dueDate.getMonth() + 1).padStart(2, '0');
        const day = String(dueDate.getDate()).padStart(2, '0');
        const hours = String(dueDate.getHours()).padStart(2, '0');
        const minutes = String(dueDate.getMinutes()).padStart(2, '0');
        return {
            dueDate: `${year}-${month}-${day}`,
            dueTime: `${hours}:${minutes}`,
        };
    }
    async assertClassMember(classId, username) {
        const cls = await this.prisma.class.findUnique({
            where: { id: classId },
            select: {
                id: true,
                teacherUsername: true,
                students: {
                    where: { studentUsername: username },
                    select: { id: true },
                },
            },
        });
        if (!cls) {
            throw new common_1.NotFoundException('Kelas tidak ditemukan');
        }
        const isTeacher = cls.teacherUsername === username;
        const isEnrolled = cls.students.length > 0;
        if (!isTeacher && !isEnrolled) {
            throw new common_1.ForbiddenException('Anda bukan anggota kelas ini.');
        }
        return { cls, isTeacher };
    }
    formatContent(content, viewer) {
        const { dueDate, dueTime } = this.formatDueDateParts(content.dueDate);
        const attachments = (content.teacherFiles || []).map((f) => this.deserializeAttachment(f));
        const visibleRawSubmissions = viewer && !viewer.isTeacher
            ? (content.submissions || []).filter((sub) => sub.studentUsername === viewer.username)
            : content.submissions || [];
        const hideUnpublishedExamGrade = Boolean(viewer && !viewer.isTeacher) &&
            content.type === 'Ulangan' &&
            Boolean(content.linkedQuizCode) &&
            !content.publishGradeImmediately;
        const submissions = visibleRawSubmissions.map((sub) => ({
            studentUsername: sub.studentUsername,
            studentName: sub.studentName,
            files: (sub.files || []).map((f) => this.deserializeAttachment(f)),
            note: sub.note ?? undefined,
            submittedAt: sub.submittedAt.toISOString(),
            isLate: Boolean(content.dueDate && sub.submittedAt > content.dueDate),
            status: sub.status,
            essayAnswers: sub.essayAnswers ?? undefined,
            grade: hideUnpublishedExamGrade ? undefined : (sub.grade ?? undefined),
            feedback: sub.gradeComment ?? undefined,
            privateComment: sub.privateComment ?? undefined,
            quizResult: sub.quizCode && !hideUnpublishedExamGrade
                ? {
                    quizCode: sub.quizCode,
                    quizTitle: sub.quizTitle || content.title,
                    correctCount: sub.correctCount ?? 0,
                    totalQuestions: sub.totalQuestions ?? 0,
                    score: sub.grade ?? 0,
                }
                : undefined,
        }));
        const classComments = Array.isArray(content.classComments)
            ? content.classComments
            : [];
        const privateComments = visibleRawSubmissions.flatMap((sub) => {
            if (Array.isArray(sub.privateComments) && sub.privateComments.length > 0) {
                return sub.privateComments;
            }
            if (sub.privateComment) {
                return [
                    {
                        id: `pc_${sub.id}`,
                        studentUsername: sub.studentUsername,
                        senderUsername: sub.studentUsername,
                        senderName: sub.studentName,
                        senderRole: 'Student',
                        message: sub.privateComment,
                        createdAt: sub.submittedAt.toISOString(),
                    },
                ];
            }
            return [];
        });
        return {
            id: content.id,
            classId: content.classId,
            type: content.type,
            title: content.title,
            description: content.description,
            authorUsername: content.class?.teacherUsername || '',
            authorName: content.class?.teacherName || 'Pengajar',
            createdAt: content.createdAt.toISOString(),
            dueDate,
            dueTime,
            allowLateSubmission: content.allowLateSubmission,
            linkUrl: content.linkUrl ?? undefined,
            attachments,
            submissions,
            classComments,
            privateComments,
            linkedQuizCode: content.linkedQuizCode ?? undefined,
            linkedQuizTitle: content.linkedQuiz?.title ?? undefined,
            isGradePublished: content.publishGradeImmediately,
        };
    }
    async getFormattedContentById(classId, contentId, viewer) {
        const content = await this.prisma.classContent.findFirst({
            where: { id: contentId, classId },
            include: {
                submissions: true,
                linkedQuiz: { select: { title: true } },
                class: { select: { teacherUsername: true, teacherName: true } },
            },
        });
        if (!content) {
            throw new common_1.NotFoundException('Konten tidak ditemukan');
        }
        return { raw: content, formatted: this.formatContent(content, viewer) };
    }
    async findAllForUser(username) {
        const classes = await this.prisma.class.findMany({
            where: {
                OR: [
                    { teacherUsername: username },
                    { students: { some: { studentUsername: username } } },
                ],
            },
            include: {
                teacher: { select: { avatarUrl: true } },
                students: { select: { studentUsername: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
        return {
            classes: classes.map((cls) => ({
                id: cls.id,
                name: cls.name,
                subject: cls.subject,
                schoolLevel: cls.schoolLevel,
                code: cls.code,
                teacherName: cls.teacherName,
                teacherUsername: cls.teacherUsername,
                teacherAvatarUrl: cls.teacher?.avatarUrl ?? null,
                bannerTheme: cls.bannerTheme,
                students: cls.students.map((s) => s.studentUsername),
                createdAt: cls.createdAt.toISOString(),
            })),
        };
    }
    async createClass(dto, user) {
        if (user.role !== 'Teacher') {
            throw new common_1.ForbiddenException('Hanya Teacher yang dapat membuat kelas baru.');
        }
        const dbUser = await this.prisma.user.findUnique({
            where: { username: user.username },
            select: { schoolLevel: true, name: true },
        });
        const code = await this.generateUniqueClassCode();
        const schoolLevel = dto.schoolLevel || dbUser?.schoolLevel || client_1.SchoolLevel.SMP;
        const bannerTheme = dto.bannerTheme || 'cyan';
        const created = await this.prisma.class.create({
            data: {
                code,
                name: dto.name.trim(),
                subject: dto.subject.trim(),
                schoolLevel,
                teacherUsername: user.username,
                teacherName: dbUser?.name || user.name,
                bannerTheme,
            },
            include: {
                students: { select: { studentUsername: true } },
            },
        });
        return {
            message: 'Kelas berhasil dibuat!',
            classItem: {
                id: created.id,
                name: created.name,
                subject: created.subject,
                schoolLevel: created.schoolLevel,
                code: created.code,
                teacherName: created.teacherName,
                teacherUsername: created.teacherUsername,
                bannerTheme: created.bannerTheme,
                students: [],
                createdAt: created.createdAt.toISOString(),
            },
        };
    }
    async joinClass(code, user) {
        const cleanCode = code.trim().toUpperCase();
        const targetClass = await this.prisma.class.findUnique({
            where: { code: cleanCode },
            include: {
                students: { select: { studentUsername: true } },
            },
        });
        if (!targetClass) {
            throw new common_1.NotFoundException('Kode kelas tidak ditemukan.');
        }
        if (targetClass.teacherUsername === user.username) {
            throw new common_1.BadRequestException('Anda adalah pengajar di kelas ini.');
        }
        const alreadyJoined = targetClass.students.some((s) => s.studentUsername === user.username);
        if (alreadyJoined) {
            throw new common_1.BadRequestException('Anda sudah tergabung di kelas ini.');
        }
        await this.prisma.classStudent.create({
            data: {
                classId: targetClass.id,
                studentUsername: user.username,
            },
        });
        return {
            message: `Berhasil bergabung ke kelas ${targetClass.name}!`,
            classItem: {
                id: targetClass.id,
                name: targetClass.name,
                subject: targetClass.subject,
                schoolLevel: targetClass.schoolLevel,
                code: targetClass.code,
                teacherName: targetClass.teacherName,
                teacherUsername: targetClass.teacherUsername,
                bannerTheme: targetClass.bannerTheme,
                students: [
                    ...targetClass.students.map((s) => s.studentUsername),
                    user.username,
                ],
                createdAt: targetClass.createdAt.toISOString(),
            },
        };
    }
    async getClassDetail(classId, user) {
        const { isTeacher } = await this.assertClassMember(classId, user.username);
        const cls = await this.prisma.class.findUnique({
            where: { id: classId },
            include: {
                teacher: { select: { avatarUrl: true } },
                students: {
                    include: {
                        student: {
                            select: {
                                username: true,
                                name: true,
                                schoolLevel: true,
                                avatarUrl: true,
                            },
                        },
                    },
                    orderBy: { joinedAt: 'asc' },
                },
                contents: {
                    include: {
                        submissions: true,
                        linkedQuiz: { select: { title: true } },
                        class: { select: { teacherUsername: true, teacherName: true } },
                    },
                    orderBy: { createdAt: 'desc' },
                },
            },
        });
        if (!cls) {
            throw new common_1.NotFoundException('Kelas tidak ditemukan');
        }
        const viewer = { username: user.username, isTeacher };
        return {
            classItem: {
                id: cls.id,
                name: cls.name,
                subject: cls.subject,
                schoolLevel: cls.schoolLevel,
                code: cls.code,
                teacherName: cls.teacherName,
                teacherUsername: cls.teacherUsername,
                teacherAvatarUrl: cls.teacher?.avatarUrl ?? null,
                bannerTheme: cls.bannerTheme,
                students: cls.students.map((s) => s.studentUsername),
                createdAt: cls.createdAt.toISOString(),
            },
            contents: cls.contents.map((c) => this.formatContent(c, viewer)),
            enrolledStudents: cls.students.map((s) => ({
                username: s.student.username,
                name: s.student.name,
                schoolLevel: s.student.schoolLevel,
                avatarUrl: s.student.avatarUrl ?? null,
            })),
        };
    }
    async createContent(classId, body, files, user) {
        this.ensureUploadDir();
        const { isTeacher } = await this.assertClassMember(classId, user.username);
        if ((files?.length || 0) > MAX_FILES) {
            this.moderationService.cleanupUploadedFiles(files);
            throw new common_1.BadRequestException(`Maksimal ${MAX_FILES} file lampiran.`);
        }
        const rawType = String(body.type || 'Materi');
        const allowedTypes = ['Materi', 'Tugas', 'Ulangan', 'Pengumuman'];
        const type = allowedTypes.includes(rawType) ? rawType : 'Materi';
        if (!isTeacher && type !== 'Pengumuman') {
            this.moderationService.cleanupUploadedFiles(files);
            throw new common_1.ForbiddenException('Hanya pengajar kelas yang dapat membuat Materi, Tugas, atau Ulangan.');
        }
        const rawTitle = String(body.title || '').trim();
        const title = type === 'Pengumuman' ? 'Pengumuman' : rawTitle;
        if (!title) {
            this.moderationService.cleanupUploadedFiles(files);
            throw new common_1.BadRequestException('Judul konten tidak boleh kosong.');
        }
        const description = String(body.description || '').trim();
        const linkUrl = String(body.linkUrl || '').trim() || null;
        await this.moderationService.assertCleanOrPenalize({
            username: user.username,
            texts: [
                { label: 'Judul konten', value: rawTitle },
                { label: 'Deskripsi konten', value: description },
                { label: 'Tautan lampiran', value: linkUrl },
            ],
            files,
        });
        const dueDate = type === 'Tugas' || type === 'Ulangan'
            ? this.parseDueDate(body.dueDate, body.dueTime)
            : null;
        const allowLateSubmission = type === 'Tugas' || type === 'Ulangan'
            ? String(body.allowLateSubmission || 'false') === 'true'
            : false;
        let linkedQuizCode = null;
        if (type === 'Ulangan' && body.linkedQuizCode) {
            const candidate = String(body.linkedQuizCode).replace(/^#/, '').trim();
            const quiz = await this.prisma.quiz.findUnique({
                where: { gameCode: candidate },
                select: { gameCode: true },
            });
            if (quiz) {
                linkedQuizCode = quiz.gameCode;
            }
        }
        const publishGradeImmediately = type === 'Ulangan' && linkedQuizCode
            ? String(body.isGradePublished || body.publishGradeImmediately || 'false') ===
                'true'
            : false;
        const mappedAttachments = this.mapFilesToAttachments(files);
        const teacherFiles = mappedAttachments.map((att) => this.serializeAttachment(att));
        const warnings = this.collectFileWarnings(mappedAttachments);
        const created = await this.prisma.classContent.create({
            data: {
                classId,
                type,
                title,
                description,
                linkUrl,
                teacherFiles,
                dueDate,
                allowLateSubmission,
                linkedQuizCode,
                publishGradeImmediately,
            },
            include: {
                submissions: true,
                linkedQuiz: { select: { title: true } },
                class: { select: { teacherUsername: true, teacherName: true } },
            },
        });
        return {
            message: warnings.length > 0
                ? `${type} berhasil diposting dengan peringatan keamanan (${warnings.length} file berpotensi berbahaya).`
                : `${type} berhasil diposting!`,
            hasSecurityWarning: warnings.length > 0,
            warnings,
            item: this.formatContent(created, { username: user.username, isTeacher }),
        };
    }
    async updateContent(classId, contentId, dto, user) {
        const { raw } = await this.getFormattedContentById(classId, contentId);
        if (raw.class.teacherUsername !== user.username) {
            throw new common_1.ForbiddenException('Hanya pengajar kelas yang dapat mengubah konten.');
        }
        await this.moderationService.assertCleanOrPenalize({
            username: user.username,
            texts: [
                { label: 'Judul konten', value: dto.title },
                { label: 'Deskripsi konten', value: dto.description },
                { label: 'Tautan lampiran', value: dto.linkUrl },
                ...(dto.attachments || []).map((att) => ({
                    label: 'Nama lampiran',
                    value: att.name,
                })),
            ],
        });
        const updateData = {};
        if (dto.title !== undefined) {
            const cleanTitle = dto.title.trim();
            if (raw.type !== 'Pengumuman' && !cleanTitle) {
                throw new common_1.BadRequestException('Judul konten tidak boleh kosong.');
            }
            updateData.title = raw.type === 'Pengumuman' ? 'Pengumuman' : cleanTitle;
        }
        if (dto.description !== undefined) {
            updateData.description = dto.description.trim();
        }
        if (dto.linkUrl !== undefined) {
            updateData.linkUrl = dto.linkUrl.trim() || null;
        }
        if (dto.dueDate !== undefined) {
            updateData.dueDate =
                raw.type === 'Tugas' || raw.type === 'Ulangan'
                    ? this.parseDueDate(dto.dueDate, dto.dueTime)
                    : null;
        }
        if (dto.allowLateSubmission !== undefined) {
            updateData.allowLateSubmission =
                raw.type === 'Tugas' || raw.type === 'Ulangan'
                    ? dto.allowLateSubmission
                    : false;
        }
        if (dto.attachments !== undefined) {
            if (dto.attachments.length > MAX_FILES) {
                throw new common_1.BadRequestException(`Maksimal ${MAX_FILES} file lampiran.`);
            }
            updateData.teacherFiles = dto.attachments.map((att) => this.serializeAttachment(att));
        }
        if (dto.linkedQuizCode !== undefined && raw.type === 'Ulangan') {
            const code = dto.linkedQuizCode.replace(/^#/, '').trim();
            if (!code) {
                updateData.linkedQuiz = { disconnect: true };
            }
            else {
                const quiz = await this.prisma.quiz.findUnique({
                    where: { gameCode: code },
                    select: { gameCode: true },
                });
                if (!quiz) {
                    throw new common_1.NotFoundException(`Quiz dengan kode ${code} tidak ditemukan.`);
                }
                updateData.linkedQuiz = { connect: { gameCode: code } };
            }
        }
        const publishState = dto.isGradePublished ?? dto.publishGradeImmediately;
        if (publishState !== undefined) {
            updateData.publishGradeImmediately = publishState;
        }
        const updated = await this.prisma.classContent.update({
            where: { id: contentId },
            data: updateData,
            include: {
                submissions: true,
                linkedQuiz: { select: { title: true } },
                class: { select: { teacherUsername: true, teacherName: true } },
            },
        });
        return {
            message: `${raw.type} berhasil diperbarui!`,
            item: this.formatContent(updated),
        };
    }
    async deleteContent(classId, contentId, user) {
        const { raw } = await this.getFormattedContentById(classId, contentId);
        if (raw.class.teacherUsername !== user.username) {
            throw new common_1.ForbiddenException('Hanya pengajar kelas yang dapat menghapus konten.');
        }
        for (const rawFile of raw.teacherFiles || []) {
            const att = this.deserializeAttachment(rawFile);
            if (att.url.startsWith('/uploads/class/')) {
                const fullPath = path.join(UPLOAD_DIR, path.basename(att.url));
                if (fs.existsSync(fullPath)) {
                    try {
                        fs.unlinkSync(fullPath);
                    }
                    catch {
                        // Ignore unlink failure
                    }
                }
            }
        }
        await this.prisma.classContent.delete({ where: { id: contentId } });
        return {
            message: `${raw.type} berhasil dihapus.`,
            deletedId: contentId,
        };
    }
    async submitAssignment(classId, contentId, body, files, user) {
        this.ensureUploadDir();
        const { isTeacher } = await this.assertClassMember(classId, user.username);
        if (isTeacher) {
            this.moderationService.cleanupUploadedFiles(files);
            throw new common_1.ForbiddenException('Pengajar tidak dapat mengumpulkan tugas di kelas sendiri.');
        }
        const viewer = { username: user.username, isTeacher: false };
        const { raw } = await this.getFormattedContentById(classId, contentId, viewer);
        const existingSub = raw.submissions.find((s) => s.studentUsername === user.username);
        if (existingSub && existingSub.status === 'accepted') {
            this.moderationService.cleanupUploadedFiles(files);
            throw new common_1.BadRequestException('Tugas ini sudah diterima dan dinilai oleh pengajar.');
        }
        let isLate = false;
        if (raw.dueDate && new Date() > raw.dueDate) {
            if (!raw.allowLateSubmission) {
                this.moderationService.cleanupUploadedFiles(files);
                throw new common_1.BadRequestException('Tenggat waktu sudah lewat dan pengumpulan terlambat ditutup oleh pengajar.');
            }
            isLate = true;
        }
        await this.moderationService.assertCleanOrPenalize({
            username: user.username,
            texts: [
                {
                    label: 'Catatan pengumpulan',
                    value: typeof body.note === 'string' ? body.note : undefined,
                },
            ],
            files,
        });
        let keptFiles = [];
        if (typeof body.keepFiles === 'string' && body.keepFiles.trim() !== '') {
            try {
                const parsed = JSON.parse(body.keepFiles);
                if (Array.isArray(parsed))
                    keptFiles = parsed;
            }
            catch {
                keptFiles = [];
            }
        }
        else if (Array.isArray(body.keepFiles)) {
            keptFiles = body.keepFiles;
        }
        const existingAllowedUrls = new Set((existingSub?.files || []).map((f) => this.deserializeAttachment(f).url));
        const sanitizedKeptFiles = keptFiles.filter((f) => f && typeof f.url === 'string' && existingAllowedUrls.has(f.url));
        const newlyUploaded = this.mapFilesToAttachments(files);
        const normalizedKept = sanitizedKeptFiles.map((f) => this.normalizeAttachment(f));
        const finalFiles = [...normalizedKept, ...newlyUploaded];
        const warnings = this.collectFileWarnings(finalFiles);
        if (finalFiles.length === 0) {
            throw new common_1.BadRequestException('Tambahkan minimal 1 file sebelum mengumpulkan.');
        }
        let essayAnswers;
        if (typeof body.essayAnswers === 'string' && body.essayAnswers.trim()) {
            try {
                essayAnswers = JSON.parse(body.essayAnswers);
            }
            catch {
                essayAnswers = undefined;
            }
        }
        else if (body.essayAnswers && typeof body.essayAnswers === 'object') {
            essayAnswers = body.essayAnswers;
        }
        const dbUser = await this.prisma.user.findUnique({
            where: { username: user.username },
            select: { name: true },
        });
        const studentName = dbUser?.name || user.name;
        const serializedFiles = finalFiles.map((f) => this.serializeAttachment(f));
        const note = typeof body.note === 'string' ? body.note.trim() || null : undefined;
        await this.prisma.classSubmission.upsert({
            where: {
                contentId_studentUsername: {
                    contentId,
                    studentUsername: user.username,
                },
            },
            update: {
                studentName,
                files: serializedFiles,
                ...(note !== undefined ? { note } : {}),
                submittedAt: new Date(),
                status: 'submitted',
                ...(essayAnswers !== undefined ? { essayAnswers } : {}),
            },
            create: {
                contentId,
                studentUsername: user.username,
                studentName,
                files: serializedFiles,
                ...(note !== undefined ? { note } : {}),
                submittedAt: new Date(),
                status: 'submitted',
                ...(essayAnswers !== undefined ? { essayAnswers } : {}),
            },
        });
        const { formatted } = await this.getFormattedContentById(classId, contentId, viewer);
        const baseMessage = isLate
            ? 'Tugas berhasil diserahkan (Terlambat).'
            : 'Tugas berhasil diserahkan!';
        return {
            message: warnings.length > 0
                ? `${baseMessage} Perhatian: ${warnings.length} file ditandai dengan peringatan keamanan.`
                : baseMessage,
            hasSecurityWarning: warnings.length > 0,
            warnings,
            item: formatted,
        };
    }
    async unsubmitAssignment(classId, contentId, user) {
        const { isTeacher } = await this.assertClassMember(classId, user.username);
        const viewer = { username: user.username, isTeacher };
        const { raw } = await this.getFormattedContentById(classId, contentId, viewer);
        const existingSub = raw.submissions.find((s) => s.studentUsername === user.username);
        if (!existingSub) {
            throw new common_1.NotFoundException('Data pengumpulan tidak ditemukan.');
        }
        if (existingSub.status === 'accepted') {
            throw new common_1.BadRequestException('Tugas yang sudah diterima dan dinilai pengajar tidak dapat dibatalkan.');
        }
        await this.prisma.classSubmission.update({
            where: {
                contentId_studentUsername: {
                    contentId,
                    studentUsername: user.username,
                },
            },
            data: { status: 'unsubmitted' },
        });
        const { formatted } = await this.getFormattedContentById(classId, contentId, viewer);
        return {
            message: 'Pengiriman tugas berhasil dibatalkan.',
            item: formatted,
        };
    }
    async submitQuizUlangan(classId, contentId, dto, user) {
        const { isTeacher } = await this.assertClassMember(classId, user.username);
        if (isTeacher) {
            throw new common_1.ForbiddenException('Pengajar tidak dapat mengumpulkan ulangan sebagai siswa.');
        }
        const viewer = { username: user.username, isTeacher: false };
        const { raw } = await this.getFormattedContentById(classId, contentId, viewer);
        const existingSub = raw.submissions.find((s) => s.studentUsername === user.username);
        if (existingSub && existingSub.status !== 'unsubmitted') {
            throw new common_1.BadRequestException('Ulangan ini hanya dapat dikerjakan 1 kali dan jawabanmu sudah tercatat.');
        }
        if (raw.dueDate && new Date() > raw.dueDate && !raw.allowLateSubmission) {
            throw new common_1.BadRequestException('Waktu tenggat ulangan sudah berakhir.');
        }
        const dbUser = await this.prisma.user.findUnique({
            where: { username: user.username },
            select: { name: true },
        });
        const studentName = dbUser?.name || user.name;
        const totalQuestions = Math.max(0, Number(dto.totalQuestions) || 0);
        const correctCount = Math.max(0, Math.min(totalQuestions, Number(dto.correctCount) || 0));
        const numericScore = Math.max(0, Math.min(100, Number(dto.grade) || 0));
        await this.prisma.classSubmission.upsert({
            where: {
                contentId_studentUsername: {
                    contentId,
                    studentUsername: user.username,
                },
            },
            update: {
                studentName,
                files: [],
                submittedAt: new Date(),
                status: 'accepted',
                grade: numericScore,
                quizCode: dto.quizCode || raw.linkedQuizCode || null,
                quizTitle: dto.quizTitle || raw.linkedQuiz?.title || raw.title,
                correctCount,
                totalQuestions,
                ...(dto.essayAnswers ? { essayAnswers: dto.essayAnswers } : {}),
            },
            create: {
                contentId,
                studentUsername: user.username,
                studentName,
                files: [],
                submittedAt: new Date(),
                status: 'accepted',
                grade: numericScore,
                quizCode: dto.quizCode || raw.linkedQuizCode || null,
                quizTitle: dto.quizTitle || raw.linkedQuiz?.title || raw.title,
                correctCount,
                totalQuestions,
                ...(dto.essayAnswers ? { essayAnswers: dto.essayAnswers } : {}),
            },
        });
        const { formatted } = await this.getFormattedContentById(classId, contentId, viewer);
        return {
            message: 'Hasil Quiz Ulangan berhasil direkam ke sistem penilaian.',
            item: formatted,
        };
    }
    async gradeSubmission(classId, contentId, dto, user) {
        const viewer = { username: user.username, isTeacher: true };
        const { raw } = await this.getFormattedContentById(classId, contentId, viewer);
        if (raw.class.teacherUsername !== user.username) {
            throw new common_1.ForbiddenException('Hanya pengajar kelas yang dapat menilai tugas.');
        }
        const existingSub = raw.submissions.find((s) => s.studentUsername === dto.studentUsername);
        if (!existingSub) {
            throw new common_1.NotFoundException('Pengumpulan siswa tidak ditemukan');
        }
        const comment = (dto.feedback ?? dto.gradeComment ?? '').trim() || null;
        await this.prisma.classSubmission.update({
            where: {
                contentId_studentUsername: {
                    contentId,
                    studentUsername: dto.studentUsername,
                },
            },
            data: {
                status: dto.status,
                ...(dto.status === 'accepted' && dto.grade !== undefined
                    ? { grade: Math.max(0, Math.min(100, dto.grade)) }
                    : {}),
                gradeComment: comment,
            },
        });
        const { formatted } = await this.getFormattedContentById(classId, contentId, viewer);
        return {
            message: dto.status === 'accepted'
                ? 'Nilai berhasil disimpan!'
                : 'Tugas dikembalikan ke siswa.',
            item: formatted,
        };
    }
    async addPrivateComment(classId, contentId, dto, user) {
        const { isTeacher } = await this.assertClassMember(classId, user.username);
        if (!isTeacher && dto.studentUsername !== user.username) {
            throw new common_1.ForbiddenException('Anda hanya dapat mengirim komentar pribadi pada thread Anda sendiri.');
        }
        const viewer = { username: user.username, isTeacher };
        const { raw } = await this.getFormattedContentById(classId, contentId, viewer);
        const existingSub = raw.submissions.find((s) => s.studentUsername === dto.studentUsername);
        const dbSender = await this.prisma.user.findUnique({
            where: { username: user.username },
            select: { name: true },
        });
        const senderName = dbSender?.name || user.name;
        const cleanMessage = dto.message.trim();
        await this.moderationService.assertCleanOrPenalize({
            username: user.username,
            texts: [{ label: 'Komentar pribadi', value: cleanMessage }],
        });
        const newComment = {
            id: `pc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            studentUsername: dto.studentUsername,
            senderUsername: user.username,
            senderName,
            senderRole: user.role,
            message: cleanMessage,
            createdAt: new Date().toISOString(),
        };
        const existingThread = existingSub
            ? Array.isArray(existingSub.privateComments) &&
                existingSub.privateComments.length > 0
                ? existingSub.privateComments
                : existingSub.privateComment
                    ? [
                        {
                            id: `pc_${existingSub.id}`,
                            studentUsername: existingSub.studentUsername,
                            senderUsername: existingSub.studentUsername,
                            senderName: existingSub.studentName,
                            senderRole: 'Student',
                            message: existingSub.privateComment,
                            createdAt: existingSub.submittedAt.toISOString(),
                        },
                    ]
                    : []
            : [];
        const updatedThread = [...existingThread, newComment];
        if (existingSub) {
            await this.prisma.classSubmission.update({
                where: {
                    contentId_studentUsername: {
                        contentId,
                        studentUsername: dto.studentUsername,
                    },
                },
                data: {
                    privateComment: cleanMessage,
                    privateComments: updatedThread,
                },
            });
        }
        else {
            const targetUser = await this.prisma.user.findUnique({
                where: { username: dto.studentUsername },
                select: { name: true },
            });
            await this.prisma.classSubmission.create({
                data: {
                    contentId,
                    studentUsername: dto.studentUsername,
                    studentName: targetUser?.name || dto.studentUsername,
                    files: [],
                    status: 'unsubmitted',
                    privateComment: cleanMessage,
                    privateComments: updatedThread,
                },
            });
        }
        const { formatted } = await this.getFormattedContentById(classId, contentId, viewer);
        return {
            message: 'Komentar pribadi terkirim.',
            item: formatted,
        };
    }
    async addClassComment(classId, contentId, dto, user) {
        const { isTeacher } = await this.assertClassMember(classId, user.username);
        const viewer = { username: user.username, isTeacher };
        const { raw } = await this.getFormattedContentById(classId, contentId, viewer);
        const dbSender = await this.prisma.user.findUnique({
            where: { username: user.username },
            select: { name: true },
        });
        const authorName = dbSender?.name || user.name;
        const existingComments = Array.isArray(raw.classComments)
            ? raw.classComments
            : [];
        const cleanCommentMessage = dto.message.trim();
        await this.moderationService.assertCleanOrPenalize({
            username: user.username,
            texts: [{ label: 'Komentar kelas', value: cleanCommentMessage }],
        });
        const newComment = {
            id: `cc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            authorUsername: user.username,
            authorName,
            authorRole: user.role,
            message: cleanCommentMessage,
            createdAt: new Date().toISOString(),
        };
        await this.prisma.classContent.update({
            where: { id: contentId },
            data: {
                classComments: [...existingComments, newComment],
            },
        });
        const { formatted } = await this.getFormattedContentById(classId, contentId, viewer);
        return {
            message: 'Komentar kelas terkirim.',
            item: formatted,
        };
    }
};
exports.ClassesService = ClassesService;
exports.ClassesService = ClassesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        moderation_service_1.ModerationService])
], ClassesService);
