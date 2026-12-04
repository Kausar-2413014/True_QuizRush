'use client';

import React, { useState, FormEvent } from 'react';
import { User, Lock, GraduationCap, AtSign } from 'lucide-react';
import { usePopup } from '@/app/components/PopupProvider';

interface SignUpFormProps {
  onSwitchMode: () => void;
}

export default function SignUpForm({ onSwitchMode }: SignUpFormProps) {
  const { showSuccess, showError } = usePopup();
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
    
    try {
      // Mengirim data ke API Route Next.js untuk disimpan ke file lokal (JSON)
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        await showSuccess(
          'Sign Up Berhasil! Silakan Login dengan akun baru Anda.',
          'Akun Terdaftar!',
          'Ke Halaman Login'
        );
        onSwitchMode(); // Otomatis pindah ke tampilan Login
      } else {
        await showError(data.error || 'Pendaftaran gagal.', 'Gagal Mendaftar');
      }
    } catch (error) {
      console.error('Error:', error);
      await showError(
        'Terjadi kesalahan saat menghubungi server. Pastikan API route sudah dibuat.',
        'Koneksi Bermasalah'
      );
    }
  };

  return (
    <>
      <div className="text-center mb-6 mt-2">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Create Account</h2>
        <p className="text-xs text-gray-500 font-medium mt-1">Join us to start learning</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Name */}
        <div className="relative flex items-center">
          <User className="absolute left-4 w-5 h-5 text-white/90 z-10 pointer-events-none" />
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Full Name"
            required
            className="w-full pl-12 pr-4 py-3.5 bg-[#3b73c4] text-white placeholder-blue-100/70 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-cyan-300 shadow-inner transition-all"
          />
        </div>

        {/* Username */}
        <div className="relative flex items-center">
          <AtSign className="absolute left-4 w-5 h-5 text-white/90 z-10 pointer-events-none" />
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            placeholder="Username"
            required
            className="w-full pl-12 pr-4 py-3.5 bg-[#3b73c4] text-white placeholder-blue-100/70 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-cyan-300 shadow-inner transition-all"
          />
        </div>

        {/* Jenjang Sekolah Dropdown */}
        <div className="relative flex items-center">
          <GraduationCap className="absolute left-4 w-5 h-5 text-white/90 z-10 pointer-events-none" />
          <select
            name="schoolLevel"
            value={formData.schoolLevel}
            onChange={handleChange}
            className="w-full pl-12 pr-4 py-3.5 bg-[#3b73c4] text-white rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-cyan-300 shadow-inner transition-all appearance-none"
          >
            <option value="SD">SD (Sekolah Dasar)</option>
            <option value="SMP">SMP (Sekolah Menengah Pertama)</option>
            <option value="SMA">SMA (Sekolah Menengah Atas)</option>
          </select>
        </div>

        {/* Password */}
        <div className="relative flex items-center">
          <Lock className="absolute left-4 w-5 h-5 text-white/90 z-10 pointer-events-none" />
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Password"
            required
            className="w-full pl-12 pr-4 py-3.5 bg-[#3b73c4] text-white placeholder-blue-100/70 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-cyan-300 shadow-inner transition-all"
          />
        </div>

        {/* Pilihan Teacher / Student (Role) */}
        <div className="flex gap-2 pt-1">
          <label className={`flex-1 text-center py-2.5 rounded-xl cursor-pointer text-sm font-bold transition-all border-2 ${
            formData.role === 'Teacher' ? 'bg-[#0084ff] border-[#0084ff] text-white' : 'border-gray-200 text-gray-500 hover:bg-gray-50'
          }`}>
            <input type="radio" name="role" value="Teacher" checked={formData.role === 'Teacher'} onChange={handleChange} className="hidden" />
            Teacher
          </label>
          <label className={`flex-1 text-center py-2.5 rounded-xl cursor-pointer text-sm font-bold transition-all border-2 ${
            formData.role === 'Student' ? 'bg-[#0084ff] border-[#0084ff] text-white' : 'border-gray-200 text-gray-500 hover:bg-gray-50'
          }`}>
            <input type="radio" name="role" value="Student" checked={formData.role === 'Student'} onChange={handleChange} className="hidden" />
            Student
          </label>
        </div>

        <button
          type="submit"
          className="w-full py-3.5 bg-[#0084ff] hover:bg-[#0073e6] active:scale-[0.98] text-white font-bold rounded-xl shadow-md transition-all duration-200 mt-2 text-sm"
        >
          Sign Up
        </button>
      </form>

      <div className="text-center mt-4 text-xs text-gray-600 font-medium">
        Already have an account?{' '}
        <button onClick={onSwitchMode} className="font-bold text-gray-900 hover:underline">
          Log In
        </button>
      </div>
    </>
  );
}