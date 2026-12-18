import type { AttachmentFile } from '@/app/types/api';

export type FileRiskCategory = 'executable' | 'script' | 'web' | 'safe';

export interface FileSafetyInfo {
  isRisky: boolean;
  extension: string;
  category: FileRiskCategory;
  categoryLabel: string;
  warningMessage: string;
}

const EXECUTABLE_EXTENSIONS = new Set([
  '.exe',
  '.msi',
  '.com',
  '.dll',
  '.scr',
  '.pif',
  '.apk',
  '.jar',
  '.app',
  '.deb',
  '.rpm',
  '.bin',
  '.out',
]);

const SCRIPT_EXTENSIONS = new Set([
  '.bat',
  '.cmd',
  '.ps1',
  '.psm1',
  '.sh',
  '.sa',
  '.bash',
  '.zsh',
  '.vbs',
  '.vbe',
  '.jse',
  '.wsf',
  '.wsh',
  '.hta',
  '.reg',
  '.js',
  '.mjs',
  '.cjs',
  '.py',
  '.rb',
  '.pl',
]);

const WEB_CODE_EXTENSIONS = new Set([
  '.html',
  '.htm',
  '.xhtml',
  '.php',
  '.phtml',
  '.jsp',
  '.asp',
  '.aspx',
  '.svg',
  '.xml',
]);

export function getFileExtension(fileName: string): string {
  const cleanName = (fileName || '').split('?')[0].split('#')[0].trim();
  const lastDot = cleanName.lastIndexOf('.');
  if (lastDot <= 0 || lastDot === cleanName.length - 1) return '';
  return cleanName.slice(lastDot).toLowerCase();
}

export function inspectFileSafety(fileName: string): FileSafetyInfo {
  const ext = getFileExtension(fileName);
  if (!ext) {
    return {
      isRisky: false,
      extension: '',
      category: 'safe',
      categoryLabel: 'Aman',
      warningMessage: '',
    };
  }

  if (EXECUTABLE_EXTENSIONS.has(ext)) {
    return {
      isRisky: true,
      extension: ext,
      category: 'executable',
      categoryLabel: 'File Eksekusi',
      warningMessage: `File ${ext} termasuk file eksekusi yang berpotensi berbahaya jika dijalankan.`,
    };
  }

  if (SCRIPT_EXTENSIONS.has(ext)) {
    return {
      isRisky: true,
      extension: ext,
      category: 'script',
      categoryLabel: 'File Skrip / Perintah',
      warningMessage: `File ${ext} termasuk skrip/perintah yang dapat menjalankan kode pada perangkat.`,
    };
  }

  if (WEB_CODE_EXTENSIONS.has(ext)) {
    return {
      isRisky: true,
      extension: ext,
      category: 'web',
      categoryLabel: 'File Kode Web',
      warningMessage: `File ${ext} termasuk file kode web/markup yang berpotensi menjalankan skrip jika dibuka langsung.`,
    };
  }

  return {
    isRisky: false,
    extension: ext,
    category: 'safe',
    categoryLabel: 'Aman',
    warningMessage: '',
  };
}

export function inspectAttachmentSafety(file: AttachmentFile): FileSafetyInfo {
  const checked = inspectFileSafety(file.name || file.url || '');
  if (checked.isRisky) {
    return {
      ...checked,
      warningMessage: file.warningMessage || checked.warningMessage,
    };
  }
  if (file.isRisky) {
    return {
      isRisky: true,
      extension: checked.extension,
      category: 'script',
      categoryLabel: 'File Berisiko',
      warningMessage:
        file.warningMessage ||
        'File ini ditandai berpotensi berbahaya. Pastikan sumber file tepercaya sebelum dibuka.',
    };
  }
  return checked;
}

export function isSafePreviewImage(file: AttachmentFile): boolean {
  if (inspectAttachmentSafety(file).isRisky) return false;
  return (
    file.type?.startsWith('image/') ||
    /\.(jpg|jpeg|png|gif|webp)$/i.test(file.url || file.name || '')
  );
}

export function formatRiskyFilesList(fileNames: string[]): string {
  if (fileNames.length <= 3) {
    return fileNames.join(', ');
  }
  return `${fileNames.slice(0, 3).join(', ')} (+${fileNames.length - 3} file lainnya)`;
}

const CLIENT_VULGAR_SUBSTRINGS = [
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
  'sange',
  'mesum',
  'cabul',
  'vulgar',
  'pelacur',
  'lonte',
  'openbo',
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
  'pussy',
  'dildo',
  'cumshot',
  'creampie',
  'bdsm',
  'erotic',
  'striptease',
  'topless',
  'bottomless',
  'sextape',
  'blowjob',
  'handjob',
  'threesome',
  'gangbang',
  'nsfw',
  'nudity',
  'naked',
  'nudes',
  'tobrut',
  'syur',
  'porn',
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
  'erotis',
];

const CLIENT_VULGAR_TOKENS = new Set([
  'sex',
  'seks',
  'xxx',
  'jav',
  'milf',
  'psk',
  'vcs',
  'ewe',
  'coli',
  'bj',
  'cock',
  'dick',
  'tits',
  'nude',
  'fuck',
  'fucking',
  'slut',
  'whore',
  'horny',
  'anal',
  'cum',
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

const CLIENT_VULGAR_PHRASES = [
  'minim pakaian',
  'pakaian minim',
  'busana minim',
  'baju minim',
  'baju terbuka',
  'pakaian terbuka',
  'telanjang dada',
  'tanpa baju',
  'tanpa atasan',
  'buka baju',
  'lepas baju',
  'baju renang',
  'pakaian renang',
  'pakaian dalam',
  'celana dalam',
  'half naked',
  'semi nude',
  'scantily clad',
  'hot girl',
  'hot boy',
  'hot woman',
  'hot man',
  'pamer dada',
  'pamer perut',
  'pamer tubuh',
  'pamer badan',
];

export function detectSuspiciousVulgarName(rawName: string): string | null {
  if (!rawName || !rawName.trim()) return null;
  const normalized = rawName
    .toLowerCase()
    .replace(/0/g, 'o')
    .replace(/1/g, 'i')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/7/g, 't')
    .replace(/@/g, 'a')
    .replace(/\$/g, 's');
  const spaced = normalized.replace(/[^a-z0-9]+/g, ' ').trim();
  const collapsed = normalized
    .replace(/[^a-z0-9]+/g, '')
    .replace(/(.)\1{2,}/g, '$1');
  const tokens = spaced.split(/\s+/).filter(Boolean);

  for (const phrase of CLIENT_VULGAR_PHRASES) {
    if (spaced.includes(phrase)) return phrase;
  }
  for (const token of tokens) {
    if (CLIENT_VULGAR_TOKENS.has(token)) return token;
  }
  for (const kw of CLIENT_VULGAR_SUBSTRINGS) {
    if (spaced.includes(kw) || collapsed.includes(kw)) return kw;
  }
  return null;
}
