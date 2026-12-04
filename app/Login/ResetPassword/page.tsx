'use client';

import React, { useState, FormEvent, useEffect, Suspense } from 'react';
import { Lock, Eye, EyeOff } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { usePopup } from '@/app/components/PopupProvider';

function ResetPasswordForm() {
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [token, setToken] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showSuccess, showError } = usePopup();

  useEffect(() => {
    const tokenParam = searchParams.get('token');
    if (!tokenParam) {
      showError('Token reset password tidak valid', 'Token Tidak Ada').then(() => {
        router.push('/Login');
      });
    } else {
      setToken(tokenParam);
    }
  }, [searchParams, router, showError]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!token) {
      await showError('Token tidak valid', 'Error');
      return;
    }

    if (newPassword !== confirmPassword) {
      await showError('Password dan konfirmasi password tidak cocok', 'Password Tidak Cocok');
      return;
    }

    if (newPassword.length < 6) {
      await showError('Password minimal 6 karakter', 'Password Terlalu Pendek');
      return;
    }

    setIsLoading(true);
    
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token, newPassword }),
      });

      const data = await res.json();

      if (res.ok) {
        await showSuccess(
          data.message || 'Password berhasil diubah! Silakan login dengan password baru.',
          'Reset Password Berhasil',
          'Ke Halaman Login'
        );
        
        router.push('/Login');
      } else {
        await showError(
          data.error || 'Terjadi kesalahan',
          'Reset Password Gagal'
        );
      }
    } catch (error) {
      console.error('Error:', error);
      await showError(
        'Terjadi kesalahan saat menghubungi server.',
        'Koneksi Bermasalah'
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="relative min-h-screen w-full bg-[#0b1026] flex items-center justify-center">
        <div className="text-white text-center">
          <p className="text-lg">Memvalidasi token...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full bg-[#0b1026] flex items-center justify-center p-4 overflow-hidden select-none">
      
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-cyan-500/20 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-20 right-10 w-80 h-80 bg-blue-500/20 rounded-full blur-[120px]"></div>
      </div>

      {/* Main Card */}
      <div className="relative w-full max-w-sm bg-white rounded-3xl px-8 pt-16 pb-10 shadow-[0_0_35px_rgba(0,195,255,0.9),0_0_15px_rgba(0,140,255,0.7)] border-2 border-cyan-400 z-10">
        
        {/* Header */}
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Reset Password</h2>
          <p className="text-xs text-gray-500 font-medium mt-2">
            Masukkan password baru Anda
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative flex items-center">
            <Lock className="absolute left-4 w-5 h-5 text-white/90 z-10 pointer-events-none" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Password Baru"
              required
              disabled={isLoading}
              className="w-full pl-12 pr-12 py-3.5 bg-[#3b73c4] text-white placeholder-blue-100/70 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-cyan-300 shadow-inner transition-all disabled:opacity-50"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 text-white/80 hover:text-white z-10"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>

          <div className="relative flex items-center">
            <Lock className="absolute left-4 w-5 h-5 text-white/90 z-10 pointer-events-none" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Konfirmasi Password Baru"
              required
              disabled={isLoading}
              className="w-full pl-12 pr-4 py-3.5 bg-[#3b73c4] text-white placeholder-blue-100/70 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-cyan-300 shadow-inner transition-all disabled:opacity-50"
            />
          </div>

          <div className="text-xs text-gray-600 mt-2">
            * Password minimal 6 karakter
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 bg-[#0084ff] hover:bg-[#0073e6] active:scale-[0.98] text-white font-bold rounded-xl shadow-md transition-all duration-200 mt-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Mereset Password...' : 'Reset Password'}
          </button>
        </form>

        <div className="text-center mt-6 text-xs text-gray-600 font-medium">
          Kembali ke{' '}
          <button 
            onClick={() => router.push('/Login')} 
            className="font-bold text-gray-900 hover:underline"
          >
            Login
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
      <div className="relative min-h-screen w-full bg-[#0b1026] flex items-center justify-center">
        <div className="text-white text-center">
          <p className="text-lg">Loading...</p>
        </div>
      </div>
    }>
      <ResetPasswordForm />
    </Suspense>
  );
}
