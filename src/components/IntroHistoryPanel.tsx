import React from "react";
import { GeneratedIntro, IntroCategory } from "../types";
import { History, Calendar, ArrowUpRight, Trash2, Clock, Sparkles } from "lucide-react";

interface HistoryProps {
  history: GeneratedIntro[];
  onSelect: (intro: GeneratedIntro) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export default function IntroHistoryPanel({ history, onSelect, onDelete, onClearAll }: HistoryProps) {
  const getCategoryEmoji = (cat: IntroCategory) => {
    switch (cat) {
      case "recruit": return "💼";
      case "business": return "📈";
      case "social": return "✨";
      case "pitch": return "🚀";
      default: return "📝";
    }
  };

  const getCategoryLabel = (cat: IntroCategory) => {
    switch (cat) {
      case "recruit": return "취업 자소서";
      case "business": return "비즈니스";
      case "social": return "SNS/모임";
      case "pitch": return "1분 스피치";
      default: return "기타";
    }
  };

  return (
    <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs h-full flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between border-b border-gray-50 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <History className="h-4.5 w-4.5 text-indigo-500" />
            <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wide">
              최근 생성 보관함 ({history.length})
            </h3>
          </div>
          {history.length > 0 && (
            <button
              type="button"
              id="clear-history-btn"
              onClick={onClearAll}
              className="text-[10px] text-gray-400 hover:text-rose-600 transition-colors cursor-pointer font-sans"
            >
              전체 삭제
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-gray-100 rounded-xl bg-gray-50/20">
            <Clock className="h-6 w-6 text-gray-300 mx-auto mb-2" />
            <p className="text-xs text-gray-400 font-sans">아직 저장된 초안이 없습니다.</p>
            <p className="text-[10px] text-gray-300 font-sans mt-0.5 max-w-[180px] mx-auto">
              새로운 자기소개서를 생성하면 역량/말투 프리셋이 자동 누적됩니다.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
            {history.map((item) => (
              <div
                key={item.id}
                className="group relative bg-gray-50/50 hover:bg-indigo-50/10 border border-gray-100 hover:border-indigo-100/50 rounded-xl p-3 transition-all duration-200"
              >
                <div className="flex items-start justify-between gap-2.5">
                  <button
                    type="button"
                    onClick={() => onSelect(item)}
                    className="text-left flex-1"
                  >
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs">{getCategoryEmoji(item.category)}</span>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">
                        {getCategoryLabel(item.category)}
                      </span>
                      <span className="text-[9px] text-gray-400 font-mono">
                        {item.createdAt}
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-gray-800 line-clamp-1 mt-1 font-sans group-hover:text-indigo-600 transition-colors">
                      {item.role}
                    </h4>
                    <p className="text-[10px] text-gray-400 mt-0.5 font-sans">
                      주제: {item.topic}
                    </p>

                    <p className="text-[10px] text-gray-500 line-clamp-2 mt-1.5 leading-normal bg-white p-2 rounded-lg border border-gray-100/30">
                      {item.content.replace(/[#*`[\]]/g, "")}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    className="text-gray-300 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50/50 transition-colors cursor-pointer self-start"
                    title="초안 삭제"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {history.length > 0 && (
        <div className="mt-5 pt-3 border-t border-gray-50 bg-indigo-50/10 rounded-xl p-3 border border-indigo-100/20">
          <div className="flex items-start gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-indigo-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-[10px] font-semibold text-gray-700 font-sans leading-normal">
                브라우저 자동 복구
              </p>
              <p className="text-[9px] text-gray-400 font-sans leading-relaxed mt-0.5">
                생성된 초안들은 브라우저 로컬 저장소에 암호화 보관되므로 페이지를 새로고침해도 이력이 보존됩니다.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
