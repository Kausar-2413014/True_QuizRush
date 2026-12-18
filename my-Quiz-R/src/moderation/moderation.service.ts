import { ForbiddenException, Injectable } from '@nestjs/common';
import { Role } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';
import sharp from 'sharp';
import { PrismaService } from '../prisma/prisma.service';

export interface VulgarInspectionResult {
  isVulgar: boolean;
  reasons: string[];
  flaggedFiles: string[];
}

export interface ModerationPenaltyResult {
  banned: boolean;
  banDurationLabel?: '1 Bulan' | '1 Tahun' | 'Permanen';
  bannedUntil?: string | null;
  totalWarnings: number;
  warningsInStage: number;
  stageLimit: number;
  banStage: number;
  message: string;
}

const IMAGE_EXTENSION_REGEX = /\.(jpe?g|png|webp|gif|bmp|avif|tiff?)$/i;

// Kata kunci vulgar/NSFW/minim pakaian yang tidak ambigu (aman dicek secara substring/collapsed)
const SUBSTRING_VULGAR_KEYWORDS = [
  'telanjang',
  'bugil',
  'bokep',
  'porno',
  'pornografi',
  'pornhub',
  'xvideos',
  'xnxx',
  'xhamster',
  'redtube',
  'youporn',
  'brazzers',
  'onlyfans',
  'chaturbate',
  'stripchat',
  'ngentot',
  'entot',
  'ngewe',
  'memek',
  'kontol',
  'pepek',
  'peler',
  'jembut',
  'titit',
  'tetek',
  'toket',
  'pentil',
  'nenen',
  'colmek',
  'onani',
  'masturbasi',
  'sangek',
  'sange',
  'mesum',
  'cabul',
  'vulgar',
  'pelacur',
  'lonte',
  'openbo',
  'cewetelanjang',
  'cewektelanjang',
  'wanitatelanjang',
  'fotobugil',
  'videobokep',
  'filmbiru',
  'payudara',
  'kemaluan',
  'vagina',
  'penis',
  'orgasme',
  'hentai',
  'ecchi',
  'rule34',
  'boobs',
  'titties',
  'nipple',
  'nipples',
  'pussy',
  'dildo',
  'vibrator',
  'cumshot',
  'creampie',
  'bukkake',
  'bdsm',
  'erotic',
  'erotica',
  'erotis',
  'striptease',
  'topless',
  'bottomless',
  'upskirt',
  'cameltoe',
  'sextape',
  'blowjob',
  'handjob',
  'threesome',
  'gangbang',
  'incest',
  'playboy',
  'camgirl',
  'sextoy',
  'nsfw',
  'nudity',
  'naked',
  'nudes',
  'tobrut',
  'pemersatubangsa',
  'syur',
  'porn',
  // Diperketat: bikini, pakaian dalam, minim pakaian, bertelanjang dada
  'bikini',
  'berbikini',
  'monokini',
  'microkini',
  'swimsuit',
  'swimwear',
  'beachwear',
  'lingerie',
  'underwear',
  'panties',
  'gstring',
  'bralette',
  'negligee',
  'shirtless',
  'barechest',
  'barechested',
  'halfnaked',
  'seminude',
  'scantily',
  'cleavage',
  'underboob',
  'sideboob',
  'boudoir',
  'speedo',
  'twerking',
  'twerk',
  'minimpakaian',
  'pakaianminim',
  'busanaminim',
  'telanjangdada',
  'bertelanjangdada',
  'pakaiandalam',
  'celanadalam',
  'bajurenang',
  'pakaianrenang',
  'sempak',
  'kutang',
  'bahenol',
  'bohai',
  'montok',
  'hotgirl',
  'hotbabe',
  'skimpy',
];

