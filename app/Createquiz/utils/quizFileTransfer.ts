import {
  KeywordMatchMode,
  LatihanSettings,
  QuestionType,
  QuizMode,
  QuizQuestion,
  QuizVisibility,
  SchoolLevel,
  UlanganSettings,
} from '../types';

export interface QuizRushSpecialFile {
  format: 'QUIZRUSH_QUESTION_BANK';
  version: '2.0';
  _guide?: string;
  exportedAt: string;
  title?: string;
  subject?: string;
  schoolLevel?: SchoolLevel;
  mode?: QuizMode;
  visibility: QuizVisibility;
  banner: string | null;
  latihanSettings?: LatihanSettings;
  ulanganSettings?: UlanganSettings;
  questionsCount: number;
  questions: Array<{
    type: QuestionType;
    prompt: string;
    imageUrl?: string | null;
    options?: [string, string, string, string];
    correctOptionIndex?: number;
    referenceKeywords?: string[];
    keywordMatchMode?: KeywordMatchMode;
    essaySampleAnswer?: string;
    timeLimitSeconds?: number;
    miniGameId?: string;
  }>;
}

export interface ExportQuizMeta {
  title?: string;
  subject?: string;
  schoolLevel?: SchoolLevel | string;
  mode?: QuizMode;
  visibility?: QuizVisibility;
  banner?: string | null;
  latihanSettings?: LatihanSettings;
  ulanganSettings?: UlanganSettings;
}

export interface ImportedQuizMetadata {
  title?: string;
  subject?: string;
  schoolLevel?: SchoolLevel;
  mode?: QuizMode;
  visibility: QuizVisibility;
  banner: string | null;
  latihanSettings?: Partial<LatihanSettings>;
  ulanganSettings?: Partial<UlanganSettings>;
  schemaVersion: string;
}

const VALID_SCHOOL_LEVELS: readonly SchoolLevel[] = [
  'SD',
  'SMP',
  'SMA',
  'PERGURUAN_TINGGI',
  'PUBLIC',
];

function generateQuestionId(idx: number): string {
  return `q-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`;
}

function triggerFileDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

function sanitizeFilename(raw: string, fallback: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || fallback;
}

function normalizeVisibility(raw: unknown): QuizVisibility {
  return String(raw ?? '')
    .trim()
    .toUpperCase() === 'PRIVATE'
    ? 'PRIVATE'
    : 'PUBLIC';
}

function normalizeBanner(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  return trimmed ? trimmed : null;
}

function normalizeSchoolLevel(raw: unknown): SchoolLevel | undefined {
  const upper = String(raw ?? '')
    .trim()
    .toUpperCase() as SchoolLevel;
  return VALID_SCHOOL_LEVELS.includes(upper) ? upper : undefined;
}

