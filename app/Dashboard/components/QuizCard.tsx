'use client';

import React from 'react';
import { Play } from 'lucide-react';

interface QuizCardProps {
  title: string;
  questionCount: number;
  imageColor: string;
}

export default function QuizCard({ title, questionCount, imageColor }: QuizCardProps) {
  return (
    <div className="group cursor-pointer bg-[#151c36] border border-cyan-900/50 rounded-xl overflow-hidden hover:border-cyan-400/50 hover:shadow-[0_0_15px_rgba(0,195,255,0.2)] transition-all duration-300">
      {/* Thumbnail Area */}
      <div className={`h-32 w-full relative flex items-center justify-center ${imageColor}`}>
        <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-all"></div>
        {/* Hover Play Button */}
        <div className="absolute opacity-0 group-hover:opacity-100 transform scale-75 group-hover:scale-100 transition-all duration-300 bg-cyan-500 text-white rounded-full p-3 shadow-[0_0_15px_rgba(0,195,255,0.8)]">
          <Play className="w-5 h-5 ml-0.5 fill-current" />
        </div>
      </div>
      
      {/* Card Info */}
      <div className="p-3">
        <div className="inline-block px-2 py-0.5 bg-[#2a3766] text-cyan-300 text-[10px] font-bold rounded mb-2">
          {questionCount} Soal
        </div>
        <h3 className="text-white font-semibold text-sm line-clamp-2 leading-snug group-hover:text-cyan-300 transition-colors">
          {title}
        </h3>
      </div>
    </div>
  );
}