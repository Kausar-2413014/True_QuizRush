# Panduan Migrasi QuizRush
## From JSON Files to Docker + PostgreSQL + Prisma + NestJS

**Version:** 1.0  
**Date:** 4 Desember 2026  
**Author:** Migration Guide - QuizRush Team

---

## Table of Contents

1. [Overview](#overview)
2. [Current Tech Stack](#current-tech-stack)
3. [Target Architecture](#target-architecture)
4. [Phase 1: Setup Infrastructure](#phase-1-setup-infrastructure)
5. [Phase 2: Design Prisma Schema](#phase-2-design-prisma-schema)
6. [Phase 3: Migrate Data](#phase-3-migrate-data)
7. [Phase 4: Build NestJS API](#phase-4-build-nestjs-api)
8. [Phase 5: Update Frontend](#phase-5-update-frontend)
9. [Phase 6: Testing & Deployment](#phase-6-testing--deployment)
10. [Timeline & Checklist](#timeline--checklist)
11. [Quick Reference](#quick-reference)

---

## Overview

### Why Migrate?

**Current Issues:**
- JSON files tidak scalable untuk production
- Race condition risk pada concurrent writes
- No transactions atau data integrity
- No indexing atau query optimization
- File locking issues
- Security concerns (plaintext passwords)

**Benefits After Migration:**
- PostgreSQL database dengan ACID guarantees
- Type-safe queries dengan Prisma ORM
- Scalable REST API dengan NestJS
- Proper authentication dengan JWT
- Password hashing dengan bcrypt
- Containerized deployment dengan Docker
- Easy local development setup

---

## Current Tech Stack

### Frontend
- **Next.js 16.4.6** - React framework dengan App Router
- **React 19.3.0** - UI library
- **TypeScript 5** - Strict mode
- **Tailwind CSS 4.3.3** - Styling
- **Lucide React 1.72.0** - Icons

### Backend (Current)
- **Next.js API Routes** - Serverless functions
- **JSON Files** - File-based storage
- **HTTP-only Cookies** - Session management

### Data Files
```
data/
├── users.json (5 users)
├── quizzes.json (quiz records with questions)
├── classes.json (4 classes)
├── class_contents.json (materials, assignments, exams)
├── achievements.json (3 user achievement records)
├── quiz_attempts.json (1 attempt record)
└── password_reset_tokens.json (forgot password tokens)
```

---

## Target Architecture

### Tech Stack (Target)

**Infrastructure:**
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration

**Database:**
- **PostgreSQL 16** - Relational database
- **Prisma 7.8.0** - Type-safe ORM

**Backend:**
- **NestJS 11.1.27** - Node.js framework
- **Passport JWT** - Authentication
- **bcrypt** - Password hashing
- **class-validator** - DTO validation

**Frontend:**
- Keep existing Next.js app
- Replace fetch calls to NestJS API
- JWT token storage (localStorage)

### Architecture Diagram

```
┌─────────────────────────────────────────────────────────┐
│                     Docker Network                       │
│                                                           │
│  ┌──────────────┐    ┌──────────────┐    ┌───────────┐ │
│  │   Frontend   │    │   Backend    │    │ PostgreSQL│ │
│  │   Next.js    │───▶│   NestJS     │───▶│ Database  │ │
│  │   :3000      │    │   :3001      │    │  :5432    │ │
│  └──────────────┘    └──────────────┘    └───────────┘ │
│        │                     │                   │       │
│        │                     │                   │       │
│        └─────────────────────┴───────────────────┘       │
│                    HTTP/REST API                         │
└─────────────────────────────────────────────────────────┘
```

---

## Phase 1: Setup Infrastructure

### 1.1 Create Docker Compose Configuration

**File:** `docker-compose.yml`

```yaml
version: '3.8'

services:
  # PostgreSQL Database
  postgres:
    image: postgres:16-alpine
    container_name: quizrush-db
    restart: unless-stopped
    environment:
      POSTGRES_USER: quizrush
      POSTGRES_PASSWORD: quizrush_password
      POSTGRES_DB: quizrush_db
    ports:
      - '5432:5432'
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - quizrush-network

  # NestJS Backend
  backend:
    build:
      context: ./my-Quiz-R
      dockerfile: Dockerfile
    container_name: quizrush-backend
    restart: unless-stopped
    environment:
      DATABASE_URL: postgresql://quizrush:quizrush_password@postgres:5432/quizrush_db
      JWT_SECRET: your-super-secret-jwt-key-change-in-production
      JWT_EXPIRES_IN: 24h
      PORT: 3001
    ports:
      - '3001:3001'
    depends_on:
      - postgres
    volumes:
      - ./my-Quiz-R:/app
      - /app/node_modules
    networks:
      - quizrush-network
    command: pnpm run start:dev

  # Next.js Frontend (optional - bisa run di host juga)
  frontend:
    build:
      context: .
      dockerfile: Dockerfile.frontend
    container_name: quizrush-frontend
    restart: unless-stopped
    environment:
      NEXT_PUBLIC_API_URL: http://localhost:3001
    ports:
      - '3000:3000'
    depends_on:
      - backend
    volumes:
      - .:/app
      - /app/node_modules
      - /app/.next
    networks:
      - quizrush-network
    command: pnpm run dev

volumes:
  postgres_data:

networks:
  quizrush-network:
    driver: bridge
```

### 1.2 Create Dockerfile for NestJS Backend

**File:** `my-Quiz-R/Dockerfile`

```dockerfile
FROM node:20-alpine

# Install pnpm
RUN npm install -g pnpm

WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml ./
COPY prisma ./prisma/

# Install dependencies
RUN pnpm install

# Copy source code
COPY . .

# Generate Prisma Client
RUN pnpm prisma generate

# Expose port
EXPOSE 3001

# Start command (overridden in docker-compose)
CMD ["pnpm", "run", "start:prod"]
```

### 1.3 Create Dockerfile for Next.js Frontend

**File:** `Dockerfile.frontend`

```dockerfile
FROM node:20-alpine

RUN npm install -g pnpm

WORKDIR /app

COPY package.json pnpm-lock.yaml ./

RUN pnpm install

COPY . .

EXPOSE 3000

CMD ["pnpm", "run", "dev"]
```

### 1.4 Environment Configuration

**File:** `.env` (root project)

```env
# PostgreSQL
POSTGRES_USER=quizrush
POSTGRES_PASSWORD=quizrush_password
POSTGRES_DB=quizrush_db

# Backend URL
NEXT_PUBLIC_API_URL=http://localhost:3001
```

**File:** `my-Quiz-R/.env`

```env
DATABASE_URL="postgresql://quizrush:quizrush_password@postgres:5432/quizrush_db"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_EXPIRES_IN=24h
PORT=3001
```

### 1.5 Start Infrastructure

```bash
# Build & start containers
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f backend

# Stop all containers
docker-compose down

# Stop and remove volumes (WARNING: data will be deleted)
docker-compose down -v
```

---

## Phase 2: Design Prisma Schema

### 2.1 Complete Prisma Schema

**File:** `my-Quiz-R/prisma/schema.prisma`

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ============================================
// ENUMS
// ============================================

enum Role {
  Teacher
  Student
}

enum SchoolLevel {
  SD
  SMP
  SMA
}

enum QuizMode {
  Latihan
  Ulangan
}

enum KeywordMatchMode {
  any
  all
  proportional
}

// ============================================
// USER MODEL
// ============================================

model User {
  id           String      @id @default(uuid())
  username     String      @unique
  password     String      // Will be hashed with bcrypt
  name         String
  email        String?     @unique
  role         Role
  schoolLevel  SchoolLevel
  coins        Int         @default(0)
  createdAt    DateTime    @default(now())
  updatedAt    DateTime    @updatedAt

  // Relations
  quizzes          Quiz[]
  teacherClasses   Class[]              @relation("TeacherClasses")
  studentClasses   ClassStudent[]
  achievements     Achievement?
  submissions      ClassSubmission[]
  progressRecords  ProgressRecord[]
  shopTransactions ShopTransaction[]

  @@map("users")
}

// ============================================
// QUIZ MODELS
// ============================================

model Quiz {
  id              String      @id @default(uuid())
  gameCode        String      @unique @db.VarChar(6)
  title           String
  subject         String
  schoolLevel     SchoolLevel
  mode            QuizMode
  authorUsername  String
  authorName      String
  authorRole      Role
  
  // Settings (stored as JSON for flexibility)
  latihanSettings Json?
  ulanganSettings Json?
  
  questions       QuizQuestion[]
  
  createdAt       DateTime    @default(now())
  updatedAt       DateTime    @updatedAt
  
  author          User        @relation(fields: [authorUsername], references: [username])
  classContents   ClassContent[]
  progressRecords ProgressRecord[]

  @@map("quizzes")
}

model QuizQuestion {
  id                  String           @id @default(uuid())
  quizId              String
  type                String           // 'PG' or 'Esai'
  prompt              String           @db.Text
  options             String[]         // Array of 4 options
  correctOptionIndex  Int?
  referenceKeywords   String[]
  keywordMatchMode    KeywordMatchMode @default(any)
  essaySampleAnswer   String?          @db.Text
  timeLimitSeconds    Int
  basePoints          Int?
  miniGameId          String?
  orderIndex          Int              // For question ordering
  
  quiz                Quiz             @relation(fields: [quizId], references: [id], onDelete: Cascade)

  @@map("quiz_questions")
}

// ============================================
// CLASS MODELS
// ============================================

model Class {
  id              String         @id @default(uuid())
  code            String         @unique @db.VarChar(6)
  name            String
  subject         String
  schoolLevel     SchoolLevel
  teacherUsername String
  teacherName     String
  bannerTheme     String
  createdAt       DateTime       @default(now())
  updatedAt       DateTime       @updatedAt

  teacher         User           @relation("TeacherClasses", fields: [teacherUsername], references: [username])
  students        ClassStudent[]
  contents        ClassContent[]

  @@map("classes")
}

model ClassStudent {
  id              String   @id @default(uuid())
  classId         String
  studentUsername String
  joinedAt        DateTime @default(now())

  class           Class    @relation(fields: [classId], references: [id], onDelete: Cascade)
  student         User     @relation(fields: [studentUsername], references: [username], onDelete: Cascade)

  @@unique([classId, studentUsername])
  @@map("class_students")
}

model ClassContent {
  id                      String            @id @default(uuid())
  classId                 String
  type                    String            // 'Materi', 'Tugas', 'Ulangan', 'Pengumuman'
  title                   String
  description             String            @db.Text
  linkUrl                 String?
  teacherFiles            String[]          // File paths
  dueDate                 DateTime?
  allowLateSubmission     Boolean           @default(false)
  linkedQuizCode          String?
  publishGradeImmediately Boolean           @default(false)
  createdAt               DateTime          @default(now())
  updatedAt               DateTime          @updatedAt

  class                   Class             @relation(fields: [classId], references: [id], onDelete: Cascade)
  linkedQuiz              Quiz?             @relation(fields: [linkedQuizCode], references: [gameCode])
  submissions             ClassSubmission[]

  @@map("class_contents")
}

model ClassSubmission {
  id                String   @id @default(uuid())
  contentId         String
  studentUsername   String
  studentName       String
  files             String[] // Uploaded file paths
  submittedAt       DateTime @default(now())
  grade             Int?
  gradeComment      String?  @db.Text
  privateComment    String?  @db.Text
  quizCode          String?
  quizTitle         String?
  correctCount      Int?
  totalQuestions    Int?

  content           ClassContent @relation(fields: [contentId], references: [id], onDelete: Cascade)
  student           User         @relation(fields: [studentUsername], references: [username], onDelete: Cascade)

  @@unique([contentId, studentUsername])
  @@map("class_submissions")
}

// ============================================
// ACHIEVEMENT & SHOP MODELS
// ============================================

model Achievement {
  id                   String              @id @default(uuid())
  username             String              @unique
  extraXp              Int                 @default(0)
  claimedChallengeIds  String[]
  redeemedItems        String[]
  dailyClaims          Int                 @default(0)
  lastDailyClaimDate   String?
  readMaterialIds      String[]
  joinedGameCodes      String[]
  activeDates          String[]
  quizzesCreated       Int                 @default(0)
  gamesJoined          Int                 @default(0)
  
  shopInventory        Json?               // {itemId: quantity}
  shopTransactions     ShopTransaction[]
  
  user                 User                @relation(fields: [username], references: [username], onDelete: Cascade)

  @@map("achievements")
}

model ShopTransaction {
  id                String      @id @default(uuid())
  username          String
  itemId            String
  itemName          String
  quantity          Int
  totalCost         Int
  transactionType   String      // 'purchase' or 'use'
  createdAt         DateTime    @default(now())

  achievement       Achievement @relation(fields: [username], references: [username], onDelete: Cascade)

  @@map("shop_transactions")
}

// ============================================
// PROGRESS MODEL
// ============================================

model ProgressRecord {
  id                 String      @id @default(uuid())
  username           String
  quizId             String
  gameCode           String
  quizTitle          String
  subject            String
  quizSchoolLevel    SchoolLevel
  mode               QuizMode
  correctCount       Int
  totalQuestions     Int
  score              Int
  earnedPoints       Int
  durationSeconds    Int?
  classId            String?
  contentId          String?
  createdAt          DateTime    @default(now())

  user               User        @relation(fields: [username], references: [username], onDelete: Cascade)
  quiz               Quiz        @relation(fields: [quizId], references: [id], onDelete: Cascade)

  @@map("progress_records")
}

// ============================================
// PASSWORD RESET MODEL
// ============================================

model PasswordResetToken {
  id         String   @id @default(uuid())
  username   String
  token      String   @unique
  expiresAt  DateTime
  createdAt  DateTime @default(now())

  @@index([username])
  @@map("password_reset_tokens")
}
```

### 2.2 Generate Prisma Client & Run Migration

```bash
# Enter backend container
docker-compose exec backend sh

# Generate Prisma Client
pnpm prisma generate

# Create initial migration
pnpm prisma migrate dev --name initial_schema

# View database in Prisma Studio
pnpm prisma studio
# Access at http://localhost:5555
```

---

## Phase 3: Migrate Data

### 3.1 Data Migration Script

**File:** `my-Quiz-R/scripts/migrate-data.ts`

```typescript
import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function migrateUsers() {
  console.log('Migrating users...');
  const usersPath = path.join(__dirname, '../../data/users.json');
  const users = JSON.parse(fs.readFileSync(usersPath, 'utf8'));

  for (const user of users) {
    const hashedPassword = await bcrypt.hash(user.password, 10);
    
    await prisma.user.upsert({
      where: { username: user.username },
      update: {},
      create: {
        username: user.username,
        password: hashedPassword,
        name: user.name,
        role: user.role,
        schoolLevel: user.schoolLevel,
        coins: user.coins || 0,
      },
    });
  }
  console.log(`✓ Migrated ${users.length} users`);
}

async function migrateQuizzes() {
  console.log('Migrating quizzes...');
  const quizzesPath = path.join(__dirname, '../../data/quizzes.json');
  const quizzes = JSON.parse(fs.readFileSync(quizzesPath, 'utf8'));

  for (const quiz of quizzes) {
    const createdQuiz = await prisma.quiz.create({
      data: {
        gameCode: quiz.gameCode,
        title: quiz.title,
        subject: quiz.subject,
        schoolLevel: quiz.schoolLevel,
        mode: quiz.mode,
        authorUsername: quiz.authorUsername,
        authorName: quiz.authorName,
        authorRole: quiz.authorRole,
        latihanSettings: quiz.latihanSettings || null,
        ulanganSettings: quiz.ulanganSettings || null,
        createdAt: new Date(quiz.createdAt),
      },
    });

    // Migrate questions
    for (let i = 0; i < quiz.questions.length; i++) {
      const q = quiz.questions[i];
      await prisma.quizQuestion.create({
        data: {
          quizId: createdQuiz.id,
          type: q.type,
          prompt: q.prompt,
          options: q.options || [],
          correctOptionIndex: q.correctOptionIndex,
          referenceKeywords: q.referenceKeywords || [],
          keywordMatchMode: q.keywordMatchMode || 'any',
          essaySampleAnswer: q.essaySampleAnswer,
          timeLimitSeconds: q.timeLimitSeconds || 30,
          basePoints: q.basePoints,
          miniGameId: q.miniGameId,
          orderIndex: i,
        },
      });
    }
  }
  console.log(`✓ Migrated ${quizzes.length} quizzes`);
}

async function migrateClasses() {
  console.log('Migrating classes...');
  const classesPath = path.join(__dirname, '../../data/classes.json');
  const classes = JSON.parse(fs.readFileSync(classesPath, 'utf8'));

  for (const cls of classes) {
    const createdClass = await prisma.class.create({
      data: {
        code: cls.code,
        name: cls.name,
        subject: cls.subject,
        schoolLevel: cls.schoolLevel,
        teacherUsername: cls.teacherUsername,
        teacherName: cls.teacherName,
        bannerTheme: cls.bannerTheme,
        createdAt: new Date(cls.createdAt),
      },
    });

    // Add students
    for (const studentUsername of cls.students || []) {
      await prisma.classStudent.create({
        data: {
          classId: createdClass.id,
          studentUsername: studentUsername,
        },
      });
    }

    // Migrate contents
    for (const content of cls.contents || []) {
      await prisma.classContent.create({
        data: {
          classId: createdClass.id,
          type: content.type,
          title: content.title,
          description: content.description || '',
          linkUrl: content.linkUrl,
          teacherFiles: content.teacherFiles || [],
          dueDate: content.dueDate ? new Date(content.dueDate) : null,
          allowLateSubmission: content.allowLateSubmission || false,
          linkedQuizCode: content.linkedQuizCode,
          publishGradeImmediately: content.publishGradeImmediately || false,
          createdAt: new Date(content.createdAt),
        },
      });
    }
  }
  console.log(`✓ Migrated ${classes.length} classes`);
}

async function migrateAchievements() {
  console.log('Migrating achievements...');
  const achievementsPath = path.join(__dirname, '../../data/achievements.json');
  const achievements = JSON.parse(fs.readFileSync(achievementsPath, 'utf8'));

  for (const ach of achievements) {
    await prisma.achievement.create({
      data: {
        username: ach.username,
        extraXp: ach.extraXp || 0,
        claimedChallengeIds: ach.claimedChallengeIds || [],
        redeemedItems: ach.redeemedItems || [],
        dailyClaims: ach.activity?.dailyClaims || 0,
        lastDailyClaimDate: ach.lastDailyClaimDate,
        readMaterialIds: ach.activity?.readMaterialIds || [],
        joinedGameCodes: ach.activity?.joinedGameCodes || [],
        activeDates: ach.activity?.activeDates || [],
        quizzesCreated: ach.activity?.quizzesCreated || 0,
        gamesJoined: ach.activity?.gamesJoined || 0,
        shopInventory: ach.shopInventory || null,
      },
    });

    // Migrate transactions
    for (const tx of ach.shopTransactions || []) {
      await prisma.shopTransaction.create({
        data: {
          username: ach.username,
          itemId: tx.itemId,
          itemName: tx.itemName,
          quantity: tx.quantity,
          totalCost: tx.totalCost,
          transactionType: tx.type || 'purchase',
          createdAt: new Date(tx.timestamp),
        },
      });
    }
  }
  console.log(`✓ Migrated ${achievements.length} achievements`);
}

async function main() {
  try {
    console.log('Starting data migration...\n');
    
    await migrateUsers();
    await migrateQuizzes();
    await migrateClasses();
    await migrateAchievements();
    
    console.log('\n✓ Migration completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main();
```

### 3.2 Run Data Migration

```bash
# Install bcrypt
docker-compose exec backend pnpm add bcrypt
docker-compose exec backend pnpm add -D @types/bcrypt

# Run migration script
docker-compose exec backend pnpm ts-node scripts/migrate-data.ts

# Verify data in Prisma Studio
docker-compose exec backend pnpm prisma studio
```

---

## Phase 4: Build NestJS API

### 4.1 Install Dependencies

```bash
docker-compose exec backend pnpm add @nestjs/jwt @nestjs/passport passport passport-jwt bcrypt class-validator class-transformer
docker-compose exec backend pnpm add -D @types/passport-jwt @types/bcrypt
```

### 4.2 Generate Modules

```bash
# Auth module
docker-compose exec backend nest g module auth
docker-compose exec backend nest g service auth
docker-compose exec backend nest g controller auth

# Quizzes module
docker-compose exec backend nest g module quizzes
docker-compose exec backend nest g service quizzes
docker-compose exec backend nest g controller quizzes

# Classes module
docker-compose exec backend nest g module classes
docker-compose exec backend nest g service classes
docker-compose exec backend nest g controller classes

# Achievements module
docker-compose exec backend nest g module achievements
docker-compose exec backend nest g service achievements
docker-compose exec backend nest g controller achievements

# Progress module
docker-compose exec backend nest g module progress
docker-compose exec backend nest g service progress
docker-compose exec backend nest g controller progress

# Shop module
docker-compose exec backend nest g module shop
docker-compose exec backend nest g service shop
docker-compose exec backend nest g controller shop
```

### 4.3 Create Prisma Service

**File:** `my-Quiz-R/src/prisma/prisma.service.ts`

```typescript
import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  async onModuleInit() {
    await this.$connect();
  }

  async enableShutdownHooks(app: any) {
    this.$on('beforeExit' as never, async () => {
      await app.close();
    });
  }
}
```

**File:** `my-Quiz-R/src/prisma/prisma.module.ts`

```typescript
import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
```

### 4.4 Implement Auth Module

**File:** `my-Quiz-R/src/auth/auth.service.ts`

```typescript
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async login(identifier: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { username: identifier },
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException('Username atau Password salah!');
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
      },
    };
  }

  async signup(createUserDto: any) {
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        ...createUserDto,
        password: hashedPassword,
        coins: 0,
      },
    });

    // Create achievement record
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

  async getCurrentUser(username: string) {
    return this.prisma.user.findUnique({
      where: { username },
      select: {
        name: true,
        username: true,
        role: true,
        schoolLevel: true,
        coins: true,
      },
    });
  }
}
```

**File:** `my-Quiz-R/src/auth/auth.controller.ts`

```typescript
import { Controller, Post, Get, Body, UseGuards, Request } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  async login(@Body() body: { identifier: string; password: string }) {
    return this.authService.login(body.identifier, body.password);
  }

  @Post('signup')
  async signup(@Body() body: any) {
    return this.authService.signup(body);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getCurrentUser(@Request() req) {
    return this.authService.getCurrentUser(req.user.username);
  }
}
```

**File:** `my-Quiz-R/src/auth/jwt.strategy.ts`

```typescript
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET,
    });
  }

  async validate(payload: any) {
    return {
      username: payload.username,
      role: payload.role,
      name: payload.name,
    };
  }
}
```

**File:** `my-Quiz-R/src/auth/jwt-auth.guard.ts`

```typescript
import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
```

**File:** `my-Quiz-R/src/auth/auth.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './jwt.strategy';

@Module({
  imports: [
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: process.env.JWT_EXPIRES_IN || '24h' },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService],
})
export class AuthModule {}
```

### 4.5 Update Main App Module

**File:** `my-Quiz-R/src/app.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { QuizzesModule } from './quizzes/quizzes.module';
import { ClassesModule } from './classes/classes.module';
import { AchievementsModule } from './achievements/achievements.module';
import { ProgressModule } from './progress/progress.module';
import { ShopModule } from './shop/shop.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    QuizzesModule,
    ClassesModule,
    AchievementsModule,
    ProgressModule,
    ShopModule,
  ],
})
export class AppModule {}
```

### 4.6 Enable CORS

**File:** `my-Quiz-R/src/main.ts`

```typescript
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Enable CORS
  app.enableCors({
    origin: 'http://localhost:3000', // Next.js URL
    credentials: true,
  });
  
  // Enable validation
  app.useGlobalPipes(new ValidationPipe());
  
  await app.listen(process.env.PORT || 3001);
  console.log(`Backend running on http://localhost:${process.env.PORT || 3001}`);
}
bootstrap();
```

### 4.7 Implement Other Modules

Repeat similar pattern for:
- **Quizzes Module** - CRUD quizzes & questions
- **Classes Module** - Class management, students, contents
- **Achievements Module** - Achievement tracking
- **Progress Module** - Progress recording
- **Shop Module** - Shop transactions

**Example Quizzes Service:**

```typescript
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class QuizzesService {
  constructor(private prisma: PrismaService) {}

  async findAll(query?: any) {
    return this.prisma.quiz.findMany({
      where: query,
      include: {
        questions: {
          orderBy: { orderIndex: 'asc' },
        },
      },
    });
  }

  async findByCode(gameCode: string) {
    return this.prisma.quiz.findUnique({
      where: { gameCode },
      include: {
        questions: {
          orderBy: { orderIndex: 'asc' },
        },
      },
    });
  }

  async create(createQuizDto: any) {
    const { questions, ...quizData } = createQuizDto;
    
    return this.prisma.quiz.create({
      data: {
        ...quizData,
        questions: {
          create: questions.map((q: any, index: number) => ({
            ...q,
            orderIndex: index,
          })),
        },
      },
      include: {
        questions: true,
      },
    });
  }

  async update(id: string, updateQuizDto: any) {
    return this.prisma.quiz.update({
      where: { id },
      data: updateQuizDto,
    });
  }

  async delete(id: string) {
    return this.prisma.quiz.delete({
      where: { id },
    });
  }
}
```

---

## Phase 5: Update Frontend

### 5.1 Create API Client

**File:** `app/lib/api-client.ts`

```typescript
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export class ApiClient {
  private token: string | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('access_token');
    }
  }

  setToken(token: string) {
    this.token = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('access_token', token);
    }
  }

  clearToken() {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('access_token');
    }
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Request failed');
    }

    return response.json();
  }

  // ============================================
  // AUTH ENDPOINTS
  // ============================================

  async login(identifier: string, password: string) {
    const data = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    });
    this.setToken(data.access_token);
    return data;
  }

  async signup(userData: any) {
    return this.request('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async getCurrentUser() {
    return this.request('/auth/me');
  }

  async logout() {
    this.clearToken();
  }

  // ============================================
  // QUIZ ENDPOINTS
  // ============================================

  async getQuizzes(params?: any) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/quizzes?${query}`);
  }

  async getQuizByCode(code: string) {
    return this.request(`/quizzes/code/${code}`);
  }

  async createQuiz(quizData: any) {
    return this.request('/quizzes', {
      method: 'POST',
      body: JSON.stringify(quizData),
    });
  }

  async updateQuiz(id: string, quizData: any) {
    return this.request(`/quizzes/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(quizData),
    });
  }

  async deleteQuiz(id: string) {
    return this.request(`/quizzes/${id}`, {
      method: 'DELETE',
    });
  }

  // ============================================
  // CLASS ENDPOINTS
  // ============================================

  async getClasses() {
    return this.request('/classes');
  }

  async getClassById(id: string) {
    return this.request(`/classes/${id}`);
  }

  async createClass(classData: any) {
    return this.request('/classes', {
      method: 'POST',
      body: JSON.stringify(classData),
    });
  }

  async joinClass(code: string) {
    return this.request('/classes/join', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
  }

  // ============================================
  // ACHIEVEMENT ENDPOINTS
  // ============================================

  async getAchievements(username: string) {
    return this.request(`/achievements/${username}`);
  }

  async claimDailyReward(username: string) {
    return this.request(`/achievements/${username}/daily-claim`, {
      method: 'POST',
    });
  }

  // ============================================
  // PROGRESS ENDPOINTS
  // ============================================

  async recordProgress(progressData: any) {
    return this.request('/progress', {
      method: 'POST',
      body: JSON.stringify(progressData),
    });
  }

  async getProgressHistory(username: string) {
    return this.request(`/progress/${username}`);
  }

  // ============================================
  // SHOP ENDPOINTS
  // ============================================

  async getShopItems() {
    return this.request('/shop/items');
  }

  async purchaseItem(itemData: any) {
    return this.request('/shop/purchase', {
      method: 'POST',
      body: JSON.stringify(itemData),
    });
  }
}

