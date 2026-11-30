import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import fs from 'fs';
import path from 'path';
import { ClassItem } from '../route';

export type ContentType = 'Pengumuman' | 'Materi' | 'Tugas' | 'Ulangan';

export interface ClassContentItem {
  id: string;
  classId: string;
  type: ContentType;
  title: string;
  description: string;
  dueDate?: string;
  attachmentNote?: string;
  authorName: string;
  authorUsername: string;
  authorRole: string;
  createdAt: string;
}

function getPaths() {
  const dataDir = path.join(process.cwd(), 'data');
  const usersPath = path.join(dataDir, 'users.json');
  const classesPath = path.join(dataDir, 'classes.json');
  const contentsPath = path.join(dataDir, 'class_contents.json');

  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(contentsPath)) {
    fs.writeFileSync(contentsPath, '[]', 'utf8');
  }

  return { usersPath, classesPath, contentsPath };
}

async function getCurrentUser(usersPath: string) {
  const cookieStore = await cookies();
  const sessionUsername = cookieStore.get('quizrush_session')?.value;
  if (!sessionUsername || !fs.existsSync(usersPath)) return null;

  const usersRaw = fs.readFileSync(usersPath, 'utf8');
  const users = usersRaw.trim() !== '' ? JSON.parse(usersRaw) : [];
  return users.find((u: any) => u.username === sessionUsername) || null;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { usersPath, classesPath, contentsPath } = getPaths();
    const currentUser = await getCurrentUser(usersPath);

    if (!currentUser) {
      return NextResponse.json({ error: 'Silakan login terlebih dahulu' }, { status: 401 });
    }

    if (!fs.existsSync(classesPath)) {
      return NextResponse.json({ error: 'Data kelas tidak ditemukan' }, { status: 404 });
    }

    const classesRaw = fs.readFileSync(classesPath, 'utf8');
    const allClasses: ClassItem[] = classesRaw.trim() !== '' ? JSON.parse(classesRaw) : [];
    const classItem = allClasses.find((c) => c.id === id);

    if (!classItem) {
      return NextResponse.json({ error: 'Kelas tidak ditemukan' }, { status: 404 });
    }

    // Pastikan user adalah pengajar atau siswa yang terdaftar di kelas ini
    const isMember =
      classItem.teacherUsername === currentUser.username ||
      classItem.students.includes(currentUser.username);

    if (!isMember) {
      return NextResponse.json({ error: 'Kamu tidak terdaftar di kelas ini' }, { status: 403 });
    }

    // Ambil nama lengkap siswa dari users.json untuk tab "Orang"
    const usersRaw = fs.readFileSync(usersPath, 'utf8');
    const allUsers = usersRaw.trim() !== '' ? JSON.parse(usersRaw) : [];
    const enrolledStudents = classItem.students.map((uname) => {
      const found = allUsers.find((u: any) => u.username === uname);
      return {
        username: uname,
        name: found ? found.name : uname,
        schoolLevel: found ? found.schoolLevel : classItem.schoolLevel,
      };
    });

    // Ambil seluruh konten (Pengumuman, Materi, Tugas, Ulangan) milik kelas ini
    const contentsRaw = fs.readFileSync(contentsPath, 'utf8');
    const allContents: ClassContentItem[] = contentsRaw.trim() !== '' ? JSON.parse(contentsRaw) : [];
    const classContents = allContents.filter((item) => item.classId === id);

    return NextResponse.json(
      {
        classItem,
        enrolledStudents,
        contents: classContents,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error GET class detail:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan pada server' }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { usersPath, classesPath, contentsPath } = getPaths();
    const currentUser = await getCurrentUser(usersPath);

    if (!currentUser) {
      return NextResponse.json({ error: 'Silakan login terlebih dahulu' }, { status: 401 });
    }

    const body = await request.json();
    const { type, title, description, dueDate, attachmentNote } = body as {
      type: ContentType;
      title: string;
      description: string;
      dueDate?: string;
      attachmentNote?: string;
    };

    // Validasi ketat: Hanya Teacher yang dapat membuat Materi, Tugas, dan Ulangan
    if (type !== 'Pengumuman' && currentUser.role !== 'Teacher') {
      return NextResponse.json(
        { error: 'Akses ditolak: Hanya Guru (Teacher) yang dapat membuat Materi, Tugas, dan Ulangan.' },
        { status: 403 }
      );
    }

    if (!description?.trim() && !title?.trim()) {
      return NextResponse.json({ error: 'Judul atau isi konten wajib diisi.' }, { status: 400 });
    }

    const classesRaw = fs.readFileSync(classesPath, 'utf8');
    const allClasses: ClassItem[] = classesRaw.trim() !== '' ? JSON.parse(classesRaw) : [];
    const classItem = allClasses.find((c) => c.id === id);

    if (!classItem) {
      return NextResponse.json({ error: 'Kelas tidak ditemukan' }, { status: 404 });
    }

    // Jika bukan Pengumuman, pastikan pembuat adalah guru pemilik kelas
    if (type !== 'Pengumuman' && classItem.teacherUsername !== currentUser.username) {
      return NextResponse.json(
        { error: 'Hanya pengajar kelas ini yang dapat menambahkan Materi, Tugas, atau Ulangan.' },
        { status: 403 }
      );
    }

    const newItem: ClassContentItem = {
      id: `cnt_${Date.now()}`,
      classId: id,
      type: type || 'Pengumuman',
      title: title?.trim() || (type === 'Pengumuman' ? 'Pengumuman Kelas' : 'Tanpa Judul'),
      description: description?.trim() || '',
      dueDate: dueDate || undefined,
      attachmentNote: attachmentNote?.trim() || undefined,
      authorName: currentUser.name,
      authorUsername: currentUser.username,
      authorRole: currentUser.role,
      createdAt: new Date().toISOString(),
    };

    const contentsRaw = fs.readFileSync(contentsPath, 'utf8');
    const allContents: ClassContentItem[] = contentsRaw.trim() !== '' ? JSON.parse(contentsRaw) : [];
    allContents.unshift(newItem);

    fs.writeFileSync(contentsPath, JSON.stringify(allContents, null, 2));

    return NextResponse.json(
      { message: `${newItem.type} berhasil diposting!`, item: newItem },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error POST class content:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan pada server' }, { status: 500 });
  }
}