import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export type ContentType = 'Materi' | 'Tugas' | 'Ulangan' | 'Pengumuman';

export interface AttachmentFile {
  name: string;
  url: string;
  type: string;
  size?: number;
}

export interface ClassComment {
  id: string;
  authorUsername: string;
  authorName: string;
  authorRole: string;
  message: string;
  createdAt: string;
}

export interface PrivateComment {
  id: string;
  studentUsername: string;
  senderUsername: string;
  senderName: string;
  senderRole: string;
  message: string;
  createdAt: string;
}

export interface QuizSubmissionResult {
  quizCode: string;
  quizTitle: string;
  correctCount: number;
  totalQuestions: number;
  score: number;
}

export interface StudentSubmission {
  studentUsername: string;
  studentName: string;
  files: AttachmentFile[];
  note?: string;
  submittedAt: string;
  isLate?: boolean;
  status: 'submitted' | 'accepted' | 'returned' | 'unsubmitted';
  grade?: number;
  feedback?: string;
  gradedAt?: string;
  quizResult?: QuizSubmissionResult;
}

export interface ClassContentItem {
  id: string;
  classId: string;
  type: ContentType;
  title: string;
  description: string;
  authorUsername: string;
  authorName: string;
  createdAt: string;
  dueDate?: string;
  dueTime?: string;
  allowLateSubmission?: boolean;
  linkUrl?: string;
  attachments?: AttachmentFile[];
  submissions?: StudentSubmission[];
  classComments?: ClassComment[];
  privateComments?: PrivateComment[];
  // Integrasi Quiz Ulangan & Publikasi Nilai
  linkedQuizCode?: string;
  linkedQuizTitle?: string;
  isGradePublished?: boolean;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const CLASSES_FILE = path.join(DATA_DIR, 'classes.json');
const CONTENTS_FILE = path.join(DATA_DIR, 'class_contents.json');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads', 'class');

function ensureStorage() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  if (!fs.existsSync(CLASSES_FILE)) fs.writeFileSync(CLASSES_FILE, '[]', 'utf-8');
  if (!fs.existsSync(CONTENTS_FILE)) fs.writeFileSync(CONTENTS_FILE, '[]', 'utf-8');
}

function readJson<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf-8')) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(filePath: string, data: T) {
  ensureStorage();
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