export function exportQuestionsToQrQuiz(
  questions: QuizQuestion[],
  meta?: ExportQuizMeta,
): void {
  const normalizedMode: QuizMode =
    meta?.mode === 'Ulangan' ? 'Ulangan' : 'Latihan';

  const payload: QuizRushSpecialFile = {
    format: 'QUIZRUSH_QUESTION_BANK',
    version: '2.0',
    exportedAt: new Date().toISOString(),
    title: meta?.title?.trim() || undefined,
    subject: meta?.subject?.trim() || undefined,
    schoolLevel: normalizeSchoolLevel(meta?.schoolLevel),
    mode: normalizedMode,
    visibility: normalizeVisibility(meta?.visibility),
    banner: normalizeBanner(meta?.banner),
    ...(normalizedMode === 'Latihan' && meta?.latihanSettings
      ? { latihanSettings: meta.latihanSettings }
      : {}),
    ...(normalizedMode === 'Ulangan' && meta?.ulanganSettings
      ? { ulanganSettings: meta.ulanganSettings }
      : {}),
    questionsCount: questions.length,
    questions: questions.map((q) => ({
      type: q.type,
      prompt: q.prompt,
      ...(q.imageUrl ? { imageUrl: q.imageUrl } : {}),
      options: q.type === 'PG' ? q.options : ['', '', '', ''],
      correctOptionIndex: q.type === 'PG' ? q.correctOptionIndex : 0,
      referenceKeywords: q.type === 'Esai' ? q.referenceKeywords : [],
      keywordMatchMode: q.type === 'Esai' ? q.keywordMatchMode : 'any',
      essaySampleAnswer:
        q.type === 'Esai' ? q.essaySampleAnswer || '' : undefined,
      timeLimitSeconds: q.timeLimitSeconds,
      miniGameId: q.miniGameId || 'auto',
    })),
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const baseName = sanitizeFilename(meta?.title || '', 'bank-soal-quizrush');
  triggerFileDownload(blob, `${baseName}.qrquiz`);
}

export function downloadQrQuizTemplate(defaultSeconds = 30): void {
  const safeSeconds = Math.max(5, Number(defaultSeconds) || 30);

  const payload: QuizRushSpecialFile = {
    format: 'QUIZRUSH_QUESTION_BANK',
    version: '2.0',
    _guide:
      'Template resmi QuizRush v2.0 | visibility: "PUBLIC" atau "PRIVATE" (hanya via token 6 digit) | banner: null (tanpa banner), ID preset ("math-geometry", "science-lab", "history-civilization", "language-literature", "tech-coding", "geography-nature", "art-design", "astronomy-space", "sports-competition", "logic-arcade"), atau URL/data:image custom | mode: "Latihan" atau "Ulangan" | schoolLevel: "SD" | "SMP" | "SMA" | "PERGURUAN_TINGGI" | "PUBLIC".',
    exportedAt: new Date().toISOString(),
    title: 'Template Bank Soal QuizRush v2',
    subject: 'Informatika',
    schoolLevel: 'SMP',
    mode: 'Latihan',
    visibility: 'PUBLIC',
    banner: 'tech-coding',
    latihanSettings: {
      timeMode: 'per_question',
      defaultQuestionSeconds: safeSeconds,
      totalQuizMinutes: 15,
      powerUpsEnabled: true,
      bannedPowerUpIds: [],
      correctStreakInterval: 3,
      wrongPenaltyInterval: 5,
      allowInventorySave: true,
      hasPoints: true,
      hasGrade: true,
      miniGamesEnabled: true,
      miniGameMode: 'random_pool',
      disabledMiniGameIds: [],
    },
    questionsCount: 2,
    questions: [
      {
        type: 'PG',
        prompt: 'Apa kepanjangan dari CPU pada perangkat komputer?',
        options: [
          'Central Processing Unit',
          'Computer Personal Unit',
          'Central Program Utility',
          'Computer Processing User',
        ],
        correctOptionIndex: 0,
        referenceKeywords: [],
        keywordMatchMode: 'any',
        timeLimitSeconds: safeSeconds,
        miniGameId: 'cut_wire_pg',
      },
      {
        type: 'Esai',
        prompt:
          'Jelaskan fungsi utama RAM pada sistem komputer secara singkat!',
        options: ['', '', '', ''],
        correctOptionIndex: 0,
        referenceKeywords: [
          'penyimpanan sementara',
          'memori sementara',
          'volatile',
        ],
        keywordMatchMode: 'any',
        essaySampleAnswer:
          'RAM berfungsi sebagai memori penyimpanan sementara untuk data dan program yang sedang aktif dijalankan prosesor.',
        timeLimitSeconds: safeSeconds,
        miniGameId: 'cipher_lock_esai',
      },
    ],
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  triggerFileDownload(blob, 'template-bank-soal-quizrush-v2.qrquiz');
}

function escapeCsvCell(value: string): string {
  const str = String(value ?? '');
  if (/[",;\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportQuestionsToCsv(
  questions: QuizQuestion[],
  filenameBase = 'bank-soal-quizrush',
): void {
  const headers = [
    'Tipe (PG/Esai)',
    'Pertanyaan',
    'Opsi A',
    'Opsi B',
    'Opsi C',
    'Opsi D',
    'Kunci PG (A/B/C/D)',
    'Kata Kunci Esai (pisahkan dengan |)',
    'Mode Kata Kunci (any/all/proportional)',
    'Contoh Jawaban Esai',
    'Waktu Detik',
    'Mini-Game ID (auto/none/id)',
    'Gambar URL (Opsional)',
  ];

  const optionLetters = ['A', 'B', 'C', 'D'] as const;

  const rows = questions.map((q) => [
    q.type,
    q.prompt,
    q.type === 'PG' ? q.options[0] : '',
    q.type === 'PG' ? q.options[1] : '',
    q.type === 'PG' ? q.options[2] : '',
    q.type === 'PG' ? q.options[3] : '',
    q.type === 'PG' ? optionLetters[q.correctOptionIndex] || 'A' : '',
    q.type === 'Esai' ? q.referenceKeywords.join(' | ') : '',
    q.type === 'Esai' ? q.keywordMatchMode : 'any',
    q.type === 'Esai' ? q.essaySampleAnswer || '' : '',
    String(q.timeLimitSeconds || 30),
    q.miniGameId || 'auto',
    q.imageUrl || '',
  ]);

  const csvLines = [headers, ...rows].map((row) =>
    row.map(escapeCsvCell).join(','),
  );

  const blob = new Blob(['\uFEFF' + csvLines.join('\r\n')], {
    type: 'text/csv;charset=utf-8',
  });
  triggerFileDownload(
    blob,
    `${sanitizeFilename(filenameBase, 'bank-soal')}.csv`,
  );
}

export function downloadCsvTemplate(defaultSeconds = 30): void {
  const sampleQuestions: QuizQuestion[] = [
    {
      id: 'csv-1',
      type: 'PG',
      prompt: 'Apa kepanjangan dari CPU?',
      options: [
        'Central Processing Unit',
        'Computer Personal Unit',
        'Central Program Utility',
        'Computer Processing User',
      ],
      correctOptionIndex: 0,
      referenceKeywords: [],
      keywordMatchMode: 'any',
      timeLimitSeconds: defaultSeconds,
      basePoints: 100,
      miniGameId: 'maze_pg',
    },
    {
      id: 'csv-2',
      type: 'Esai',
      prompt: 'Sebutkan dua contoh perangkat input pada komputer!',
      options: ['', '', '', ''],
      correctOptionIndex: 0,
      referenceKeywords: ['keyboard', 'mouse', 'scanner', 'mikrofon'],
      keywordMatchMode: 'any',
      essaySampleAnswer: 'Keyboard dan mouse.',
      timeLimitSeconds: defaultSeconds,
      basePoints: 100,
      miniGameId: 'bridge_builder_esai',
    },
  ];

  exportQuestionsToCsv(sampleQuestions, 'template-soal-quizrush');
}

function parseCsvRows(text: string): string[][] {
  const cleanText = text.replace(/^\uFEFF/, '').trim();
  if (!cleanText) return [];

  const firstLine = cleanText.split(/\r?\n/)[0] || '';
  const commaCount = (firstLine.match(/,/g) || []).length;
  const semicolonCount = (firstLine.match(/;/g) || []).length;
  const delimiter = semicolonCount > commaCount ? ';' : ',';

  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = '';
  let inQuotes = false;

  for (let i = 0; i < cleanText.length; i++) {
    const ch = cleanText[i];
    const nextCh = cleanText[i + 1];

    if (ch === '"') {
      if (inQuotes && nextCh === '"') {
        currentCell += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      currentRow.push(currentCell.trim());
      currentCell = '';
    } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
      if (ch === '\r' && nextCh === '\n') i++;
      currentRow.push(currentCell.trim());
      if (currentRow.some((cell) => cell !== '')) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentCell = '';
    } else {
      currentCell += ch;
    }
  }

  if (currentCell !== '' || currentRow.length > 0) {
    currentRow.push(currentCell.trim());
    if (currentRow.some((cell) => cell !== '')) {
      rows.push(currentRow);
    }
  }

  return rows;
}

function normalizeQuestionItem(
  raw: Record<string, unknown>,
  idx: number,
  defaultSeconds: number,
): QuizQuestion | null {
  const prompt = String(raw.prompt ?? '').trim();
  if (!prompt) return null;

  const rawType = String(raw.type ?? 'PG')
    .trim()
    .toLowerCase();
  const type: QuestionType =
    rawType === 'esai' || rawType === 'essay' ? 'Esai' : 'PG';

  const rawOptions = Array.isArray(raw.options) ? raw.options : [];
  const options: [string, string, string, string] = [
    String(rawOptions[0] ?? ''),
    String(rawOptions[1] ?? ''),
    String(rawOptions[2] ?? ''),
    String(rawOptions[3] ?? ''),
  ];

  let correctOptionIndex = 0;
  if (typeof raw.correctOptionIndex === 'number') {
    correctOptionIndex = Math.min(3, Math.max(0, raw.correctOptionIndex));
  } else if (typeof raw.correctOptionIndex === 'string') {
    const mapLetter: Record<string, number> = { A: 0, B: 1, C: 2, D: 3 };
    const upper = raw.correctOptionIndex.trim().toUpperCase();
    correctOptionIndex =
      upper in mapLetter ? mapLetter[upper] : Number(upper) || 0;
  }

  const referenceKeywords = Array.isArray(raw.referenceKeywords)
    ? raw.referenceKeywords.map((k) => String(k).trim()).filter(Boolean)
    : [];

  const rawMatchMode = String(raw.keywordMatchMode ?? 'any').toLowerCase();
  const keywordMatchMode: KeywordMatchMode =
    rawMatchMode === 'all' || rawMatchMode === 'proportional'
      ? rawMatchMode
      : 'any';

  const timeLimitSeconds = Math.max(
    5,
    Number(raw.timeLimitSeconds) || defaultSeconds,
  );

  const miniGameId =
    typeof raw.miniGameId === 'string' && raw.miniGameId.trim()
      ? raw.miniGameId.trim()
      : 'auto';

  const imageUrl =
    typeof raw.imageUrl === 'string' && raw.imageUrl.trim()
      ? raw.imageUrl.trim()
      : null;

  return {
    id: generateQuestionId(idx),
    type,
    prompt,
    imageUrl,
    options,
    correctOptionIndex,
    referenceKeywords,
    keywordMatchMode,
    essaySampleAnswer: raw.essaySampleAnswer
      ? String(raw.essaySampleAnswer).trim()
      : '',
    timeLimitSeconds,
    basePoints: 100,
    miniGameId,
  };
}

export async function parseImportedQuizFile(
  file: File,
  defaultSeconds = 30,
): Promise<{
  questions: QuizQuestion[];
  sourceTitle?: string;
  sourceSubject?: string;
  meta: ImportedQuizMetadata;
}> {
  const fileName = file.name.toLowerCase();
  const content = await file.text();

  if (fileName.endsWith('.qrquiz') || fileName.endsWith('.json')) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(content);
    } catch {
      throw new Error('Format file .qrquiz / .json tidak valid atau rusak.');
    }

    const obj = parsed as Record<string, unknown>;
    const rawList = Array.isArray(parsed)
      ? parsed
      : Array.isArray(obj?.questions)
        ? obj.questions
        : null;

    if (!rawList) {
      throw new Error(
        'Struktur file khusus tidak dikenali. Pastikan menggunakan template .qrquiz yang sesuai.',
      );
    }

    const normalized = rawList
      .map((item, idx) =>
        normalizeQuestionItem(
          (item || {}) as Record<string, unknown>,
          idx,
          defaultSeconds,
        ),
      )
      .filter((q): q is QuizQuestion => q !== null);

    if (normalized.length === 0) {
      throw new Error('Tidak ada soal valid yang ditemukan di dalam file.');
    }

    // Backward-compatible: v1 files without visibility/banner default to PUBLIC & null
    const rawMode = String(obj?.mode ?? '').trim();
    const mode: QuizMode | undefined =
      rawMode === 'Ulangan'
        ? 'Ulangan'
        : rawMode === 'Latihan'
          ? 'Latihan'
          : undefined;

    const latihanSettings =
      obj?.latihanSettings && typeof obj.latihanSettings === 'object'
        ? (obj.latihanSettings as Partial<LatihanSettings>)
        : undefined;

    const ulanganSettings =
      obj?.ulanganSettings && typeof obj.ulanganSettings === 'object'
        ? (obj.ulanganSettings as Partial<UlanganSettings>)
        : undefined;

    const sourceTitle =
      typeof obj?.title === 'string' && obj.title.trim()
        ? obj.title.trim()
        : undefined;
    const sourceSubject =
      typeof obj?.subject === 'string' && obj.subject.trim()
        ? obj.subject.trim()
        : undefined;

    return {
      questions: normalized,
      sourceTitle,
      sourceSubject,
      meta: {
        title: sourceTitle,
        subject: sourceSubject,
        schoolLevel: normalizeSchoolLevel(obj?.schoolLevel),
        mode,
        visibility: normalizeVisibility(obj?.visibility),
        banner: normalizeBanner(obj?.banner),
        latihanSettings,
        ulanganSettings,
        schemaVersion:
          typeof obj?.version === 'string' ? obj.version : '1.0',
      },
    };
  }

  if (fileName.endsWith('.csv')) {
    const rows = parseCsvRows(content);
    if (rows.length < 2) {
      throw new Error(
        'File CSV kosong atau hanya berisi baris header tanpa data soal.',
      );
    }

    const letterToIndex: Record<string, number> = { A: 0, B: 1, C: 2, D: 3 };
    const normalized: QuizQuestion[] = [];

    for (let i = 1; i < rows.length; i++) {
      const cols = rows[i];
      const rawType = (cols[0] || 'PG').trim().toLowerCase();
      const prompt = (cols[1] || '').trim();
      if (!prompt) continue;

      const isEssay = rawType === 'esai' || rawType === 'essay';
      const keyLetter = (cols[6] || 'A').trim().toUpperCase();
      const keywordsRaw = (cols[7] || '').trim();
      const matchModeRaw = (cols[8] || 'any').trim().toLowerCase();
      const sampleAns = (cols[9] || '').trim();
      const timeSec = Math.max(5, Number(cols[10]) || defaultSeconds);
      const miniGameId = (cols[11] || 'auto').trim() || 'auto';
      const imageUrl = (cols[12] || '').trim() || null;

      normalized.push({
        id: generateQuestionId(i),
        type: isEssay ? 'Esai' : 'PG',
        prompt,
        imageUrl,
        options: [cols[2] || '', cols[3] || '', cols[4] || '', cols[5] || ''],
        correctOptionIndex:
          keyLetter in letterToIndex ? letterToIndex[keyLetter] : 0,
        referenceKeywords: isEssay
          ? keywordsRaw
              .split(/[|;]/)
              .map((k) => k.trim())
              .filter(Boolean)
          : [],
        keywordMatchMode:
          matchModeRaw === 'all' || matchModeRaw === 'proportional'
            ? matchModeRaw
            : 'any',
        essaySampleAnswer: isEssay ? sampleAns : '',
        timeLimitSeconds: timeSec,
        basePoints: 100,
        miniGameId,
      });
    }

    if (normalized.length === 0) {
      throw new Error('Tidak ada baris soal valid yang ditemukan di file CSV.');
    }

    return {
      questions: normalized,
      meta: {
        visibility: 'PUBLIC',
        banner: null,
        schemaVersion: 'csv',
      },
    };
  }

  throw new Error(
    'Ekstensi file tidak didukung. Gunakan file khusus .qrquiz atau .csv.',
  );
}
