'use client';

import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import QuizRushPopup, { PopupVariant } from './QuizRushPopup';

interface PopupOptions {
  variant?: PopupVariant;
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  destructive?: boolean;
}

interface ActivePopupState extends PopupOptions {
  isConfirmMode: boolean;
}

interface PopupContextValue {
  showPopup: (options: PopupOptions) => Promise<void>;
  showSuccess: (message: string, title?: string, confirmText?: string) => Promise<void>;
  showError: (message: string, title?: string, confirmText?: string) => Promise<void>;
  showWarning: (message: string, title?: string, confirmText?: string) => Promise<void>;
  showConfirm: (options: Omit<PopupOptions, 'variant'> & { variant?: 'confirm' | 'warning' | 'error' }) => Promise<boolean>;
}

const PopupContext = createContext<PopupContextValue | null>(null);

export function PopupProvider({ children }: { children: React.ReactNode }) {
  const [popup, setPopup] = useState<ActivePopupState | null>(null);
  const resolverRef = useRef<((result: boolean) => void) | null>(null);

  const settleAndClose = useCallback((result: boolean) => {
    const resolve = resolverRef.current;
    resolverRef.current = null;
    setPopup(null);
    if (resolve) resolve(result);
  }, []);

  const openPopup = useCallback((options: PopupOptions, isConfirmMode: boolean) => {
    if (resolverRef.current) {
      resolverRef.current(false);
      resolverRef.current = null;
    }
    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
      setPopup({ ...options, isConfirmMode });
    });
  }, []);

  const showPopup = useCallback(
    async (options: PopupOptions) => {
      await openPopup(options, false);
    },
    [openPopup]
  );

  const showSuccess = useCallback(
    async (message: string, title = 'Berhasil!', confirmText = 'Lanjutkan') => {
      await openPopup({ variant: 'success', title, message, confirmText }, false);
    },
    [openPopup]
  );

  const showError = useCallback(
    async (message: string, title = 'Oh, Maaf!', confirmText = 'Coba Lagi') => {
      await openPopup({ variant: 'error', title, message, confirmText }, false);
    },
    [openPopup]
  );

  const showWarning = useCallback(
    async (message: string, title = 'Perhatian!', confirmText = 'Mengerti') => {
      await openPopup({ variant: 'warning', title, message, confirmText }, false);
    },
    [openPopup]
  );

  const showConfirm = useCallback(
    async (
      options: Omit<PopupOptions, 'variant'> & {
        variant?: 'confirm' | 'warning' | 'error';
      }
    ) => {
      return openPopup(
        {
          variant: options.variant ?? 'confirm',
          title: options.title ?? 'Konfirmasi',
          message: options.message,
          confirmText: options.confirmText ?? 'Ya, Lanjutkan',
          cancelText: options.cancelText ?? 'Batal',
          destructive: options.destructive,
        },
        true
      );
    },
    [openPopup]
  );

  return (
    <PopupContext.Provider
      value={{ showPopup, showSuccess, showError, showWarning, showConfirm }}
    >
      {children}

      <QuizRushPopup
        isOpen={Boolean(popup)}
        variant={popup?.variant ?? 'success'}
        title={popup?.title}
        message={popup?.message ?? ''}
        confirmText={popup?.confirmText}
        cancelText={popup?.isConfirmMode ? popup?.cancelText ?? 'Batal' : undefined}
        destructive={popup?.destructive}
        onConfirm={() => settleAndClose(true)}
        onCancel={popup?.isConfirmMode ? () => settleAndClose(false) : undefined}
        onClose={() => settleAndClose(false)}
      />
    </PopupContext.Provider>
  );
}

export function usePopup(): PopupContextValue {
  const ctx = useContext(PopupContext);
  if (!ctx) {
    throw new Error('usePopup must be used within a PopupProvider');
  }
  return ctx;
}