async function saveUploadedFiles(files: File[]): Promise<AttachmentFile[]> {
  ensureStorage();
  const saved: AttachmentFile[] = [];

  for (const file of files) {
    if (!file || typeof file.arrayBuffer !== 'function' || file.size === 0) {
      continue;
    }
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const safeName = `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 6)}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const destPath = path.join(UPLOAD_DIR, safeName);
    fs.writeFileSync(destPath, buffer);

    saved.push({
      name: file.name,
      url: `/uploads/class/${safeName}`,
      type: file.type || 'application/octet-stream',
      size: file.size,
    });
  }

  return saved;
}

interface StoredClassItem {
  id: string;
  name: string;
  subject: string;
  schoolLevel: string;
  code: string;
  teacherName: string;
  teacherUsername: string;
  bannerTheme: string;
  students?: string[];
  createdAt: string;
}

interface StoredUser {
  username: string;
  name?: string;
  schoolLevel?: string;
}

async function parsePatchPayload(req: NextRequest): Promise<{
  body: Record<string, unknown>;
  uploadedFiles: File[];
}> {
  const contentType = req.headers.get('content-type') || '';

  if (contentType.includes('multipart/form-data')) {
    const formData = await req.formData();
    const body: Record<string, unknown> = {};
    const uploadedFiles: File[] = [];

    for (const [key, value] of formData.entries()) {
      if (value instanceof File) {
        if (value.size > 0) {
          uploadedFiles.push(value);
        }
      } else {
        body[key] = value;
      }
    }

    return { body, uploadedFiles };
  }

  const body = await req.json();
  return { body, uploadedFiles: [] };
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  ensureStorage();
  const { id } = await context.params;

  const classes = readJson<StoredClassItem[]>(CLASSES_FILE, []);
  const classItem = classes.find((c) => c.id === id);

  if (!classItem) {
    return NextResponse.json({ error: 'Kelas tidak ditemukan' }, { status: 404 });
  }

  const allContents = readJson<ClassContentItem[]>(CONTENTS_FILE, []);
  const contents = allContents
    .filter((item) => item.classId === id)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

  const users = readJson<StoredUser[]>(USERS_FILE, []);
  const enrolledStudents = (classItem.students || []).map((uname: string) => {
    const found = users.find((u) => u.username === uname);
    return {
      username: uname,
      name: found?.name || uname,
      schoolLevel: found?.schoolLevel || '-',
    };
  });

  return NextResponse.json({ classItem, contents, enrolledStudents });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  ensureStorage();
  const { id } = await context.params;
  const formData = await req.formData();

  const type = (formData.get('type') as ContentType) || 'Materi';
  const title = String(formData.get('title') || '').trim();
  const description = String(formData.get('description') || '').trim();
  const authorName = String(formData.get('authorName') || 'Pengajar');
  const authorUsername = String(formData.get('authorUsername') || '');
  const dueDate = String(formData.get('dueDate') || '').trim() || undefined;
  const dueTime = String(formData.get('dueTime') || '').trim() || undefined;
  const allowLateSubmission =
    String(formData.get('allowLateSubmission') || 'false') === 'true';
  const linkUrl = String(formData.get('linkUrl') || '').trim() || undefined;

  // Data Quiz Ulangan tertaut
  const linkedQuizCode =
    String(formData.get('linkedQuizCode') || '').trim() || undefined;
  const linkedQuizTitle =
    String(formData.get('linkedQuizTitle') || '').trim() || undefined;
  const isGradePublished =
    String(formData.get('isGradePublished') || 'false') === 'true';

  const uploadedFiles = formData.getAll('files') as File[];
  const attachments = await saveUploadedFiles(uploadedFiles);

  const newItem: ClassContentItem = {
    id: `cnt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    classId: id,
    type,
    title: type === 'Pengumuman' ? 'Pengumuman' : title,
    description,
    authorUsername,
    authorName,
    createdAt: new Date().toISOString(),
    dueDate,
    dueTime,
    allowLateSubmission,
    linkUrl,
    attachments,
    submissions: [],
    classComments: [],
    privateComments: [],
    ...(type === 'Ulangan' && linkedQuizCode
      ? {
          linkedQuizCode,
          linkedQuizTitle,
          isGradePublished,
        }
      : {}),
  };

  const allContents = readJson<ClassContentItem[]>(CONTENTS_FILE, []);
  allContents.push(newItem);
  writeJson(CONTENTS_FILE, allContents);

  return NextResponse.json({
    message: `${type} berhasil diposting!`,
    item: newItem,
  });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    ensureStorage();
    const { id } = await context.params;
    const { body, uploadedFiles } = await parsePatchPayload(req);
    const { action, contentId } = body;

    const allContents = readJson<ClassContentItem[]>(CONTENTS_FILE, []);
    const itemIdx = allContents.findIndex(
      (c) => c.classId === id && c.id === contentId
    );

    if (itemIdx === -1) {
      return NextResponse.json(
        { error: 'Konten tidak ditemukan' },
        { status: 404 }
      );
    }

    const item = allContents[itemIdx];
    item.submissions = item.submissions || [];
    item.classComments = item.classComments || [];
    item.privateComments = item.privateComments || [];

    // 1. PENGUMPULAN TUGAS OLEH SISWA (MENDUKUNG FORMDATA + MULTIPLE FILES)
    if (action === 'submit_assignment') {
      const studentUsername = String(body.studentUsername || '').trim();
      const studentName = String(
        body.studentName || studentUsername || 'Siswa'
      ).trim();
      const note = String(body.note || '').trim();

      if (!studentUsername) {
        return NextResponse.json(
          { error: 'Identitas siswa tidak valid.' },
          { status: 400 }
        );
      }

      const existingIdx = item.submissions.findIndex(
        (s) => s.studentUsername === studentUsername
      );

      if (
        existingIdx !== -1 &&
        item.submissions[existingIdx].status === 'accepted'
      ) {
        return NextResponse.json(
          { error: 'Tugas ini sudah diterima dan dinilai oleh pengajar.' },
          { status: 400 }
        );
      }

      let isLate = false;
      if (item.dueDate) {
        const timePart = item.dueTime?.trim() || '23:59';
        const deadline = new Date(`${item.dueDate}T${timePart}:00`);
        if (!Number.isNaN(deadline.getTime()) && new Date() > deadline) {
          if (!item.allowLateSubmission) {
            return NextResponse.json(
              {
                error:
                  'Tenggat waktu sudah lewat dan pengumpulan terlambat ditutup oleh pengajar.',
              },
              { status: 400 }
            );
          }
          isLate = true;
        }
      }

      let keptFiles: AttachmentFile[] = [];
      if (typeof body.keepFiles === 'string' && body.keepFiles.trim() !== '') {
        try {
          const parsed = JSON.parse(body.keepFiles);
          if (Array.isArray(parsed)) {
            keptFiles = parsed;
          }
        } catch {
          keptFiles = [];
        }
      } else if (Array.isArray(body.keepFiles)) {
        keptFiles = body.keepFiles as AttachmentFile[];
      }

      // Hapus file lama milik siswa yang telah dihapus dari daftar keepFiles
      if (
        existingIdx !== -1 &&
        Array.isArray(item.submissions[existingIdx].files)
      ) {
        const keptUrls = new Set(keptFiles.map((f) => f.url));
        for (const oldFile of item.submissions[existingIdx].files) {
          if (
            oldFile.url &&
            !keptUrls.has(oldFile.url) &&
            oldFile.url.startsWith('/uploads/class/')
          ) {
            const oldPath = path.join(UPLOAD_DIR, path.basename(oldFile.url));
            if (fs.existsSync(oldPath)) {
              try {
                fs.unlinkSync(oldPath);
              } catch {
                // Abaikan jika file gagal dihapus
              }
            }
          }
        }
      }

      const newlySavedFiles = await saveUploadedFiles(uploadedFiles);
      const finalFiles: AttachmentFile[] = [...keptFiles, ...newlySavedFiles];

      if (finalFiles.length === 0) {
        return NextResponse.json(
          { error: 'Tambahkan minimal 1 file sebelum mengumpulkan.' },
          { status: 400 }
        );
      }

      const updatedSub: StudentSubmission = {
        ...(existingIdx !== -1 ? item.submissions[existingIdx] : {}),
        studentUsername,
        studentName,
        files: finalFiles,
        note: note || undefined,
        submittedAt: new Date().toISOString(),
        isLate,
        status: 'submitted',
      };

      if (existingIdx !== -1) {
        item.submissions[existingIdx] = updatedSub;
      } else {
        item.submissions.push(updatedSub);
      }

      allContents[itemIdx] = item;
      writeJson(CONTENTS_FILE, allContents);

      return NextResponse.json({
        message: isLate
          ? 'Tugas berhasil diserahkan (Terlambat).'
          : 'Tugas berhasil diserahkan!',
        item,
      });
    }

    // 2. BATALKAN PENGIRIMAN TUGAS OLEH SISWA
    if (action === 'unsubmit_assignment') {
      const studentUsername = String(body.studentUsername || '').trim();
      const subIdx = item.submissions.findIndex(
        (s) => s.studentUsername === studentUsername
      );

      if (subIdx === -1) {
        return NextResponse.json(
          { error: 'Data pengumpulan tidak ditemukan.' },
          { status: 404 }
        );
      }

      if (item.submissions[subIdx].status === 'accepted') {
        return NextResponse.json(
          {
            error:
              'Tugas yang sudah diterima dan dinilai pengajar tidak dapat dibatalkan.',
          },
          { status: 400 }
        );
      }

      item.submissions[subIdx] = {
        ...item.submissions[subIdx],
        status: 'unsubmitted',
      };

      allContents[itemIdx] = item;
      writeJson(CONTENTS_FILE, allContents);

      return NextResponse.json({
        message: 'Pengiriman tugas berhasil dibatalkan.',
        item,
      });
    }

    // 3. SUBMIT OTOMATIS HASIL QUIZ ULANGAN (MAKSIMAL 1x PER SISWA)
    if (action === 'submit_quiz_ulangan') {
      const studentUsername = String(body.studentUsername || '').trim();
      const studentName = String(body.studentName || '').trim();
      const quizCode = String(body.quizCode || '').trim();
      const quizTitle = String(body.quizTitle || '').trim();
      const { grade, correctCount, totalQuestions } = body;

      const existingIdx = item.submissions.findIndex(
        (s) => s.studentUsername === studentUsername
      );

      if (
        existingIdx !== -1 &&
        item.submissions[existingIdx].status !== 'unsubmitted'
      ) {
        return NextResponse.json(
          {
            error:
              'Ulangan ini hanya dapat dikerjakan 1 kali dan jawabanmu sudah tercatat.',
          },
          { status: 400 }
        );
      }

      let isLate = false;
      if (item.dueDate) {
        const timePart = item.dueTime?.trim() || '23:59';
        const deadline = new Date(`${item.dueDate}T${timePart}:00`);
        if (!Number.isNaN(deadline.getTime()) && new Date() > deadline) {
          if (!item.allowLateSubmission) {
            return NextResponse.json(
              { error: 'Waktu tenggat ulangan sudah berakhir.' },
              { status: 400 }
            );
          }
          isLate = true;
        }
      }

      const numericScore = Math.max(0, Math.min(100, Number(grade) || 0));
      const nowIso = new Date().toISOString();

      const newSub: StudentSubmission = {
        studentUsername,
        studentName: studentName || studentUsername,
        files: [],
        note: `Menyelesaikan Quiz Ulangan (${correctCount}/${totalQuestions} soal benar)`,
        submittedAt: nowIso,
        isLate,
        status: 'accepted',
        grade: numericScore,
        gradedAt: nowIso,
        quizResult: {
          quizCode: quizCode || item.linkedQuizCode || '',
          quizTitle: quizTitle || item.linkedQuizTitle || item.title,
          correctCount: Number(correctCount) || 0,
          totalQuestions: Number(totalQuestions) || 0,
          score: numericScore,
        },
      };

      if (existingIdx !== -1) {
        item.submissions[existingIdx] = newSub;
      } else {
        item.submissions.push(newSub);
      }

      allContents[itemIdx] = item;
      writeJson(CONTENTS_FILE, allContents);

      return NextResponse.json({
        message: 'Hasil Quiz Ulangan berhasil direkam ke sistem penilaian.',
        item,
      });
    }

    // 4. TOGGLE PUBLIKASI NILAI KE SISWA OLEH PENGAJAR
    if (action === 'toggle_publish_grades') {
      const nextState =
        typeof body.publish === 'boolean'
          ? body.publish
          : !Boolean(item.isGradePublished);

      item.isGradePublished = nextState;
      allContents[itemIdx] = item;
      writeJson(CONTENTS_FILE, allContents);

      return NextResponse.json({
        message: nextState
          ? 'Nilai ulangan berhasil dipublikasikan ke seluruh siswa!'
          : 'Nilai ulangan disembunyikan dari siswa.',
        item,
      });
    }

    // 5. PENILAIAN MANUAL / UPDATE NILAI & CATATAN PENGAJAR
    if (action === 'grade_submission') {
      const { studentUsername, grade, feedback } = body;
      const subIdx = item.submissions.findIndex(
        (s) => s.studentUsername === studentUsername
      );
      if (subIdx === -1) {
        return NextResponse.json(
          { error: 'Pengumpulan siswa tidak ditemukan' },
          { status: 404 }
        );
      }

      item.submissions[subIdx] = {
        ...item.submissions[subIdx],
        status: 'accepted',
        grade: Math.max(0, Math.min(100, Number(grade))),
        feedback: String(feedback || '').trim(),
        gradedAt: new Date().toISOString(),
      };

      allContents[itemIdx] = item;
      writeJson(CONTENTS_FILE, allContents);
      return NextResponse.json({ message: 'Nilai berhasil disimpan!', item });
    }

    // 6. KEMBALIKAN TUGAS (RETURNED)
    if (action === 'return_submission') {
      const { studentUsername, feedback } = body;
      const subIdx = item.submissions.findIndex(
        (s) => s.studentUsername === studentUsername
      );
      if (subIdx === -1) {
        return NextResponse.json(
          { error: 'Pengumpulan siswa tidak ditemukan' },
          { status: 404 }
        );
      }

      item.submissions[subIdx] = {
        ...item.submissions[subIdx],
        status: 'returned',
        feedback: String(feedback || '').trim(),
      };

      allContents[itemIdx] = item;
      writeJson(CONTENTS_FILE, allContents);
      return NextResponse.json({
        message: 'Tugas dikembalikan ke siswa.',
        item,
      });
    }

    // 7. KOMENTAR PRIBADI
    if (action === 'add_private_comment') {
      const studentUsername = String(body.studentUsername || '').trim();
      const senderUsername = String(body.senderUsername || '').trim();
      const senderName = String(body.senderName || '').trim();
      const senderRole = String(body.senderRole || '').trim();
      const message = String(body.message || '').trim();

      item.privateComments.push({
        id: `pc_${Date.now()}`,
        studentUsername,
        senderUsername,
        senderName,
        senderRole,
        message,
        createdAt: new Date().toISOString(),
      });

      allContents[itemIdx] = item;
      writeJson(CONTENTS_FILE, allContents);
      return NextResponse.json({ message: 'Komentar pribadi terkirim.', item });
    }

    // 8. KOMENTAR FORUM KELAS
    if (action === 'add_class_comment') {
      const authorUsername = String(body.authorUsername || '').trim();
      const authorName = String(body.authorName || '').trim();
      const authorRole = String(body.authorRole || '').trim();
      const message = String(body.message || '').trim();
      item.classComments.push({
        id: `cc_${Date.now()}`,
        authorUsername,
        authorName,
        authorRole,
        message,
        createdAt: new Date().toISOString(),
      });

      allContents[itemIdx] = item;
      writeJson(CONTENTS_FILE, allContents);
      return NextResponse.json({ message: 'Komentar kelas ditambahkan.', item });
    }

    // 9. EDIT KONTEN (MATERI, TUGAS, ULANGAN)
    if (action === 'edit_content') {
      const {
        title,
        description,
        dueDate,
        dueTime,
        allowLateSubmission,
        linkUrl,
        linkedQuizCode,
        linkedQuizTitle,
        attachments,
      } = body;

      const cleanTitle = String(title || '').trim();
      if (item.type !== 'Pengumuman' && !cleanTitle) {
        return NextResponse.json(
          { error: 'Judul konten tidak boleh kosong.' },
          { status: 400 }
        );
      }

      const updatedItem: ClassContentItem = {
        ...item,
        title: item.type === 'Pengumuman' ? 'Pengumuman' : cleanTitle,
        description:
          description !== undefined
            ? String(description).trim()
            : item.description,
        dueDate:
          item.type === 'Tugas' || item.type === 'Ulangan'
            ? String(dueDate || '').trim() || undefined
            : undefined,
        dueTime:
          item.type === 'Tugas' || item.type === 'Ulangan'
            ? String(dueTime || '').trim() || undefined
            : undefined,
        allowLateSubmission:
          item.type === 'Tugas' || item.type === 'Ulangan'
            ? Boolean(allowLateSubmission)
            : undefined,
        linkUrl:
          linkUrl !== undefined
            ? String(linkUrl).trim() || undefined
            : item.linkUrl,
        ...(Array.isArray(attachments) ? { attachments } : {}),
        ...(item.type === 'Ulangan'
          ? {
              linkedQuizCode:
                linkedQuizCode !== undefined
                  ? String(linkedQuizCode).replace(/^#/, '').trim() || undefined
                  : item.linkedQuizCode,
              linkedQuizTitle:
                linkedQuizTitle !== undefined
                  ? String(linkedQuizTitle).trim() || undefined
                  : item.linkedQuizTitle,
            }
          : {}),
      };

      allContents[itemIdx] = updatedItem;
      writeJson(CONTENTS_FILE, allContents);

      return NextResponse.json({
        message: `${item.type} berhasil diperbarui!`,
        item: updatedItem,
      });
    }

    // 10. HAPUS KONTEN (MATERI, TUGAS, ULANGAN)
    if (action === 'delete_content') {
      if (Array.isArray(item.attachments)) {
        for (const att of item.attachments) {
          if (att.url && att.url.startsWith('/uploads/class/')) {
            const fullPath = path.join(UPLOAD_DIR, path.basename(att.url));
            if (fs.existsSync(fullPath)) {
              try {
                fs.unlinkSync(fullPath);
              } catch {
                // Abaikan jika file tidak ditemukan
              }
            }
          }
        }
      }

      allContents.splice(itemIdx, 1);
      writeJson(CONTENTS_FILE, allContents);

      return NextResponse.json({
        message: `${item.type} berhasil dihapus.`,
        deletedId: contentId,
      });
    }

    return NextResponse.json({ error: 'Aksi tidak dikenali' }, { status: 400 });
  } catch (error: unknown) {
    console.error('PATCH /api/classes/[id] error:', error);
    const message =
      error instanceof Error ? error.message : 'Terjadi kesalahan pada server.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}