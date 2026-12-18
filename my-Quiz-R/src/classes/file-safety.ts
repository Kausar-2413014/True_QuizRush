import * as path from 'path';

export type FileRiskCategory = 'executable' | 'script' | 'web' | 'safe';

export interface FileSafetyResult {
  isRisky: boolean;
  extension: string;
  category: FileRiskCategory;
  warningMessage?: string;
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
  return path.extname(cleanName).toLowerCase();
}

export function inspectFileSafety(fileName: string): FileSafetyResult {
  const ext = getFileExtension(fileName);
  if (!ext) {
    return {
      isRisky: false,
      extension: '',
      category: 'safe',
    };
  }

  if (EXECUTABLE_EXTENSIONS.has(ext)) {
    return {
      isRisky: true,
      extension: ext,
      category: 'executable',
      warningMessage: `File bertipe ${ext} termasuk file eksekusi yang berpotensi berbahaya jika dijalankan.`,
    };
  }

  if (SCRIPT_EXTENSIONS.has(ext)) {
    return {
      isRisky: true,
      extension: ext,
      category: 'script',
      warningMessage: `File bertipe ${ext} termasuk file skrip/perintah yang berpotensi menjalankan kode pada perangkat.`,
    };
  }

  if (WEB_CODE_EXTENSIONS.has(ext)) {
    return {
      isRisky: true,
      extension: ext,
      category: 'web',
      warningMessage: `File bertipe ${ext} termasuk file kode web/markup yang berpotensi menjalankan skrip jika dibuka langsung.`,
    };
  }

  return {
    isRisky: false,
    extension: ext,
    category: 'safe',
  };
}

export function isRiskyFilename(fileName: string): boolean {
  return inspectFileSafety(fileName).isRisky;
}