export const apiClient = new ApiClient();
```

### 5.2 Update Login Component

**File:** `app/Login/components/LoginForm.tsx`

```typescript
'use client';

import React, { useState, FormEvent } from 'react';
import { Mail, Lock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { usePopup } from '@/app/components/PopupProvider';
import { apiClient } from '@/app/lib/api-client';

interface LoginFormProps {
  onSwitchMode: () => void;
}

export default function LoginForm({ onSwitchMode }: LoginFormProps) {
  const [identifier, setIdentifier] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const router = useRouter();
  const { showError } = usePopup();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    try {
      const data = await apiClient.login(identifier, password);
      
      // Success - redirect to dashboard
      router.push('/Dashboard');
    } catch (error: any) {
      await showError(
        error.message || 'Username atau Password salah!',
        'Login Gagal'
      );
    }
  };

  return (
    <>
      <div className="text-center mb-6 mt-2">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Welcome Back,</h2>
        <p className="text-xs text-gray-500 font-medium mt-1">Log in now to continue</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative flex items-center">
          <Mail className="absolute left-4 w-5 h-5 text-white/90 z-10 pointer-events-none" />
          <input
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="Email Address / Username"
            required
            className="w-full pl-12 pr-4 py-3.5 bg-[#3b73c4] text-white placeholder-blue-100/70 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-cyan-300 shadow-inner transition-all"
          />
        </div>

        <div className="relative flex items-center">
          <Lock className="absolute left-4 w-5 h-5 text-white/90 z-10 pointer-events-none" />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            required
            className="w-full pl-12 pr-4 py-3.5 bg-[#3b73c4] text-white placeholder-blue-100/70 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-cyan-300 shadow-inner transition-all"
          />
        </div>

        <div className="flex justify-end pt-0.5">
          <button 
            type="button"
            onClick={() => router.push('/Login/ForgotPassword')}
            className="text-xs font-semibold text-gray-600 hover:text-blue-600 transition-colors"
          >
            Forget password?
          </button>
        </div>

        <button
          type="submit"
          className="w-full py-3.5 bg-[#0084ff] hover:bg-[#0073e6] active:scale-[0.98] text-white font-bold rounded-xl shadow-md transition-all duration-200 mt-2 text-sm"
        >
          Login
        </button>
      </form>

      <div className="text-center mt-6 text-xs text-gray-600 font-medium">
        Don't have an account?{' '}
        <button onClick={onSwitchMode} className="font-bold text-gray-900 hover:underline">
          Sign Up
        </button>
      </div>
    </>
  );
}
```

### 5.3 Update Other Components

Apply similar pattern to:
- SignUpForm
- Dashboard
- Createquiz
- Class components
- Achievement components
- Progress components
- Shop components

**Example pattern:**

```typescript
// Before (old JSON API)
const res = await fetch('/api/quizzes', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(quizData),
});

