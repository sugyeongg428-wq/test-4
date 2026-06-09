import React, { useState, useEffect } from "react";
import { IntroRequest, IntroCategory } from "../types";
import { CATEGORIES, TOPICS, TONES } from "../data";
import { Plus, X, ArrowRight, User, HelpCircle, Briefcase, Key, Star, Sliders, ChevronDown } from "lucide-react";

interface FormProps {
  request: IntroRequest;
  onChange: (updated: IntroRequest) => void;
  onSubmit: () => void;
  isLoading: boolean;
}

export default function IntroConfigForm({ request, onChange, onSubmit, isLoading }: FormProps) {
  const [keywordInput, setKeywordInput] = useState("");

  // Handle Category Select
  const handleCategorySelect = (category: IntroCategory) => {
    const defaultTopic = TOPICS[category][0] || "";
    onChange({
      ...request,
      category,
      topic: defaultTopic
    });
  };

  // Add Keyword
  const handleAddKeyword = () => {
    const trimmed = keywordInput.trim();
    if (trimmed && !request.keywords.includes(trimmed)) {
      if (request.keywords.length >= 8) {
        alert("키워드는 최대 8개까지 설정 가능합니다.");
        return;
      }
      onChange({
        ...request,
        keywords: [...request.keywords, trimmed]
      });
      setKeywordInput("");
    }
  };

  // Handle KeyPress for Keyword
  const handleKeywordKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddKeyword();
    }
  };

  // Remove Keyword
  const handleRemoveKeyword = (target: string) => {
    onChange({
      ...request,
      keywords: request.keywords.filter((kw) => kw !== target)
    });
  };

  // Set standard Length preset values
  const textLimits = [
    { value: 150, label: "150자 (임팩트 단문)" },
    { value: 300, label: "300자 (소셜/개인 프로필)" },
    { value: 500, label: "500자 (자소서 표준)" },
    { value: 800, label: "800자 (자소서 상세)" },
    { value: 1000, label: "1000자 (최대 요약형)" }
  ];

  return (
    <div className="space-y-6">
      {/* 1. Category Selection Card Block */}
      <div>
        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2.5 font-sans">
          STEP 1. 소개 목적/유형 선택
        </label>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {CATEGORIES.map((cat) => {
            const isSelected = request.category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                id={`cat-card-${cat.id}`}
                onClick={() => handleCategorySelect(cat.id)}
                className={`text-left p-4 rounded-xl border transition-all duration-200 cursor-pointer relative overflow-hidden flex flex-col justify-between min-h-[110px] group ${
                  isSelected
                    ? "border-indigo-600 bg-indigo-50/20 ring-1 ring-indigo-600/30"
                    : "border-gray-100 bg-white hover:border-gray-200 hover:bg-gray-50/50"
                }`}
              >
                <span className="text-2xl mb-1 group-hover:scale-110 transition-transform duration-200">
                  {cat.emoji}
                </span>
                <div>
                  <h4 className="text-xs font-bold text-gray-800 font-sans">
                    {cat.name}
                  </h4>
                  <p className="text-[10px] text-gray-400 font-sans mt-0.5 leading-normal line-clamp-2">
                    {cat.description}
                  </p>
                </div>
                {isSelected && (
                  <div className="absolute top-2 right-2 bg-indigo-600 text-white p-0.5 rounded-full">
                    <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Core Role/Identity & Topic selection */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Role Identity */}
        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 font-sans">
            <User className="h-3.5 w-3.5 text-gray-400" />
            <span>나의 직무 / 대표적 신분</span>
          </label>
          <div className="relative">
            <input
              type="text"
              id="role-input"
              value={request.role}
              onChange={(e) => onChange({ ...request, role: e.target.value })}
              placeholder="예: 프론트엔드 개발자, 데이터 기획자, 컴퓨터공학과 학생 등"
              className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 placeholder-gray-400 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all font-sans"
            />
          </div>
        </div>

        {/* Dynamic Topic Dropdown based on category */}
        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 font-sans">
            <Briefcase className="h-3.5 w-3.5 text-gray-400" />
            <span>선택한 주제 / 항목</span>
          </label>
          <div className="relative">
            <select
              id="topic-select"
              value={request.topic}
              onChange={(e) => onChange({ ...request, topic: e.target.value })}
              className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all appearance-none font-sans"
            >
              {TOPICS[request.category].map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-gray-400">
              <ChevronDown className="h-4 w-4" />
            </div>
          </div>
        </div>
      </div>

      {/* 3. Experience Description */}
      <div>
        <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 font-sans">
          <Star className="h-3.5 w-3.5 text-gray-400" />
          <span>나의 구체적 경험 / 학업 및 경력 사항</span>
        </label>
        <textarea
          id="experience-textarea"
          rows={3}
          value={request.experiences}
          onChange={(e) => onChange({ ...request, experiences: e.target.value })}
          placeholder="자기소개서에 녹여낼 사실에 기반한 경험들을 서술해주세요. 예: '코호트 분석 도입', '신속한 협업으로 조기 마스터', '동아리에서 리더 역할을 수행함' 등 개조식이나 자연어 모두 좋습니다."
          className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 placeholder-gray-400 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all font-sans resize-none leading-relaxed"
        />
        <p className="text-[10px] text-gray-400 mt-1 font-sans">
          * 실제 경험담을 명확하게 쓸수록 AI가 구체적인 대안과 성과 흐름을 사실적으로 구체화해 돋보이게 가다듬어 줍니다.
        </p>
      </div>

      {/* 4. Strengths & Values */}
      <div>
        <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 font-sans">
          <HelpCircle className="h-3.5 w-3.5 text-gray-400" />
          <span>나만의 강점 / 성격 소양 / 핵심 가치관</span>
        </label>
        <textarea
          id="strengths-textarea"
          rows={2}
          value={request.strengths}
          onChange={(e) => onChange({ ...request, strengths: e.target.value })}
          placeholder="성격적인 가치관이나 핵심 장점을 써주세요. 예: '일처리가 꼼꼼하고 속도가 빠름', '다름을 존중하는 온화한 조율 능력', '한번 시작한 프로젝트는 결과를 봄'"
          className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 placeholder-gray-400 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all font-sans resize-none leading-relaxed"
        />
      </div>

      {/* 5. Tone selection & Keyword tags */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Tone Selection */}
        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 font-sans">
            <Sliders className="h-3.5 w-3.5 text-gray-400" />
            <span>말투 및 분위기 (Tone)</span>
          </label>
          <div className="relative">
            <select
              id="tone-select"
              value={request.tone}
              onChange={(e) => onChange({ ...request, tone: e.target.value })}
              className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all appearance-none font-sans"
            >
              {TONES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-gray-400">
              <ChevronDown className="h-4 w-4" />
            </div>
          </div>
        </div>

        {/* Dynamic Keywords tagger */}
        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 font-sans">
            <Key className="h-3.5 w-3.5 text-gray-400" />
            <span>강조할 핵심 키워드 ({request.keywords.length}/8)</span>
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              id="keyword-input"
              value={keywordInput}
              onChange={(e) => setKeywordInput(e.target.value)}
              onKeyDown={handleKeywordKeyDown}
              placeholder="단어를 입력하고 추가 버튼이나 Enter 클릭"
              className="flex-1 bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 placeholder-gray-400 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all font-sans"
            />
            <button
              type="button"
              id="add-keyword-btn"
              onClick={handleAddKeyword}
              className="px-3.5 py-2.5 bg-gray-50 border border-gray-200 hover:bg-gray-100/80 hover:border-gray-300 text-gray-700 text-xs font-medium rounded-xl transition-all cursor-pointer flex items-center gap-1 font-sans"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>추가</span>
            </button>
          </div>

          {/* Keywords list */}
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            {request.keywords.length === 0 ? (
              <span className="text-[10px] text-gray-400 italic py-1">설정된 핵심 키워드가 없습니다.</span>
            ) : (
              request.keywords.map((kw) => (
                <span
                  key={kw}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50/70 text-indigo-700 border border-indigo-100/50 rounded-lg text-[10px] font-semibold"
                >
                  <span>#{kw}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveKeyword(kw)}
                    className="hover:bg-indigo-100 p-0.5 rounded text-indigo-400 hover:text-indigo-600 transition-colors cursor-pointer"
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </span>
              ))
            )}
          </div>
        </div>
      </div>

      {/* 6. Text Length limitation & Custom Prompt */}
      <div className="space-y-4 pt-2 border-t border-gray-100">
        {/* Length limit selection */}
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 font-sans">
            STEP 2. 권장 글자 수 조절
          </label>
          <div className="flex flex-wrap gap-2">
            {textLimits.map((limit) => {
              const isSelected = request.lengthLimit === limit.value;
              return (
                <button
                  key={limit.value}
                  type="button"
                  id={`length-btn-${limit.value}`}
                  onClick={() => onChange({ ...request, lengthLimit: limit.value })}
                  className={`px-3 py-1.5 text-xs font-medium border rounded-lg transition-all cursor-pointer font-sans ${
                    isSelected
                      ? "bg-indigo-600 border-indigo-600 text-white shadow-xs"
                      : "bg-white border-gray-100 text-gray-600 hover:border-gray-200 hover:bg-gray-50/50"
                  }`}
                >
                  {limit.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Special Requirements */}
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 font-sans">
            AI 추가 요청사항 (선택)
          </label>
          <input
            type="text"
            id="custom-prompt-input"
            value={request.customPrompt || ""}
            onChange={(e) => onChange({ ...request, customPrompt: e.target.value })}
            placeholder="예: '첫 문장에 비유 포함해줘', '성과 수치를 더 강조해줘', '구직 마인드를 강조해줘' 등"
            className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-800 placeholder-gray-400 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all font-sans"
          />
        </div>
      </div>

      {/* Submit Button */}
      <div className="pt-2">
        <button
          type="button"
          id="submit-generate-btn"
          onClick={onSubmit}
          disabled={isLoading || !request.role.trim()}
          className={`w-full py-4 px-4 rounded-xl font-bold font-sans text-xs tracking-wide transition-all duration-200 shadow-md shadow-indigo-100 border flex items-center justify-center gap-2 cursor-pointer ${
            isLoading || !request.role.trim()
              ? "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed shadow-none"
              : "bg-indigo-600 border-indigo-600 hover:bg-indigo-700 hover:border-indigo-700 text-white hover:shadow-lg active:scale-[0.99]"
          }`}
        >
          {isLoading ? (
            <>
              <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>최적의 자기소개서를 정필하는 중... (약 5초 소요)</span>
            </>
          ) : (
            <>
              <span>격식 있고 완벽한 자기소개서 완성하기</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
