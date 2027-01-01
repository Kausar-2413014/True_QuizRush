'use client';

import React, { useState, FormEvent, useEffect, Suspense } from 'react';
import { Lock, Eye, EyeOff } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { usePopup } from '@/app/components/PopupProvider';
import { apiClient } from '@/app/lib/api-client';

function ResetPasswordForm() {
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const { showSuccess, showError } = usePopup();

  useEffect(() => {
    if (!token) {
      showError('Token reset password tidak valid', 'Token Tidak Ada').then(() => {
        router.push('/Login');
      });
    }
  }, [token, router, showError]);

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
      const data = await apiClient.resetPassword(token, newPassword);

      await showSuccess(
        data.message || 'Password berhasil diubah! Silakan login dengan password baru.',
        'Reset Password Berhasil',
        'Ke Halaman Login'
      );

      router.push('/Login');
    } catch (error: unknown) {
      console.error('Error:', error);
      const message = error instanceof Error ? error.message : 'Terjadi kesalahan';
      await showError(message, 'Reset Password Gagal');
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
    <div className="relative min-h-screen w-full bg-[#112A46] flex items-center justify-center p-4 overflow-hidden select-none">
      
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-[#557392]/25 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-20 right-10 w-80 h-80 bg-[#1B3B5A]/45 rounded-full blur-[120px]"></div>
      </div>

      {/* Main Card (Arctic Haze) */}
      <div className="relative w-full max-w-sm bg-[#F2F6FB] rounded-3xl px-8 pt-16 pb-10 shadow-2xl shadow-[#0A1B2E]/55 border border-[#C4D2E1] z-10">
        
        {/* Header */}
        <div className="text-center mb-6">
          <h2 className="font-heading text-2xl font-bold text-[#0A1B2E]">Reset Password</h2>
          <p className="text-xs text-[#557392] font-medium mt-2">
            Masukkan password baru Anda
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative flex items-center">
            <Lock className="absolute left-4 w-5 h-5 text-[#F2F6FB]/90 z-10 pointer-events-none" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Password Baru"
              required
              disabled={isLoading}
              className="w-full pl-12 pr-12 py-3.5 bg-[#557392] text-[#F2F6FB] placeholder-[#E1E8F0]/80 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#112A46] transition-colors disabled:opacity-50"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 text-[#F2F6FB]/80 hover:text-white z-10 cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>

          <div className="relative flex items-center">
            <Lock className="absolute left-4 w-5 h-5 text-[#F2F6FB]/90 z-10 pointer-events-none" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Konfirmasi Password Baru"
              required
              disabled={isLoading}
              className="w-full pl-12 pr-4 py-3.5 bg-[#557392] text-[#F2F6FB] placeholder-[#E1E8F0]/80 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#112A46] transition-colors disabled:opacity-50"
            />
          </div>

          <div className="text-xs text-[#34506D] mt-2">
            * Password minimal 6 karakter
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 bg-[#112A46] hover:bg-[#1B3B5A] active:scale-[0.99] text-[#F2F6FB] font-bold rounded-xl shadow-sm transition-all duration-150 mt-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isLoading ? 'Mereset Password...' : 'Reset Password'}
          </button>
        </form>

        <div className="text-center mt-6 text-xs text-[#34506D] font-medium">
          Kembali ke{' '}
          <button 
            onClick={() => router.push('/Login')} 
            className="font-bold text-[#0A1B2E] hover:underline cursor-pointer"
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
      <div className="relative min-h-screen w-full bg-[#112A46] flex items-center justify-center">
        <div className="text-[#F2F6FB] text-center">
          <p className="text-lg">Loading...</p>
        </div>
      </div>
    }>
      <ResetPasswordForm />
    </Suspense>
  );
}
