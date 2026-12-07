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
exports.AddClassCommentDto = exports.PrivateCommentDto = exports.SubmitQuizUlanganDto = exports.GradeSubmissionDto = exports.UpdateClassContentDto = exports.JoinClassDto = exports.CreateClassDto = void 0;
const client_1 = require("@prisma/client");
const class_validator_1 = require("class-validator");
class CreateClassDto {
    name;
    subject;
    schoolLevel;
    bannerTheme;
}
exports.CreateClassDto = CreateClassDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'Nama kelas wajib diisi.' }),
    __metadata("design:type", String)
], CreateClassDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'Mata pelajaran wajib diisi.' }),
    __metadata("design:type", String)
], CreateClassDto.prototype, "subject", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(client_1.SchoolLevel),
    __metadata("design:type", String)
], CreateClassDto.prototype, "schoolLevel", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(['cyan', 'purple', 'emerald', 'amber']),
    __metadata("design:type", String)
], CreateClassDto.prototype, "bannerTheme", void 0);
class JoinClassDto {
    code;
}
exports.JoinClassDto = JoinClassDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'Kode kelas wajib diisi.' }),
    __metadata("design:type", String)
], JoinClassDto.prototype, "code", void 0);
class UpdateClassContentDto {
    title;
    description;
    dueDate;
    dueTime;
    allowLateSubmission;
    linkUrl;
    linkedQuizCode;
    publishGradeImmediately;
    isGradePublished;
    attachments;
}
exports.UpdateClassContentDto = UpdateClassContentDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateClassContentDto.prototype, "title", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateClassContentDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateClassContentDto.prototype, "dueDate", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateClassContentDto.prototype, "dueTime", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], UpdateClassContentDto.prototype, "allowLateSubmission", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateClassContentDto.prototype, "linkUrl", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateClassContentDto.prototype, "linkedQuizCode", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], UpdateClassContentDto.prototype, "publishGradeImmediately", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], UpdateClassContentDto.prototype, "isGradePublished", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    __metadata("design:type", Array)
], UpdateClassContentDto.prototype, "attachments", void 0);
class GradeSubmissionDto {
    studentUsername;
    status;
    grade;
    feedback;
    gradeComment;
}
exports.GradeSubmissionDto = GradeSubmissionDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'studentUsername wajib diisi.' }),
    __metadata("design:type", String)
], GradeSubmissionDto.prototype, "studentUsername", void 0);
__decorate([
    (0, class_validator_1.IsIn)(['accepted', 'returned'], {
        message: 'Status harus accepted atau returned.',
    }),
    __metadata("design:type", String)
], GradeSubmissionDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], GradeSubmissionDto.prototype, "grade", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GradeSubmissionDto.prototype, "feedback", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GradeSubmissionDto.prototype, "gradeComment", void 0);
class SubmitQuizUlanganDto {
    quizCode;
    quizTitle;
    grade;
    correctCount;
    totalQuestions;
    essayAnswers;
}
exports.SubmitQuizUlanganDto = SubmitQuizUlanganDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitQuizUlanganDto.prototype, "quizCode", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SubmitQuizUlanganDto.prototype, "quizTitle", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], SubmitQuizUlanganDto.prototype, "grade", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], SubmitQuizUlanganDto.prototype, "correctCount", void 0);
__decorate([
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], SubmitQuizUlanganDto.prototype, "totalQuestions", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", Object)
], SubmitQuizUlanganDto.prototype, "essayAnswers", void 0);
class PrivateCommentDto {
    studentUsername;
    message;
}
exports.PrivateCommentDto = PrivateCommentDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], PrivateCommentDto.prototype, "studentUsername", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], PrivateCommentDto.prototype, "message", void 0);
class AddClassCommentDto {
    message;
}
exports.AddClassCommentDto = AddClassCommentDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)({ message: 'Komentar tidak boleh kosong.' }),
    __metadata("design:type", String)
], AddClassCommentDto.prototype, "message", void 0);
