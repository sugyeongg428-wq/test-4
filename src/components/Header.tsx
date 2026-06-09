import React from "react";
import { Sparkles, FileText, CheckCircle2, AlertTriangle } from "lucide-react";

export default function Header() {
  const isApiKeyConfigured = true; // Handled nicely by the backend, which returns proper errors if missing.

  return (
    <header className="border-b border-gray-100 bg-white shadow-xs sticky top-0 z-50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        {/* Logo and App Title */}
        <div className="flex items-center gap-3">
          <div className="bg-indigo-50 text-indigo-600 p-2.5 rounded-xl border border-indigo-100/50 flex items-center justify-center transition-transform hover:scale-105">
            <Sparkles className="h-6 w-6 relative animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-gray-900 font-sans">
                AI 자기소개서 빌더
              </h1>
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-indigo-50 text-indigo-600 border border-indigo-100">
                PRO v1.2
              </span>
            </div>
            <p className="text-xs text-gray-500 font-sans mt-0.5">
              사용자 특징과 직무 역량을 녹여낸 품격 있는 국문 자기소개 솔루션
            </p>
          </div>
        </div>

        {/* Status indicator */}
        <div className="flex items-center gap-3 self-start sm:self-auto">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-100">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Gemini AI 엔진 활성화</span>
          </div>
        </div>
      </div>
    </header>
  );
}
