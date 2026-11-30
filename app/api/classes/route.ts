import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import fs from 'fs';
import path from 'path';

export interface ClassItem {
  id: string;
  name: string;
  subject: string;
  schoolLevel: string;
  code: string;
  teacherName: string;
  teacherUsername: string;
  bannerTheme: 'cyan' | 'purple' | 'emerald' | 'amber';
  students: string[];
  createdAt: string;
}

interface StoredUser {
  username: string;
  name: string;
  role: string;
  schoolLevel?: string;
}

function getPaths() {
  const dataDir = path.join(process.cwd(), 'data');
  const usersPath = path.join(dataDir, 'users.json');
  const classesPath = path.join(dataDir, 'classes.json');

  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(classesPath)) {
    fs.writeFileSync(classesPath, '[]', 'utf8');
  }

  return { usersPath, classesPath };
}

function readJsonSafe<T>(filePath: string): T[] {
  if (!fs.existsSync(filePath)) return [];
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    return raw.trim() !== '' ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

async function getSessionUser(usersPath: string): Promise<StoredUser | null> {
  const cookieStore = await cookies();
  const sessionUsername = cookieStore.get('quizrush_session')?.value;
  if (!sessionUsername) return null;

  const users = readJsonSafe<StoredUser>(usersPath);
  return users.find((u: StoredUser) => u.username === sessionUsername) || null;
}

function generateClassCode(existingCodes: string[]): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  do {
    code = Array.from({ length: 6 }, () =>
      chars.charAt(Math.floor(Math.random() * chars.length))
    ).join('');
  } while (existingCodes.includes(code));
  return code;
}

export async function GET() {
  try {
    const { usersPath, classesPath } = getPaths();
    const currentUser = await getSessionUser(usersPath);

    if (!currentUser) {
      return NextResponse.json(
        { error: 'Silakan login terlebih dahulu' },
        { status: 401 }
      );
    }

    const allClasses = readJsonSafe<ClassItem>(classesPath);
    const userClasses = allClasses.filter(
      (cls: ClassItem) =>
        cls.teacherUsername === currentUser.username ||
        (Array.isArray(cls.students) &&
          cls.students.includes(currentUser.username))
    );

    return NextResponse.json({ classes: userClasses }, { status: 200 });
  } catch (error) {
    console.error('Error GET classes:', error);
    return NextResponse.json(
      { error: 'Gagal memuat daftar kelas' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const { usersPath, classesPath } = getPaths();
    const currentUser = await getSessionUser(usersPath);

    if (!currentUser) {
      return NextResponse.json(
        { error: 'Silakan login terlebih dahulu' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const allClasses = readJsonSafe<ClassItem>(classesPath);

    // Mode Gabung Kelas (Join)
    if (body.action === 'join' || (body.code && !body.name)) {
      const inputCode = String(body.code || '')
        .trim()
        .toUpperCase();

      if (!inputCode) {
        return NextResponse.json(
          { error: 'Kode kelas wajib diisi.' },
          { status: 400 }
        );
      }

      const targetIndex = allClasses.findIndex(
        (c: ClassItem) => c.code.toUpperCase() === inputCode
      );

      if (targetIndex === -1) {
        return NextResponse.json(
          { error: 'Kode kelas tidak ditemukan.' },
          { status: 404 }
        );
      }

      const targetClass = allClasses[targetIndex];

      if (targetClass.teacherUsername === currentUser.username) {
        return NextResponse.json(
          { error: 'Anda adalah pengajar di kelas ini.' },
          { status: 400 }
        );
      }

      const students = Array.isArray(targetClass.students)
        ? targetClass.students
        : [];

      if (students.includes(currentUser.username)) {
        return NextResponse.json(
          { error: 'Anda sudah tergabung di kelas ini.' },
          { status: 400 }
        );
      }

      targetClass.students = [...students, currentUser.username];
      allClasses[targetIndex] = targetClass;
      fs.writeFileSync(classesPath, JSON.stringify(allClasses, null, 2));

      return NextResponse.json(
        {
          message: `Berhasil bergabung ke kelas ${targetClass.name}!`,
          classItem: targetClass,
        },
        { status: 200 }
      );
    }

    // Mode Buat Kelas Baru (Khusus Teacher)
    if (currentUser.role !== 'Teacher') {
      return NextResponse.json(
        { error: 'Hanya Teacher yang dapat membuat kelas baru.' },
        { status: 403 }
      );
    }

    const name = String(body.name || '').trim();
    const subject = String(body.subject || '').trim();
    const schoolLevel = String(
      body.schoolLevel || currentUser.schoolLevel || 'SMP'
    ).trim();
    const validThemes: ClassItem['bannerTheme'][] = [
      'cyan',
      'purple',
      'emerald',
      'amber',
    ];
    const bannerTheme: ClassItem['bannerTheme'] = validThemes.includes(
      body.bannerTheme
    )
      ? body.bannerTheme
      : 'cyan';

    if (!name || !subject) {
      return NextResponse.json(
        { error: 'Nama kelas dan mata pelajaran wajib diisi.' },
        { status: 400 }
      );
    }

    const newClass: ClassItem = {
      id: `cls_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name,
      subject,
      schoolLevel,
      code: generateClassCode(allClasses.map((c: ClassItem) => c.code)),
      teacherName: currentUser.name,
      teacherUsername: currentUser.username,
      bannerTheme,
      students: [],
      createdAt: new Date().toISOString(),
    };

    allClasses.unshift(newClass);
    fs.writeFileSync(classesPath, JSON.stringify(allClasses, null, 2));

    return NextResponse.json(
      {
        message: 'Kelas berhasil dibuat!',
        classItem: newClass,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error POST classes:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memproses kelas' },
      { status: 500 }
    );
  }
}