// After (NestJS API)
import { apiClient } from '@/app/lib/api-client';

const data = await apiClient.createQuiz(quizData);
```

### 5.4 Delete Old API Routes

```bash
# Delete all Next.js API routes
rm -rf app/api/auth
rm -rf app/api/quizzes
rm -rf app/api/classes
rm -rf app/api/achievements
rm -rf app/api/progress
rm -rf app/api/shop
```

---

## Phase 6: Testing & Deployment

### 6.1 Local Testing

```bash
# Start all services
docker-compose up -d

# Check logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Test API endpoints
curl http://localhost:3001/auth/login \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"identifier":"johndoe","password":"password123"}'

# Test frontend
open http://localhost:3000
```

### 6.2 Unit Testing (NestJS)

**Install dependencies:**

```bash
docker-compose exec backend pnpm add -D @nestjs/testing
```

**Example test:**

```typescript
// auth.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AuthService, PrismaService, JwtService],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
```

**Run tests:**

```bash
docker-compose exec backend pnpm test
```

### 6.3 E2E Testing

```bash
docker-compose exec backend pnpm add -D supertest @types/supertest

# Run E2E tests
docker-compose exec backend pnpm test:e2e
```

### 6.4 Production Dockerfile

**File:** `my-Quiz-R/Dockerfile.prod`

```dockerfile
FROM node:20-alpine AS builder