// Kata kunci pendek yang hanya dicek sebagai token utuh agar tidak false-positive pada kata normal
const WHOLE_WORD_VULGAR_TOKENS = new Set([
  'sex',
  'seks',
  'seksual',
  'xxx',
  'jav',
  'milf',
  'psk',
  'vcs',
  'ewe',
  'coli',
  'coly',
  'bj',
  'cock',
  'dick',
  'tits',
  'tit',
  'nude',
  'fuck',
  'fucking',
  'fucked',
  'slut',
  'whore',
  'lewd',
  'horny',
  'r34',
  'anal',
  'cum',
  'squirt',
  'fetish',
  'stripper',
  'birahi',
  'desah',
  // Diperketat: pakaian minim / seksi / dalaman (token utuh)
  'seksi',
  'sexy',
  'bra',
  'bh',
  'thong',
  'undies',
  'corset',
  'booty',
  'sensual',
  'seductive',
  'risque',
  'pinup',
  'kolor',
]);

// Frasa vulgar & minim pakaian multi-kata
const VULGAR_PHRASES = [
  'open bo',
  'cewe telanjang',
  'cewek telanjang',
  'wanita telanjang',
  'perempuan telanjang',
  'pria telanjang',
  'cowok telanjang',
  'tanpa busana',
  'tanpa pakaian',
  'tidak berbusana',
  'gak pakai baju',
  'gak pake baju',
  'tidak pakai baju',
  'tanpa baju',
  'tanpa atasan',
  'lepas baju',
  'copot baju',
  'buka baju',
  'buka celana',
  'telanjang dada',
  'bertelanjang dada',
  'minim pakaian',
  'pakaian minim',
  'busana minim',
  'baju minim',
  'baju terbuka',
  'pakaian terbuka',
  'pakaian seksi',
  'baju seksi',
  'foto seksi',
  'video seksi',
  'vidio seksi',
  'cewe seksi',
  'cewek seksi',
  'wanita seksi',
  'pria seksi',
  'cowok seksi',
  'wanita berbikini',
  'cewe berbikini',
  'cewek berbikini',
  'pakai bikini',
  'pake bikini',
  'baju renang',
  'pakaian renang',
  'pakaian dalam',
  'celana dalam',
  'baju dalam',
  'pria minim pakaian',
  'cowok minim pakaian',
  'pamer dada',
  'pamer perut',
  'pamer tubuh',
  'pamer badan',
  'pamer paha',
  'pamer bokong',
  'tembus pandang',
  'daster tipis',
  'half naked',
  'semi nude',
  'scantily clad',
  'g string',
  'pin up',
  'hot girl',
  'hot woman',
  'hot boy',
  'hot man',
  'foto bugil',
  'video bugil',
  'foto syur',
  'video syur',
  'vidio syur',
  'video mesum',
  'foto mesum',
  'film biru',
  'konten dewasa',
  'adegan ranjang',
  'adegan panas',
  'pemersatu bangsa',
  'vidcall sex',
  'sex tape',
  'only fans',
  'porn hub',
  'red tube',
  'you porn',
  '18+',
  '21+',
];

function deLeet(input: string): string {
  return input
    .toLowerCase()
    .replace(/0/g, 'o')
    .replace(/1/g, 'i')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/7/g, 't')
    .replace(/@/g, 'a')
    .replace(/\$/g, 's');
}

function collapseRepeats(input: string): string {
  return input.replace(/(.)\1{2,}/g, '$1');
}

function detectVulgarMatchInText(rawText?: string | null): string | null {
  if (!rawText || !rawText.trim()) return null;

  const lower = rawText.toLowerCase();
  const normalized = deLeet(rawText);
  const spaced = normalized.replace(/[^a-z0-9+]+/g, ' ').trim();
  const collapsed = collapseRepeats(normalized.replace(/[^a-z0-9]+/g, ''));
  const tokens = spaced.split(/\s+/).filter(Boolean);

  for (const phrase of VULGAR_PHRASES) {
    if (lower.includes(phrase) || spaced.includes(phrase)) {
      return phrase;
    }
  }

  for (const token of tokens) {
    const cleanToken = collapseRepeats(token.replace(/\+/g, ''));
    if (WHOLE_WORD_VULGAR_TOKENS.has(token) || WHOLE_WORD_VULGAR_TOKENS.has(cleanToken)) {
      return token;
    }
  }

  for (const keyword of SUBSTRING_VULGAR_KEYWORDS) {
    if (
      lower.includes(keyword) ||
      spaced.includes(keyword) ||
      collapsed.includes(keyword)
    ) {
      return keyword;
    }
  }

  return null;
}

