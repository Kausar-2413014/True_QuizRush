'use client';

import React, { useState, FormEvent } from 'react';
import { Mail, Lock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { usePopup } from '@/app/components/PopupProvider';
import { apiClient } from '@/app/lib/api-client';

interface LoginFormProps {
  onSwitchMode: () => void;
}

export default function LoginForm({ onSwitchMode }: LoginFormProps) {
  const [identifier, setIdentifier] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const router = useRouter();
  const { showError } = usePopup();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      await apiClient.login(identifier, password);
      router.push('/Dashboard');
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Username atau Password salah!';
      await showError(message, 'Login Gagal');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="text-center mb-6 mt-2">
        <h2 className="font-heading text-2xl font-bold text-[#0A1B2E]">Welcome Back,</h2>
        <p className="text-xs text-[#557392] font-medium mt-1">Log in now to continue</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative flex items-center">
          <Mail className="absolute left-4 w-5 h-5 text-[#F2F6FB]/90 z-10 pointer-events-none" />
          <input
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="Email Address / Username"
            required
            className="w-full pl-12 pr-4 py-3.5 bg-[#557392] text-[#F2F6FB] placeholder-[#E1E8F0]/80 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#112A46] transition-colors"
          />
        </div>

        <div className="relative flex items-center">
          <Lock className="absolute left-4 w-5 h-5 text-[#F2F6FB]/90 z-10 pointer-events-none" />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            required
            className="w-full pl-12 pr-4 py-3.5 bg-[#557392] text-[#F2F6FB] placeholder-[#E1E8F0]/80 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#112A46] transition-colors"
          />
        </div>

        <div className="flex justify-end pt-0.5">
          <button 
            type="button"
            onClick={() => router.push('/Login/ForgotPassword')}
            className="text-xs font-semibold text-[#34506D] hover:text-[#112A46] transition-colors cursor-pointer"
          >
            Forget password?
          </button>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3.5 bg-[#112A46] hover:bg-[#1B3B5A] active:scale-[0.99] text-[#F2F6FB] font-bold rounded-xl shadow-sm transition-all duration-150 mt-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isSubmitting ? 'Memproses...' : 'Login'}
        </button>
      </form>

      <div className="text-center mt-6 text-xs text-[#34506D] font-medium">
        Don’t have an account?{' '}
        <button onClick={onSwitchMode} className="font-bold text-[#0A1B2E] hover:underline cursor-pointer">
          Sign Up
        </button>
      </div>
    </>
  );
}