RUN npm install -g pnpm

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
COPY prisma ./prisma/

RUN pnpm install --frozen-lockfile

COPY . .

RUN pnpm prisma generate
RUN pnpm run build

# Production stage
FROM node:20-alpine AS runner

RUN npm install -g pnpm

WORKDIR /app

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/package.json ./

EXPOSE 3001

CMD ["pnpm", "run", "start:prod"]
```

### 6.5 Production Docker Compose

**File:** `docker-compose.prod.yml`

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    restart: always
    environment:
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: ${POSTGRES_DB}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - quizrush-network

  backend:
    build:
      context: ./my-Quiz-R
      dockerfile: Dockerfile.prod
    restart: always
    environment:
      DATABASE_URL: ${DATABASE_URL}
      JWT_SECRET: ${JWT_SECRET}
      PORT: 3001
    ports:
      - '3001:3001'
    depends_on:
      - postgres
    networks:
      - quizrush-network

  frontend:
    build:
      context: .
      dockerfile: Dockerfile.frontend.prod
    restart: always
    environment:
      NEXT_PUBLIC_API_URL: ${NEXT_PUBLIC_API_URL}
    ports:
      - '3000:3000'
    depends_on:
      - backend
    networks:
      - quizrush-network

volumes:
  postgres_data:

networks:
  quizrush-network:
```

