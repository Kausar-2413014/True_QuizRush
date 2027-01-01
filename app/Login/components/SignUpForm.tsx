'use client';

import React, { useState, FormEvent } from 'react';
import { User, Lock, GraduationCap, AtSign } from 'lucide-react';
import { usePopup } from '@/app/components/PopupProvider';
import { apiClient } from '@/app/lib/api-client';
import { SCHOOL_LEVEL_OPTIONS } from '@/app/lib/school-level';

interface SignUpFormProps {
  onSwitchMode: () => void;
}

export default function SignUpForm({ onSwitchMode }: SignUpFormProps) {
  const { showSuccess, showError } = usePopup();
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [formData, setFormData] = useState({
    name: '',
    schoolLevel: 'SD',
    username: '',
    password: '',
    role: 'Student'
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (formData.password.length < 6) {
      await showError('Password minimal 6 karakter.', 'Password Terlalu Pendek');
      return;
    }

    setIsSubmitting(true);
    try {
      await apiClient.signup(formData);
      await showSuccess(
        'Sign Up Berhasil! Silakan Login dengan akun baru Anda.',
        'Akun Terdaftar!',
        'Ke Halaman Login'
      );
      onSwitchMode(); // Otomatis pindah ke tampilan Login
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Pendaftaran gagal.';
      await showError(message, 'Gagal Mendaftar');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="text-center mb-6 mt-2">
        <h2 className="font-heading text-2xl font-bold text-slate-900">Create Account</h2>
        <p className="text-xs text-slate-500 font-medium mt-1">Join us to start learning</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Name */}
        <div className="relative flex items-center">
          <User className="absolute left-4 w-5 h-5 text-[#F2F6FB]/90 z-10 pointer-events-none" />
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Full Name"
            required
            className="w-full pl-12 pr-4 py-3.5 bg-[#557392] text-[#F2F6FB] placeholder-[#E1E8F0]/80 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#112A46] transition-colors"
          />
        </div>

        {/* Username */}
        <div className="relative flex items-center">
          <AtSign className="absolute left-4 w-5 h-5 text-[#F2F6FB]/90 z-10 pointer-events-none" />
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            placeholder="Username"
            required
            className="w-full pl-12 pr-4 py-3.5 bg-[#557392] text-[#F2F6FB] placeholder-[#E1E8F0]/80 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#112A46] transition-colors"
          />
        </div>

        {/* Jenjang Sekolah Dropdown */}
        <div className="relative flex items-center">
          <GraduationCap className="absolute left-4 w-5 h-5 text-[#F2F6FB]/90 z-10 pointer-events-none" />
          <select
            name="schoolLevel"
            value={formData.schoolLevel}
            onChange={handleChange}
            className="w-full pl-12 pr-4 py-3.5 bg-[#557392] text-[#F2F6FB] rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#112A46] transition-colors appearance-none"
          >
            {SCHOOL_LEVEL_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-[#112A46] text-[#F2F6FB]">
                {opt.description}
              </option>
            ))}
          </select>
        </div>

        {/* Password */}
        <div className="relative flex items-center">
          <Lock className="absolute left-4 w-5 h-5 text-[#F2F6FB]/90 z-10 pointer-events-none" />
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Password (min. 6 karakter)"
            minLength={6}
            required
            className="w-full pl-12 pr-4 py-3.5 bg-[#557392] text-[#F2F6FB] placeholder-[#E1E8F0]/80 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#112A46] transition-colors"
          />
        </div>

        {/* Pilihan Teacher / Student (Role) */}
        <div className="flex gap-2 pt-1">
          <label className={`flex-1 text-center py-2.5 rounded-xl cursor-pointer text-sm font-semibold transition-colors border ${
            formData.role === 'Teacher' ? 'bg-[#557392] border-[#34506D] text-[#F2F6FB]' : 'bg-[#E1E8F0] border-[#C4D2E1] text-[#34506D] hover:bg-[#C4D2E1]/50'
          }`}>
            <input type="radio" name="role" value="Teacher" checked={formData.role === 'Teacher'} onChange={handleChange} className="hidden" />
            Teacher
          </label>
          <label className={`flex-1 text-center py-2.5 rounded-xl cursor-pointer text-sm font-semibold transition-colors border ${
            formData.role === 'Student' ? 'bg-[#557392] border-[#34506D] text-[#F2F6FB]' : 'bg-[#E1E8F0] border-[#C4D2E1] text-[#34506D] hover:bg-[#C4D2E1]/50'
          }`}>
            <input type="radio" name="role" value="Student" checked={formData.role === 'Student'} onChange={handleChange} className="hidden" />
            Student
          </label>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3.5 bg-[#112A46] hover:bg-[#1B3B5A] active:scale-[0.99] text-[#F2F6FB] font-bold rounded-xl shadow-sm transition-all duration-150 mt-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isSubmitting ? 'Mendaftar...' : 'Sign Up'}
        </button>
      </form>

      <div className="text-center mt-4 text-xs text-[#34506D] font-medium">
        Already have an account?{' '}
        <button onClick={onSwitchMode} className="font-bold text-[#0A1B2E] hover:underline cursor-pointer">
          Log In
        </button>
      </div>
    </>
  );
}