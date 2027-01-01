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
    <div className="relative min-h-screen w-full bg-[#112A46] flex items-center justify-center p-4 overflow-hidden select-none">
      
      {/* Background Decor Component */}
      <Background />

      {/* KOTAK UTAMA LOGIN/SIGNUP (Arctic Haze) */}
      <div className="relative w-full max-w-sm bg-[#F2F6FB] rounded-3xl px-8 pt-20 pb-10 shadow-2xl shadow-[#0A1B2E]/55 border border-[#C4D2E1] z-10">
        
        {/* Logo (Posisi di atas kotak) */}
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center">
          <div className="relative w-36 h-36 drop-shadow-[0_10px_18px_rgba(0,0,0,0.45)]">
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