### 6.6 Deployment Options

**Option 1: VPS (DigitalOcean, Linode)**

```bash
# On VPS
git clone https://github.com/your-repo/quizrush.git
cd quizrush
docker-compose -f docker-compose.prod.yml up -d
```

**Option 2: Railway**

1. Push code to GitHub
2. Create new project on Railway
3. Connect GitHub repo
4. Add PostgreSQL database
5. Deploy

**Option 3: Render**

1. Connect GitHub repo
2. Create PostgreSQL instance
3. Create Web Service (NestJS)
4. Create Web Service (Next.js)
5. Set environment variables

---

## Timeline & Checklist

### Week 1: Infrastructure Setup

- [ ] Day 1: Setup Docker Compose
- [ ] Day 1: Create Dockerfiles
- [ ] Day 1: Configure environment variables
- [ ] Day 2: Design complete Prisma schema
- [ ] Day 3: Review and test schema
- [ ] Day 3: Run initial migration

### Week 2: Data Migration

- [ ] Day 1: Write migration script for Users
- [ ] Day 1: Write migration script for Quizzes
- [ ] Day 2: Write migration script for Classes
- [ ] Day 2: Write migration script for Achievements
- [ ] Day 3: Test migration with sample data
- [ ] Day 3: Verify data integrity

