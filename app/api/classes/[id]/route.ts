import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import fs from 'fs';
import path from 'path';
import { ClassItem } from '../route';

export type ContentType = 'Materi' | 'Tugas' | 'Ulangan' | 'Pengumuman';

export interface AttachmentFile {
  url: string;
  name: string;
  type: string;
  size?: number;
}

export interface StudentSubmission {
  studentUsername: string;
  studentName: string;
  files: AttachmentFile[];
  note?: string;
  submittedAt: string;
  isLate?: boolean;
  status: 'submitted' | 'accepted' | 'returned';
  grade?: number;
  feedback?: string;
  gradedAt?: string;
  returnedAt?: string;
}

export interface ClassContentItem {
  id: string;
  classId: string;
  type: ContentType;
  title: string;
  description: string;
  authorName: string;
  authorUsername: string;
  createdAt: string;
  dueDate?: string;
  dueTime?: string;
  allowLateSubmission?: boolean;
  linkUrl?: string;
  attachmentNote?: string;
  fileUrl?: string;
  fileName?: string;
  fileType?: string;
  attachments?: AttachmentFile[];
  submissions?: StudentSubmission[];
}

interface StoredUser {
  username: string;
  name: string;
  role: string;
  schoolLevel?: string;
}

function getDataPaths() {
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

async function saveUploadedFile(
  file: File,
  subFolder: 'classes' | 'submissions'
): Promise<AttachmentFile> {
  const uploadDir = path.join(process.cwd(), 'public', 'uploads', subFolder);
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const safeOriginalName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const uniqueName = `${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 7)}-${safeOriginalName}`;
  const fullPath = path.join(uploadDir, uniqueName);

  fs.writeFileSync(fullPath, buffer);

  return {
    url: `/uploads/${subFolder}/${uniqueName}`,
    name: file.name,
    type: file.type || 'application/octet-stream',
    size: file.size,
  };
}

function checkIsLate(dueDate?: string, dueTime?: string): boolean {
  if (!dueDate) return false;
  const timePart = dueTime && dueTime.trim() !== '' ? dueTime.trim() : '23:59';
  const deadline = new Date(`${dueDate}T${timePart}:00`);
  if (Number.isNaN(deadline.getTime())) return false;
  return new Date() > deadline;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: classId } = await context.params;
    const { usersPath, classesPath, contentsPath } = getDataPaths();

    const allClasses = readJsonSafe<ClassItem>(classesPath);
    const classItem = allClasses.find((c: ClassItem) => c.id === classId);

    if (!classItem) {
      return NextResponse.json(
        { error: 'Kelas tidak ditemukan' },
        { status: 404 }
      );
    }

    const allUsers = readJsonSafe<StoredUser>(usersPath);
    const studentUsernames: string[] = Array.isArray(classItem.students)
      ? classItem.students
      : [];

    const enrolledStudents = allUsers
      .filter((u: StoredUser) => studentUsernames.includes(u.username))
      .map((u: StoredUser) => ({
        username: u.username,
        name: u.name,
        schoolLevel: u.schoolLevel || 'SMP',
      }));

    const allContents = readJsonSafe<ClassContentItem>(contentsPath);
    const contents = allContents
      .filter((item: ClassContentItem) => item.classId === classId)
      .sort(
        (a: ClassContentItem, b: ClassContentItem) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

    return NextResponse.json(
      {
        classItem,
        enrolledStudents,
        contents,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error GET class detail:', error);
    return NextResponse.json(
      { error: 'Gagal memuat detail kelas' },
      { status: 500 }
    );
  }
}

// POST: Membuat Materi, Tugas, Ulangan, atau Pengumuman (maksimal 10 file)
export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: classId } = await context.params;
    const { usersPath, contentsPath } = getDataPaths();
    const sessionUser = await getSessionUser(usersPath);

    const formData = await request.formData();
    const type = (formData.get('type') as ContentType) || 'Pengumuman';
    const title = ((formData.get('title') as string) || '').trim();
    const description = ((formData.get('description') as string) || '').trim();
    const dueDate = ((formData.get('dueDate') as string) || '').trim();
    const dueTime = ((formData.get('dueTime') as string) || '').trim();
    const allowLateRaw = formData.get('allowLateSubmission') as string | null;
    const allowLateSubmission = allowLateRaw === 'true';
    const linkUrl = ((formData.get('linkUrl') as string) || '').trim();

    const authorName =
      sessionUser?.name ||
      ((formData.get('authorName') as string) || 'Pengguna').trim();
    const authorUsername =
      sessionUser?.username ||
      ((formData.get('authorUsername') as string) || 'unknown').trim();

    if (!description) {
      return NextResponse.json(
        { error: 'Deskripsi atau isi postingan wajib diisi.' },
        { status: 400 }
      );
    }

    if (type !== 'Pengumuman' && !title) {
      return NextResponse.json(
        { error: `Judul ${type} wajib diisi.` },
        { status: 400 }
      );
    }

    const rawFiles = [
      ...formData.getAll('files'),
      ...formData.getAll('file'),
    ].filter((entry): entry is File => entry instanceof File && entry.size > 0);

    if (rawFiles.length > 10) {
      return NextResponse.json(
        { error: 'Maksimal 10 file yang dapat dilampirkan.' },
        { status: 400 }
      );
    }

    const savedAttachments: AttachmentFile[] = [];
    for (const file of rawFiles) {
      const saved = await saveUploadedFile(file, 'classes');
      savedAttachments.push(saved);
    }

    const isTaskOrExam = type === 'Tugas' || type === 'Ulangan';

    const newItem: ClassContentItem = {
      id: `cnt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      classId,
      type,
      title: type === 'Pengumuman' ? 'Pengumuman Kelas' : title,
      description,
      authorName,
      authorUsername,
      createdAt: new Date().toISOString(),
      ...(dueDate ? { dueDate } : {}),
      ...(dueDate && dueTime ? { dueTime } : {}),
      ...(isTaskOrExam ? { allowLateSubmission } : {}),
      ...(linkUrl ? { linkUrl } : {}),
      ...(savedAttachments.length > 0
        ? {
            attachments: savedAttachments,
            fileUrl: savedAttachments[0].url,
            fileName: savedAttachments[0].name,
            fileType: savedAttachments[0].type,
          }
        : {}),
      ...(isTaskOrExam ? { submissions: [] } : {}),
    };

    const allContents = readJsonSafe<ClassContentItem>(contentsPath);
    allContents.unshift(newItem);
    fs.writeFileSync(contentsPath, JSON.stringify(allContents, null, 2));

    return NextResponse.json({ item: newItem }, { status: 201 });
  } catch (error) {
    console.error('Error POST class content:', error);
    return NextResponse.json(
      { error: 'Gagal menyimpan konten kelas' },
      { status: 500 }
    );
  }
}

// PATCH: Pengumpulan Siswa, Penilaian Guru (Accepted), & Pengembalian Tugas (Returned)
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: classId } = await context.params;
    const { usersPath, contentsPath } = getDataPaths();
    const sessionUser = await getSessionUser(usersPath);

    const contentTypeHeader = request.headers.get('content-type') || '';
    const allContents = readJsonSafe<ClassContentItem>(contentsPath);

    // 1. Siswa Mengumpulkan atau Mengubah Pengumpulan Tugas
    if (contentTypeHeader.includes('multipart/form-data')) {
      const formData = await request.formData();
      const action = formData.get('action') as string;

      if (action !== 'submit_assignment') {
        return NextResponse.json(
          { error: 'Aksi form tidak dikenal' },
          { status: 400 }
        );
      }

      const contentId = (formData.get('contentId') as string) || '';
      const note = ((formData.get('note') as string) || '').trim();
      const studentUsername =
        sessionUser?.username ||
        ((formData.get('studentUsername') as string) || '').trim();
      const studentName =
        sessionUser?.name ||
        ((formData.get('studentName') as string) || 'Siswa').trim();

      const itemIndex = allContents.findIndex(
        (c: ClassContentItem) => c.id === contentId && c.classId === classId
      );
      if (itemIndex === -1) {
        return NextResponse.json(
          { error: 'Tugas atau ulangan tidak ditemukan.' },
          { status: 404 }
        );
      }

      const targetItem = allContents[itemIndex];
      const submissions: StudentSubmission[] = Array.isArray(
        targetItem.submissions
      )
        ? [...targetItem.submissions]
        : [];

      const existingSubIndex = submissions.findIndex(
        (s: StudentSubmission) => s.studentUsername === studentUsername
      );
      const existingSub =
        existingSubIndex !== -1 ? submissions[existingSubIndex] : undefined;

      const isPastDeadline = checkIsLate(
        targetItem.dueDate,
        targetItem.dueTime
      );

      // Validasi Status & Tenggat Waktu
      if (existingSub?.status === 'accepted') {
        return NextResponse.json(
          { error: 'Tugas yang sudah diterima (Accepted) tidak dapat diubah.' },
          { status: 403 }
        );
      }

      // Jika sudah lewat deadline dan tugas bukan berstatus 'returned'
      if (isPastDeadline && existingSub?.status !== 'returned') {
        if (existingSub) {
          return NextResponse.json(
            {
              error:
                'Tenggat waktu telah berakhir. Pengumpulan yang sudah dikirim tidak dapat diubah lagi.',
            },
            { status: 403 }
          );
        }
        if (!targetItem.allowLateSubmission) {
          return NextResponse.json(
            {
              error:
                'Batas waktu pengumpulan telah berakhir dan guru tidak mengizinkan pengumpulan setelah deadline.',
            },
            { status: 403 }
          );
        }
      }

      const uploadedFiles = formData
        .getAll('files')
        .filter((f): f is File => f instanceof File && f.size > 0);

      const keepFilesRaw = (formData.get('keepFiles') as string) || '[]';
      let keptFiles: AttachmentFile[] = [];
      try {
        keptFiles = JSON.parse(keepFilesRaw) as AttachmentFile[];
      } catch {
        keptFiles = [];
      }

      if (uploadedFiles.length === 0 && keptFiles.length === 0) {
        return NextResponse.json(
          { error: 'Pilih minimal 1 file untuk dikumpulkan.' },
          { status: 400 }
        );
      }

      const newlySavedFiles: AttachmentFile[] = [];
      for (const file of uploadedFiles) {
        const saved = await saveUploadedFile(file, 'submissions');
        newlySavedFiles.push(saved);
      }

      const combinedFiles = [...keptFiles, ...newlySavedFiles];

      const newSubmission: StudentSubmission = {
        studentUsername,
        studentName,
        files: combinedFiles,
        ...(note ? { note } : {}),
        submittedAt: new Date().toISOString(),
        isLate: isPastDeadline,
        status: 'submitted',
        // Pertahankan catatan feedback sebelumnya sebagai referensi jika ini adalah revisi
        ...(existingSub?.feedback ? { feedback: existingSub.feedback } : {}),
      };

      if (existingSubIndex !== -1) {
        submissions[existingSubIndex] = newSubmission;
      } else {
        submissions.push(newSubmission);
      }

      allContents[itemIndex] = {
        ...targetItem,
        submissions,
      };

      fs.writeFileSync(contentsPath, JSON.stringify(allContents, null, 2));
      return NextResponse.json(
        {
          message:
            existingSub?.status === 'returned'
              ? 'Revisi tugas berhasil dikirim ulang!'
              : existingSub
              ? 'Pengumpulan tugas berhasil diperbarui!'
              : 'Tugas berhasil dikumpulkan!',
          item: allContents[itemIndex],
        },
        { status: 200 }
      );
    }

    // 2. Aksi Guru: Menilai ('grade_submission') atau Mengembalikan ('return_submission')
    const body = await request.json();
    const { action, contentId, studentUsername, grade, feedback } = body;

    const itemIndex = allContents.findIndex(
      (c: ClassContentItem) => c.id === contentId && c.classId === classId
    );
    if (itemIndex === -1) {
      return NextResponse.json(
        { error: 'Konten tugas tidak ditemukan.' },
        { status: 404 }
      );
    }

    const targetItem = allContents[itemIndex];
    const submissions: StudentSubmission[] = Array.isArray(
      targetItem.submissions
    )
      ? [...targetItem.submissions]
      : [];

    const subIndex = submissions.findIndex(
      (s: StudentSubmission) => s.studentUsername === studentUsername
    );
    if (subIndex === -1) {
      return NextResponse.json(
        { error: 'Data pengumpulan siswa tidak ditemukan.' },
        { status: 404 }
      );
    }

    if (action === 'grade_submission') {
      const numericGrade = Number(grade);
      if (Number.isNaN(numericGrade) || numericGrade < 0 || numericGrade > 100) {
        return NextResponse.json(
          { error: 'Nilai harus berupa angka antara 0 sampai 100.' },
          { status: 400 }
        );
      }

      submissions[subIndex] = {
        ...submissions[subIndex],
        status: 'accepted',
        grade: numericGrade,
        feedback: typeof feedback === 'string' ? feedback.trim() : '',
        gradedAt: new Date().toISOString(),
      };

      allContents[itemIndex] = {
        ...targetItem,
        submissions,
      };

      fs.writeFileSync(contentsPath, JSON.stringify(allContents, null, 2));
      return NextResponse.json(
        {
          message: 'Tugas diterima (Accepted) dan nilai berhasil disimpan!',
          item: allContents[itemIndex],
        },
        { status: 200 }
      );
    }

    if (action === 'return_submission') {
      const reason = typeof feedback === 'string' ? feedback.trim() : '';
      if (!reason) {
        return NextResponse.json(
          {
            error:
              'Tuliskan alasan atau catatan ketidaksesuaian sebelum mengembalikan tugas siswa.',
          },
          { status: 400 }
        );
      }

      const updatedSub: StudentSubmission = {
        ...submissions[subIndex],
        status: 'returned',
        feedback: reason,
        returnedAt: new Date().toISOString(),
      };
      delete updatedSub.grade;
      delete updatedSub.gradedAt;

      submissions[subIndex] = updatedSub;
      allContents[itemIndex] = {
        ...targetItem,
        submissions,
      };

      fs.writeFileSync(contentsPath, JSON.stringify(allContents, null, 2));
      return NextResponse.json(
        {
          message:
            'Tugas berhasil dikembalikan (Returned) ke siswa untuk diperbaiki.',
          item: allContents[itemIndex],
        },
        { status: 200 }
      );
    }

    return NextResponse.json({ error: 'Aksi tidak valid' }, { status: 400 });
  } catch (error) {
    console.error('Error PATCH class content:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memproses permintaan' },
      { status: 500 }
    );
  }
}