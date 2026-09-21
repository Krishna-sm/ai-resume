import React from 'react';
import { Sparkles, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-white border-t border-slate-200/80 py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-indigo-600 text-white flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <span className="font-semibold text-slate-800">CareerMatch AI</span>
          <span>
            &copy; {new Date().getFullYear()} — Explainable AI Resume & Job Matching Platform
          </span>
        </div>

        <div className="flex items-center gap-6 font-medium">
          <span className="flex items-center gap-1 text-slate-600">
            Built with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for Academic
            Capstone & Portfolios
          </span>
        </div>
      </div>
    </footer>
  );
};
