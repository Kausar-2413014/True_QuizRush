'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Background from './components/Background';
import LoginForm from './components/LoginForm';
import SignUpForm from './components/SignUpForm';
import { apiClient } from '@/app/lib/api-client';

export default function AuthPage(): React.JSX.Element {
  // State untuk mengontrol tampilan mana yang aktif
  const [isLoginView, setIsLoginView] = useState<boolean>(true);

  useEffect(() => {
    // Pastikan sesi lama bersih saat pengguna masuk ke halaman Login
    apiClient.clearToken();
  }, []);

  return (
    <div className="relative min-h-screen w-full bg-[#0b1026] flex items-center justify-center p-4 overflow-hidden select-none">
      
      {/* Background Decor Component */}
      <Background />

      {/* KOTAK UTAMA LOGIN/SIGNUP */}
      <div className="relative w-full max-w-sm bg-white rounded-3xl px-8 pt-20 pb-10 shadow-[0_0_35px_rgba(0,195,255,0.9),0_0_15px_rgba(0,140,255,0.7)] border-2 border-cyan-400 z-10">
        
        {/* Logo (Posisi di atas kotak) */}
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center">
          <div className="relative w-36 h-36 drop-shadow-[0_10px_15px_rgba(0,0,0,0.5)]">
            <Image
              src="/quiz-rush-logo.svg"
              alt="Quiz Rush Logo"
              width={144}
              height={144}
              priority
              className="w-full h-full object-contain"
            />
          </div>
        </div>

        {/* Render Form Berdasarkan State */}
        {isLoginView ? (
          <LoginForm onSwitchMode={() => setIsLoginView(false)} />
        ) : (
          <SignUpForm onSwitchMode={() => setIsLoginView(true)} />
        )}
        
      </div>
    </div>
  );
}