### Week 3-4: NestJS API Development

- [ ] Day 1-2: Setup Prisma service
- [ ] Day 3-4: Implement Auth module (login, signup, JWT)
- [ ] Day 5-7: Implement Quizzes module (CRUD operations)
- [ ] Day 8-10: Implement Classes module
- [ ] Day 11-12: Implement Achievements module
- [ ] Day 13-14: Implement Progress & Shop modules

### Week 5: Frontend Integration

- [ ] Day 1: Create API client wrapper
- [ ] Day 2: Update Login & Signup components
- [ ] Day 3: Update Dashboard components
- [ ] Day 4: Update Quiz components
- [ ] Day 5: Update Class components
- [ ] Day 6: Update Achievement & Progress components
- [ ] Day 7: Delete old API routes

### Week 6: Testing & Deployment

- [ ] Day 1-2: Unit testing (NestJS)
- [ ] Day 3: E2E testing
- [ ] Day 4: Integration testing
- [ ] Day 5: Performance testing
- [ ] Day 6: Setup production environment
- [ ] Day 7: Deploy to production

---

## Quick Reference

### Common Commands

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f [service-name]

# Enter container shell
docker-compose exec backend sh

# Run Prisma commands
docker-compose exec backend pnpm prisma generate
docker-compose exec backend pnpm prisma migrate dev
docker-compose exec backend pnpm prisma studio