function isSkinPixel(r: number, g: number, b: number): boolean {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  // 1. Aturan RGB Kovac (siang hari / indoor / pencahayaan terang)
  const isKovac =
    r > 80 &&
    g > 35 &&
    b > 18 &&
    delta > 12 &&
    Math.abs(r - g) > 12 &&
    r > g &&
    r > b;

  // 2. Ruang warna YCbCr (diperluas agar mencakup kulit cerah, sawo matang, hingga gelap di bawah cahaya pantai/indoor)
  const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
  const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
  const isYCbCr = cb >= 75 && cb <= 130 && cr >= 131 && cr <= 178;

  // 3. Ruang warna HSV
  let h = 0;
  if (delta > 0) {
    if (max === r) {
      h = 60 * (((g - b) / delta) % 6);
    } else if (max === g) {
      h = 60 * ((b - r) / delta + 2);
    } else {
      h = 60 * ((r - g) / delta + 4);
    }
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : delta / max;
  const v = max / 255;
  const isHSV =
    (h >= 0 && h <= 52 || h >= 345) &&
    s >= 0.15 &&
    s <= 0.76 &&
    v >= 0.2;

  return (isKovac && isYCbCr) || (isYCbCr && isHSV && r > g && r > b);
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

export function formatBanUntilIndonesian(date: Date): string {
  return date.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

@Injectable()
export class ModerationService {
  constructor(private readonly prisma: PrismaService) {}

  cleanupUploadedFiles(files?: Express.Multer.File[]) {
    for (const file of files || []) {
      if (file?.path && fs.existsSync(file.path)) {
        try {
          fs.unlinkSync(file.path);
        } catch {
          // Abaikan kegagalan unlink sementara
        }
      }
    }
  }

  private isImageFile(file: Express.Multer.File): boolean {
    return (
      Boolean(file.mimetype && file.mimetype.toLowerCase().startsWith('image/')) ||
      IMAGE_EXTENSION_REGEX.test(file.originalname || file.filename || '')
    );
  }

  private scanImageHeaderMetadata(filePath: string): string | null {
    try {
      const fd = fs.openSync(filePath, 'r');
      const buf = Buffer.alloc(32768);
      const bytesRead = fs.readSync(fd, buf, 0, buf.length, 0);
      fs.closeSync(fd);
      if (bytesRead <= 0) return null;

      // Ambil rangkaian teks ASCII terbaca dari header/EXIF/XMP/tEXt
      const asciiChunks = buf
        .subarray(0, bytesRead)
        .toString('latin1')
        .match(/[A-Za-z0-9._\-\s]{4,}/g);

      if (!asciiChunks || asciiChunks.length === 0) return null;
      const joined = asciiChunks.join(' ');
      return detectVulgarMatchInText(joined);
    } catch {
      return null;
    }
  }

  private async analyzeImageNudity(filePath: string): Promise<{
    isNudeSuspected: boolean;
    reason?: string;
  }> {
    try {
      const { data, info } = await sharp(filePath)
        .rotate()
        .resize(160, 160, { fit: 'inside', withoutEnlargement: true })
        .removeAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });

      const width = info.width;
      const height = info.height;
      const channels = info.channels;

      if (width < 48 || height < 48 || channels < 3) {
        return { isNudeSuspected: false };
      }

      const totalPixels = width * height;
      const skinMask = new Uint8Array(totalPixels);
      const uniqueColorBuckets = new Set<number>();

      const cxMin = Math.floor(width * 0.12);
      const cxMax = Math.ceil(width * 0.88);
      const cyMin = Math.floor(height * 0.12);
      const cyMax = Math.ceil(height * 0.88);

      // Area torso/tubuh tengah-bawah (mendeteksi bikini, bertelanjang dada, dan minim pakaian)
      const txMin = Math.floor(width * 0.15);
      const txMax = Math.ceil(width * 0.85);
      const tyMin = Math.floor(height * 0.28);
      const tyMax = Math.ceil(height * 0.88);

      let skinCount = 0;
      let centerPixels = 0;
      let centerSkinCount = 0;
      let torsoPixels = 0;
      let torsoSkinCount = 0;
      let minSkinY = height;
      let maxSkinY = 0;
      let lumSum = 0;
      let lumSqSum = 0;

      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const idx = y * width + x;
          const offset = idx * channels;
          const r = data[offset];
          const g = data[offset + 1];
          const b = data[offset + 2];

          const bucket = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
          uniqueColorBuckets.add(bucket);

          const inCenter = x >= cxMin && x < cxMax && y >= cyMin && y < cyMax;
          if (inCenter) centerPixels++;

          const inTorso = x >= txMin && x < txMax && y >= tyMin && y < tyMax;
          if (inTorso) torsoPixels++;

          if (isSkinPixel(r, g, b)) {
            skinMask[idx] = 1;
            skinCount++;
            if (inCenter) centerSkinCount++;
            if (inTorso) torsoSkinCount++;
            if (y < minSkinY) minSkinY = y;
            if (y > maxSkinY) maxSkinY = y;
            const lum = 0.299 * r + 0.587 * g + 0.114 * b;
            lumSum += lum;
            lumSqSum += lum * lum;
          }
        }
      }

      const totalSkinRatio = skinCount / totalPixels;
      if (totalSkinRatio < 0.16 || uniqueColorBuckets.size < 16) {
        return { isNudeSuspected: false };
      }

      const meanLum = lumSum / skinCount;
      const variance = Math.max(0, lumSqSum / skinCount - meanLum * meanLum);
      const skinStdDev = Math.sqrt(variance);
      // Abaikan grafik/kotak warna solid polos agar tidak salah deteksi
      if (skinStdDev < 7.5) {
        return { isNudeSuspected: false };
      }

      // Cari region kulit terhubung (BFS 4-arah)
      const visited = new Uint8Array(totalPixels);
      interface SkinRegion {
        size: number;
        minX: number;
        maxX: number;
        minY: number;
        maxY: number;
      }
      const regions: SkinRegion[] = [];
      const queue = new Int32Array(totalPixels);

      for (let i = 0; i < totalPixels; i++) {
        if (skinMask[i] === 0 || visited[i] === 1) continue;

        let head = 0;
        let tail = 0;
        queue[tail++] = i;
        visited[i] = 1;

        let size = 0;
        let minX = width;
        let maxX = 0;
        let minY = height;
        let maxY = 0;

        while (head < tail) {
          const cur = queue[head++];
          size++;
          const cx = cur % width;
          const cy = (cur - cx) / width;
          if (cx < minX) minX = cx;
          if (cx > maxX) maxX = cx;
          if (cy < minY) minY = cy;
          if (cy > maxY) maxY = cy;

          if (cx > 0) {
            const n = cur - 1;
            if (skinMask[n] === 1 && visited[n] === 0) {
              visited[n] = 1;
              queue[tail++] = n;
            }
          }
          if (cx + 1 < width) {
            const n = cur + 1;
            if (skinMask[n] === 1 && visited[n] === 0) {
              visited[n] = 1;
              queue[tail++] = n;
            }
          }
          if (cy > 0) {
            const n = cur - width;
            if (skinMask[n] === 1 && visited[n] === 0) {
              visited[n] = 1;
              queue[tail++] = n;
            }
          }
          if (cy + 1 < height) {
            const n = cur + width;
            if (skinMask[n] === 1 && visited[n] === 0) {
              visited[n] = 1;
              queue[tail++] = n;
            }
          }
        }

        regions.push({ size, minX, maxX, minY, maxY });
      }

      regions.sort((a, b) => b.size - a.size);
      const largestRegion = regions[0];
      if (!largestRegion) {
        return { isNudeSuspected: false };
      }

      const largestRegionRatio = largestRegion.size / totalPixels;
      const centerSkinRatio = centerPixels > 0 ? centerSkinCount / centerPixels : 0;
      const torsoSkinRatio = torsoPixels > 0 ? torsoSkinCount / torsoPixels : 0;
      const skinVerticalSpan =
        maxSkinY >= minSkinY ? (maxSkinY - minSkinY + 1) / height : 0;

      // Ambil hingga 4 region kulit terbesar (foto bikini/celana pendek memecah kulit jadi 2-4 bagian: dada, perut, paha/lengan)
      const top4 = regions.slice(0, 4);
      const top4Size = top4.reduce((sum, r) => sum + r.size, 0);
      const top4SkinRatio = top4Size / totalPixels;
      const top4SkinShare = top4Size / skinCount;

      const polyMinX = Math.min(...top4.map((r) => r.minX));
      const polyMaxX = Math.max(...top4.map((r) => r.maxX));
      const polyMinY = Math.min(...top4.map((r) => r.minY));
      const polyMaxY = Math.max(...top4.map((r) => r.maxY));
      const polyArea = Math.max(1, (polyMaxX - polyMinX + 1) * (polyMaxY - polyMinY + 1));

      let skinInPoly = 0;
      for (let y = polyMinY; y <= polyMaxY; y++) {
        for (let x = polyMinX; x <= polyMaxX; x++) {
          if (skinMask[y * width + x] === 1) skinInPoly++;
        }
      }
      const boundingBoxSkinDensity = skinInPoly / polyArea;

      // 1. Paparan kulit luas (ketelanjangan / hampir telanjang)
      const highExposure =
        totalSkinRatio >= 0.32 &&
        largestRegionRatio >= 0.16 &&
        centerSkinRatio >= 0.3;

      // 2. Paparan tubuh/torso (diperketat: wanita berbikini, pria bertelanjang dada, atau minim pakaian)
      const bikiniOrShirtlessExposure =
        totalSkinRatio >= 0.17 &&
        torsoSkinRatio >= 0.21 &&
        centerSkinRatio >= 0.19 &&
        top4SkinRatio >= 0.14 &&
        (largestRegionRatio >= 0.08 || top4SkinShare >= 0.66) &&
        skinVerticalSpan >= 0.35;

      // 3. Paparan fokus tengah (close-up dada/perut/bikini/pakaian minim)
      const focusedBodyExposure =
        totalSkinRatio >= 0.2 &&
        centerSkinRatio >= 0.26 &&
        torsoSkinRatio >= 0.18 &&
        boundingBoxSkinDensity >= 0.38 &&
        top4SkinShare >= 0.65 &&
        largestRegionRatio >= 0.1;

      if (highExposure || bikiniOrShirtlessExposure || focusedBodyExposure) {
        return {
          isNudeSuspected: true,
          reason:
            'Terdeteksi konten visual vulgar atau minim pakaian (termasuk bikini/bertelanjang dada) pada gambar yang diunggah.',
        };
      }

      return { isNudeSuspected: false };
    } catch {
      // File bukan gambar valid yang dapat didekode; tidak memblokir hanya karena decode gagal
      return { isNudeSuspected: false };
    }
  }

  async inspectSubmission(params: {
    texts?: Array<{ label: string; value?: string | null }>;
    files?: Express.Multer.File[];
  }): Promise<VulgarInspectionResult> {
    const reasons: string[] = [];
    const flaggedFiles: string[] = [];

    for (const field of params.texts || []) {
      const match = detectVulgarMatchInText(field.value);
      if (match) {
        reasons.push(
          `${field.label} mengandung kata/konten vulgar atau tidak pantas ("${match}").`,
        );
      }
    }

    for (const file of params.files || []) {
      const fileName = path.basename(file.originalname || file.filename || 'file');
      let fileFlagged = false;

      const nameMatch = detectVulgarMatchInText(fileName);
      if (nameMatch) {
        reasons.push(
          `Judul/nama file "${fileName}" mencurigakan atau mengandung unsur vulgar ("${nameMatch}").`,
        );
        fileFlagged = true;
      }

      if (!fileFlagged && file.path && fs.existsSync(file.path) && this.isImageFile(file)) {
        const metaMatch = this.scanImageHeaderMetadata(file.path);
        if (metaMatch) {
          reasons.push(
            `Metadata gambar "${fileName}" terindikasi konten vulgar/dewasa ("${metaMatch}").`,
          );
          fileFlagged = true;
        } else {
          const visual = await this.analyzeImageNudity(file.path);
          if (visual.isNudeSuspected) {
            reasons.push(
              `Gambar "${fileName}" terdeteksi mengandung konten vulgar atau minim pakaian (termasuk bikini / bertelanjang dada).`,
            );
            fileFlagged = true;
          }
        }
      }

      if (fileFlagged) {
        flaggedFiles.push(fileName);
      }
    }

    return {
      isVulgar: reasons.length > 0,
      reasons,
      flaggedFiles,
    };
  }

  async recordVulgarViolation(
    username: string,
    reasons: string[],
  ): Promise<ModerationPenaltyResult> {
    const user = await this.prisma.user.findUnique({
      where: { username },
      select: {
        username: true,
        role: true,
        vulgarWarningCount: true,
        vulgarStageWarnings: true,
        vulgarBanStage: true,
      },
    });

    const summaryReason = reasons[0] || 'Terdeteksi konten atau judul file vulgar/tidak pantas.';

    if (!user || user.role === Role.Admin) {
      return {
        banned: false,
        totalWarnings: user?.vulgarWarningCount ?? 0,
        warningsInStage: user?.vulgarStageWarnings ?? 0,
        stageLimit: 3,
        banStage: user?.vulgarBanStage ?? 0,
        message: `Konten ditolak: ${summaryReason}`,
      };
    }

    const now = new Date();
    const nextTotalWarnings = user.vulgarWarningCount + 1;
    const nextStageWarnings = user.vulgarStageWarnings + 1;

    // Tahap 0: Belum pernah terkena auto-ban -> maksimal 3x peringatan, >3x (ke-4) ban 1 bulan
    if (user.vulgarBanStage === 0) {
      if (nextStageWarnings <= 3) {
        await this.prisma.user.update({
          where: { username },
          data: {
            vulgarWarningCount: nextTotalWarnings,
            vulgarStageWarnings: nextStageWarnings,
            lastVulgarWarningAt: now,
          },
        });

        const remaining = 4 - nextStageWarnings;
        return {
          banned: false,
          totalWarnings: nextTotalWarnings,
          warningsInStage: nextStageWarnings,
          stageLimit: 3,
          banStage: 0,
          message: `PERINGATAN VULGAR (${nextStageWarnings}/3)! ${summaryReason} File tidak dapat dikirim. ${
            remaining === 1
              ? 'Pelanggaran berikutnya (lebih dari 3x) akan memicu BAN OTOMATIS selama 1 bulan!'
              : `Jika terkena peringatan lebih dari 3x, akun Anda akan diban otomatis selama 1 bulan.`
          }`,
        };
      }

      // Pelanggaran ke-4 (> 3x) -> Auto-Ban 1 Bulan (30 hari)
      const bannedUntil = addDays(now, 30);
      const banReason = `Auto-Ban 1 Bulan: Melebihi 3x peringatan konten vulgar/tidak pantas (${summaryReason}). Berlaku hingga ${formatBanUntilIndonesian(bannedUntil)}.`;

      await this.prisma.user.update({
        where: { username },
        data: {
          isBanned: true,
          banReason,
          bannedAt: now,
          bannedUntil,
          vulgarWarningCount: nextTotalWarnings,
          vulgarStageWarnings: 0,
          vulgarBanStage: 1,
          lastVulgarWarningAt: now,
        },
      });

      return {
        banned: true,
        banDurationLabel: '1 Bulan',
        bannedUntil: bannedUntil.toISOString(),
        totalWarnings: nextTotalWarnings,
        warningsInStage: 0,
        stageLimit: 3,
        banStage: 1,
        message: `AKUN DIBAN OTOMATIS SELAMA 1 BULAN! Anda telah melebihi 3x peringatan konten vulgar. File ditolak dan akun diblokir hingga ${formatBanUntilIndonesian(bannedUntil)}.`,
      };
    }

    // Tahap 1: Sudah pernah ban 1 bulan -> jika 3x lagi -> Auto-Ban 1 Tahun (365 hari)
    if (user.vulgarBanStage === 1) {
      if (nextStageWarnings < 3) {
        await this.prisma.user.update({
          where: { username },
          data: {
            vulgarWarningCount: nextTotalWarnings,
            vulgarStageWarnings: nextStageWarnings,
            lastVulgarWarningAt: now,
          },
        });

        const remaining = 3 - nextStageWarnings;
        return {
          banned: false,
          totalWarnings: nextTotalWarnings,
          warningsInStage: nextStageWarnings,
          stageLimit: 3,
          banStage: 1,
          message: `PERINGATAN VULGAR LANJUTAN (${nextStageWarnings}/3)! ${summaryReason} File tidak dapat dikirim. ${remaining} pelanggaran lagi akan memicu BAN OTOMATIS selama 1 tahun!`,
        };
      }

      // Pelanggaran ke-3 setelah ban 1 bulan -> Auto-Ban 1 Tahun (365 hari)
      const bannedUntil = addDays(now, 365);
      const banReason = `Auto-Ban 1 Tahun: Mengulangi pelanggaran konten vulgar sebanyak 3x setelah masa ban 1 bulan (${summaryReason}). Berlaku hingga ${formatBanUntilIndonesian(bannedUntil)}.`;

      await this.prisma.user.update({
        where: { username },
        data: {
          isBanned: true,
          banReason,
          bannedAt: now,
          bannedUntil,
          vulgarWarningCount: nextTotalWarnings,
          vulgarStageWarnings: 0,
          vulgarBanStage: 2,
          lastVulgarWarningAt: now,
        },
      });

      return {
        banned: true,
        banDurationLabel: '1 Tahun',
        bannedUntil: bannedUntil.toISOString(),
        totalWarnings: nextTotalWarnings,
        warningsInStage: 0,
        stageLimit: 3,
        banStage: 2,
        message: `AKUN DIBAN OTOMATIS SELAMA 1 TAHUN! Anda mengulangi pelanggaran konten vulgar 3x setelah ban 1 bulan. File ditolak dan akun diblokir hingga ${formatBanUntilIndonesian(bannedUntil)}.`,
      };
    }

    // Tahap >= 2: Sudah pernah ban 1 tahun -> jika ada lagi -> Auto-Ban Permanen
    const banReason = `Auto-Ban Permanen: Mengulangi pelanggaran konten vulgar setelah masa ban 1 tahun (${summaryReason}).`;

    await this.prisma.user.update({
      where: { username },
      data: {
        isBanned: true,
        banReason,
        bannedAt: now,
        bannedUntil: null,
        vulgarWarningCount: nextTotalWarnings,
        vulgarStageWarnings: 0,
        vulgarBanStage: 3,
        lastVulgarWarningAt: now,
      },
    });

    return {
      banned: true,
      banDurationLabel: 'Permanen',
      bannedUntil: null,
      totalWarnings: nextTotalWarnings,
      warningsInStage: 0,
      stageLimit: 1,
      banStage: 3,
      message: `AKUN DIBAN PERMANEN! Anda kembali melanggar kebijakan konten vulgar setelah masa ban 1 tahun. File ditolak dan akun Anda diblokir secara permanen.`,
    };
  }

  async assertCleanOrPenalize(params: {
    username: string;
    texts?: Array<{ label: string; value?: string | null }>;
    files?: Express.Multer.File[];
  }): Promise<void> {
    const inspection = await this.inspectSubmission({
      texts: params.texts,
      files: params.files,
    });

    if (!inspection.isVulgar) return;

    // Hapus segera semua file yang terlanjur diunggah ke disk agar tidak tersimpan
    this.cleanupUploadedFiles(params.files);

    const penalty = await this.recordVulgarViolation(
      params.username,
      inspection.reasons,
    );

    throw new ForbiddenException({
      statusCode: 403,
      error: penalty.banned ? 'Account Auto-Banned' : 'Vulgar Content Blocked',
      code: penalty.banned ? 'ACCOUNT_AUTO_BANNED' : 'VULGAR_CONTENT_WARNING',
      message: penalty.message,
      moderation: {
        blocked: true,
        reasons: inspection.reasons,
        flaggedFiles: inspection.flaggedFiles,
        ...penalty,
      },
    });
  }
}
