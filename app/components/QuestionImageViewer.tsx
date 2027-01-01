'use client';

import React, { useState } from 'react';
import { Expand, ImageOff, X } from 'lucide-react';
import { resolveMediaUrl } from '@/app/lib/avatars';

interface QuestionImageViewerProps {
  imageUrl?: string | null;
  alt?: string;
  compact?: boolean;
  className?: string;
}

/**
 * Menampilkan gambar soal (opsional) secara responsif dengan dukungan
 * pratinjau ukuran penuh (lightbox modal) ketika diklik oleh siswa atau guru.
 */
export default function QuestionImageViewer({
  imageUrl,
  alt = 'Gambar Soal',
  compact = false,
  className = '',
}: QuestionImageViewerProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const [zoomOpen, setZoomOpen] = useState<boolean>(false);

  const resolvedUrl = resolveMediaUrl(imageUrl);
  if (!resolvedUrl) return null;

  const isFailed = failedUrl === resolvedUrl;

  if (isFailed) {
    return (
      <div
        className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-rose-950/40 border border-rose-400/30 text-xs text-rose-200 ${className}`}
      >
        <ImageOff className="w-4 h-4 shrink-0" />
        <span>Gambar soal gagal dimuat</span>
      </div>
    );
  }

  return (
    <>
      <div
        className={`relative group inline-block rounded-2xl overflow-hidden bg-[#E1E8F0] border border-[#C4D2E1] ${className}`}
      >
        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          title="Klik untuk memperbesar gambar soal"
          className="block relative cursor-zoom-in focus:outline-none"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={resolvedUrl}
            alt={alt}
            onError={() => setFailedUrl(resolvedUrl)}
            className={`block mx-auto object-contain ${
              compact
                ? 'max-h-36 sm:max-h-44 w-auto max-w-full'
                : 'max-h-56 sm:max-h-72 w-auto max-w-full'
            }`}
          />
          <span className="absolute bottom-2 right-2 px-2 py-1 rounded-lg bg-[#112A46]/85 border border-[#557392] text-[10px] font-bold text-[#F2F6FB] opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1">
            <Expand className="w-3 h-3" />
            <span>Perbesar</span>
          </span>
        </button>
      </div>

      {zoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setZoomOpen(false)}
          className="fixed inset-0 z-50 bg-[#0A1B2E]/88 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl max-h-[90vh] flex flex-col items-center gap-3"
          >
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              aria-label="Tutup pratinjau gambar"
              className="self-end p-2 rounded-full bg-[#112A46] hover:bg-[#34506D] text-[#F2F6FB] border border-[#557392] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={resolvedUrl}
              alt={alt}
              className="max-w-full max-h-[80vh] rounded-2xl object-contain border border-[#C4D2E1] bg-[#F2F6FB]"
            />
          </div>
        </div>
      )}
    </>
  );
}
