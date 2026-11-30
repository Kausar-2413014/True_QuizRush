import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import fs from 'fs';
import path from 'path';

export interface ClassItem {
  id: string;
  code: string;
  name: string;
  subject: string;
  schoolLevel: string;
  teacherName: string;
  teacherUsername: string;
  bannerTheme: 'cyan' | 'purple' | 'emerald' | 'amber';
  students: string[];
  createdAt: string;
}

function getFilePaths() {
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

async function getAuthenticatedUser(usersPath: string) {
  const cookieStore = await cookies();
  const sessionUsername = cookieStore.get('quizrush_session')?.value;
  if (!sessionUsername || !fs.existsSync(usersPath)) return null;

  const usersRaw = fs.readFileSync(usersPath, 'utf8');
  const users = usersRaw.trim() !== '' ? JSON.parse(usersRaw) : [];
  return users.find((u: any) => u.username === sessionUsername) || null;
}

function generateClassCode(existingClasses: ClassItem[]): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  do {
    code = Array.from({ length: 6 }, () =>
      chars.charAt(Math.floor(Math.random() * chars.length))
    ).join('');
  } while (existingClasses.some((c) => c.code === code));
  return code;
}

// GET: Ambil semua kelas yang dibuat atau diikuti oleh user saat ini
export async function GET() {
  try {
    const { usersPath, classesPath } = getFilePaths();
    const currentUser = await getAuthenticatedUser(usersPath);

    if (!currentUser) {
      return NextResponse.json({ error: 'Sesi tidak valid' }, { status: 401 });
    }

    const classesRaw = fs.readFileSync(classesPath, 'utf8');
    const allClasses: ClassItem[] = classesRaw.trim() !== '' ? JSON.parse(classesRaw) : [];

    const myClasses = allClasses.filter(
      (cls) =>
        cls.teacherUsername === currentUser.username ||
        cls.students.includes(currentUser.username)
    );

    return NextResponse.json({ classes: myClasses }, { status: 200 });
  } catch (error) {
    console.error('Error GET classes:', error);
    return NextResponse.json({ error: 'Gagal memuat daftar kelas' }, { status: 500 });
  }
}

// POST: Buat Kelas Baru (Khusus Teacher) atau Gabung Kelas (Teacher & Student)
export async function POST(request: Request) {
  try {
    const { usersPath, classesPath } = getFilePaths();
    const currentUser = await getAuthenticatedUser(usersPath);

    if (!currentUser) {
      return NextResponse.json({ error: 'Silakan login terlebih dahulu' }, { status: 401 });
    }

    const body = await request.json();
    const { action } = body;

    const classesRaw = fs.readFileSync(classesPath, 'utf8');
    const allClasses: ClassItem[] = classesRaw.trim() !== '' ? JSON.parse(classesRaw) : [];

    // AKSI 1: BUAT KELAS (Hanya Teacher)
    if (action === 'create') {
      if (currentUser.role !== 'Teacher') {
        return NextResponse.json(
          { error: 'Akses ditolak: Hanya role Teacher yang dapat membuat kelas.' },
          { status: 403 }
        );
      }

      const { name, subject, schoolLevel, bannerTheme } = body;
      if (!name?.trim() || !subject?.trim()) {
        return NextResponse.json(
          { error: 'Nama kelas dan mata pelajaran wajib diisi.' },
          { status: 400 }
        );
      }

      const newClass: ClassItem = {
        id: `cls_${Date.now()}`,
        code: generateClassCode(allClasses),
        name: name.trim(),
        subject: subject.trim(),
        schoolLevel: schoolLevel || currentUser.schoolLevel || 'SMP',
        teacherName: currentUser.name,
        teacherUsername: currentUser.username,
        bannerTheme: bannerTheme || 'cyan',
        students: [],
        createdAt: new Date().toISOString(),
      };

      allClasses.unshift(newClass);
      fs.writeFileSync(classesPath, JSON.stringify(allClasses, null, 2));

      return NextResponse.json(
        { message: 'Kelas berhasil dibuat!', classItem: newClass },
        { status: 201 }
      );
    }

    // AKSI 2: GABUNG KELAS (Teacher & Student)
    if (action === 'join') {
      const inputCode = String(body.code || '').trim().toUpperCase();
      if (!inputCode) {
        return NextResponse.json({ error: 'Masukkan kode kelas terlebih dahulu.' }, { status: 400 });
      }

      const targetIndex = allClasses.findIndex((c) => c.code === inputCode);
      if (targetIndex === -1) {
        return NextResponse.json(
          { error: 'Kode kelas tidak ditemukan. Periksa kembali kode dari gurumu.' },
          { status: 404 }
        );
      }

      const targetClass = allClasses[targetIndex];

      if (targetClass.teacherUsername === currentUser.username) {
        return NextResponse.json(
          { error: 'Kamu adalah pengajar (Teacher) di kelas ini.' },
          { status: 400 }
        );
      }

      if (targetClass.students.includes(currentUser.username)) {
        return NextResponse.json(
          { error: 'Kamu sudah tergabung di dalam kelas ini.' },
          { status: 400 }
        );
      }

      targetClass.students.push(currentUser.username);
      allClasses[targetIndex] = targetClass;
      fs.writeFileSync(classesPath, JSON.stringify(allClasses, null, 2));

      return NextResponse.json(
        { message: `Berhasil bergabung ke kelas ${targetClass.name}!`, classItem: targetClass },
        { status: 200 }
      );
    }

    return NextResponse.json({ error: 'Aksi tidak dikenali' }, { status: 400 });
  } catch (error) {
    console.error('Error POST classes:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan pada server' }, { status: 500 });
  }
}