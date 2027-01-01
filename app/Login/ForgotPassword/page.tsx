'use client';

import React, { useState, FormEvent } from 'react';
import { Mail, ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { usePopup } from '@/app/components/PopupProvider';
import { apiClient } from '@/app/lib/api-client';

export default function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const router = useRouter();
  const { showSuccess, showError } = usePopup();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const data = await apiClient.forgotPassword(identifier);

      await showSuccess(
        data.message || 'Link reset password telah dikirim. Cek console terminal untuk link.',
        'Request Berhasil',
        'OK'
      );

      if (data.resetUrl) {
        console.log('Reset URL:', data.resetUrl);
      }

      setTimeout(() => {
        router.push('/Login');
      }, 2000);
    } catch (error: unknown) {
      console.error('Error:', error);
      const message = error instanceof Error ? error.message : 'Terjadi kesalahan';
      await showError(message, 'Request Gagal');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#112A46] flex items-center justify-center p-4 overflow-hidden select-none">
      
      {/* Background Decor (Midnight Blue) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-[#557392]/25 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-20 right-10 w-80 h-80 bg-[#1B3B5A]/45 rounded-full blur-[120px]"></div>
      </div>

      {/* Main Card (Arctic Haze) */}
      <div className="relative w-full max-w-sm bg-[#F2F6FB] rounded-3xl px-8 pt-16 pb-10 shadow-2xl shadow-[#0A1B2E]/55 border border-[#C4D2E1] z-10">
        
        {/* Back Button */}
        <button
          onClick={() => router.push('/Login')}
          className="absolute top-6 left-6 p-2 text-[#34506D] hover:text-[#0A1B2E] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <h2 className="font-heading text-2xl font-bold text-[#0A1B2E]">Forgot Password?</h2>
          <p className="text-xs text-[#557392] font-medium mt-2">
            Masukkan username Anda untuk reset password
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative flex items-center">
            <Mail className="absolute left-4 w-5 h-5 text-[#F2F6FB]/90 z-10 pointer-events-none" />
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Username"
              required
              disabled={isLoading}
              className="w-full pl-12 pr-4 py-3.5 bg-[#557392] text-[#F2F6FB] placeholder-[#E1E8F0]/80 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#112A46] transition-colors disabled:opacity-50"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 bg-[#112A46] hover:bg-[#1B3B5A] active:scale-[0.99] text-[#F2F6FB] font-bold rounded-xl shadow-sm transition-all duration-150 mt-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isLoading ? 'Mengirim...' : 'Kirim Link Reset'}
          </button>
        </form>

        <div className="text-center mt-6 text-xs text-[#34506D] font-medium">
          Ingat password Anda?{' '}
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
