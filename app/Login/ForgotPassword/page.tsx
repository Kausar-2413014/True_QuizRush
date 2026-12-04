'use client';

import React, { useState, FormEvent } from 'react';
import { Mail, ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { usePopup } from '@/app/components/PopupProvider';

export default function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const router = useRouter();
  const { showSuccess, showError } = usePopup();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ identifier }),
      });

      const data = await res.json();

      if (res.ok) {
        await showSuccess(
          data.message || 'Link reset password telah dikirim. Cek console terminal untuk link.',
          'Request Berhasil',
          'OK'
        );
        
        // Jika development mode, tampilkan link
        if (data.resetUrl) {
          console.log('Reset URL:', data.resetUrl);
        }
        
        // Redirect ke login setelah 2 detik
        setTimeout(() => {
          router.push('/Login');
        }, 2000);
      } else {
        await showError(
          data.error || 'Terjadi kesalahan',
          'Request Gagal'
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

  return (
    <div className="relative min-h-screen w-full bg-[#0b1026] flex items-center justify-center p-4 overflow-hidden select-none">
      
      {/* Background Decor (sama seperti Login page) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-cyan-500/20 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-20 right-10 w-80 h-80 bg-blue-500/20 rounded-full blur-[120px]"></div>
      </div>

      {/* Main Card */}
      <div className="relative w-full max-w-sm bg-white rounded-3xl px-8 pt-16 pb-10 shadow-[0_0_35px_rgba(0,195,255,0.9),0_0_15px_rgba(0,140,255,0.7)] border-2 border-cyan-400 z-10">
        
        {/* Back Button */}
        <button
          onClick={() => router.push('/Login')}
          className="absolute top-6 left-6 p-2 text-gray-600 hover:text-blue-600 transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Forgot Password?</h2>
          <p className="text-xs text-gray-500 font-medium mt-2">
            Masukkan username Anda untuk reset password
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative flex items-center">
            <Mail className="absolute left-4 w-5 h-5 text-white/90 z-10 pointer-events-none" />
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Username"
              required
              disabled={isLoading}
              className="w-full pl-12 pr-4 py-3.5 bg-[#3b73c4] text-white placeholder-blue-100/70 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-cyan-300 shadow-inner transition-all disabled:opacity-50"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 bg-[#0084ff] hover:bg-[#0073e6] active:scale-[0.98] text-white font-bold rounded-xl shadow-md transition-all duration-200 mt-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Mengirim...' : 'Kirim Link Reset'}
          </button>
        </form>

        <div className="text-center mt-6 text-xs text-gray-600 font-medium">
          Ingat password Anda?{' '}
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