# Run migrations
docker-compose exec backend pnpm ts-node scripts/migrate-data.ts

# Run tests
docker-compose exec backend pnpm test
docker-compose exec backend pnpm test:e2e

# Rebuild containers
docker-compose up -d --build

# Remove all containers and volumes
docker-compose down -v
```

### Environment Variables Reference

**Backend (.env):**
```env
DATABASE_URL="postgresql://user:pass@postgres:5432/quizrush_db"
JWT_SECRET="change-this-in-production"
JWT_EXPIRES_IN="24h"
PORT=3001
```

**Frontend (.env.local):**
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### Troubleshooting

**Database connection failed:**
```bash
# Check if PostgreSQL is running
docker-compose ps postgres

# Check PostgreSQL logs
docker-compose logs postgres

# Restart PostgreSQL
docker-compose restart postgres
```

**Backend won't start:**
```bash
# Check backend logs
docker-compose logs backend

# Regenerate Prisma client
docker-compose exec backend pnpm prisma generate

# Rebuild backend
docker-compose up -d --build backend
```

**Migration failed:**
```bash
# Reset database (WARNING: deletes all data)
docker-compose exec backend pnpm prisma migrate reset

# Run migration again
docker-compose exec backend pnpm prisma migrate dev
```

---

## Conclusion

This migration guide provides a complete roadmap for transitioning QuizRush from JSON files to a production-ready stack with Docker, PostgreSQL, Prisma, and NestJS.

**Key Benefits:**
- ✅ Scalable database with PostgreSQL
- ✅ Type-safe queries with Prisma
- ✅ Modern REST API with NestJS
- ✅ Containerized deployment with Docker
- ✅ Proper authentication & security
- ✅ Easy local development setup

**Estimated Timeline:** 4-6 weeks

**Next Steps:**
1. Review this guide with your team
2. Setup local Docker environment
3. Start with Phase 1 (Infrastructure)
4. Follow the phases sequentially
5. Test thoroughly at each phase
6. Deploy to production

Good luck with your migration! 🚀

---

**Contact & Support:**
- GitHub: [QuizRush Repository]
- Documentation: [Internal Wiki]
- Team Lead: [Your Name]

**Last Updated:** 4 Desember 2026
