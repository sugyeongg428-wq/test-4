import React from "react";
import { PresetProfile, IntroCategory } from "../types";
import { PRESET_PROFILES } from "../data";
import { Sparkles, ArrowRight } from "lucide-react";

interface PresetProps {
  onSelect: (profile: PresetProfile) => void;
  activeProfileName: string | null;
}

export default function ProfilePresetNavigator({ onSelect, activeProfileName }: PresetProps) {
  const getCategoryLabel = (cat: IntroCategory) => {
    switch (cat) {
      case "recruit": return "자소서";
      case "business": return "비즈니스";
      case "social": return "SNS/모임";
      case "pitch": return "1분 발표";
      default: return "";
    }
  };

  const getCategoryBadgeClass = (cat: IntroCategory) => {
    switch (cat) {
      case "recruit": return "bg-blue-50 text-blue-700 border-blue-100";
      case "business": return "bg-indigo-50 text-indigo-700 border-indigo-100";
      case "social": return "bg-pink-50 text-pink-700 border-pink-100";
      case "pitch": return "bg-amber-50 text-amber-700 border-amber-100";
      default: return "bg-gray-50 text-gray-700 border-gray-100";
    }
  };

  return (
    <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs mb-8">
      <div className="flex items-center gap-2 mb-3.5">
        <Sparkles className="h-4 w-4 text-indigo-500" />
        <h2 className="text-sm font-semibold text-gray-800">초고속 테스트용 프리셋 요약 프로필</h2>
        <span className="text-xs text-gray-400 font-normal">클릭 한 번으로 작성 양식이 즉시 자동 조율됩니다.</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
        {PRESET_PROFILES.map((profile) => {
          const isActive = activeProfileName === profile.name;
          return (
            <button
              key={profile.name}
              type="button"
              id={`preset-btn-${profile.name.replace(/\s+/g, '-')}`}
              onClick={() => onSelect(profile)}
              className={`text-left p-3.5 rounded-xl border transition-all duration-200 cursor-pointer overflow-hidden relative group flex flex-col justify-between h-[105px] ${
                isActive
                  ? "border-indigo-600 bg-indigo-50/20 ring-1 ring-indigo-600/30 shadow-xs"
                  : "border-gray-100 hover:border-indigo-200 hover:bg-gray-50/50"
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className={`text-[10px] uppercase font-bold tracking-tight px-1.5 py-0.5 rounded border ${getCategoryBadgeClass(profile.category)}`}>
                    {getCategoryLabel(profile.category)}
                  </span>
                </div>
                <h3 className="text-xs font-bold text-gray-800 line-clamp-1 group-hover:text-indigo-600 transition-colors">
                  {profile.name}
                </h3>
                <p className="text-[11px] text-gray-500 line-clamp-1 mt-1">
                  {profile.role}
                </p>
              </div>

              <div className="flex items-center justify-between w-full mt-2">
                <span className="text-[10px] text-gray-400 font-mono">
                  {profile.lengthLimit}자 규격
                </span>
                <span className={`text-[10px] font-medium text-indigo-600 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity`}>
                  선택 <ArrowRight className="h-2.5 w-2.5" />
                </span>
              </div>

              {isActive && (
                <div className="absolute top-0 right-0 w-1.5 h-full bg-indigo-600 rounded-r-lg" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
