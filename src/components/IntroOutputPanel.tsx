import React, { useState, useEffect } from "react";
import Markdown from "react-markdown";
import { Copy, Check, Download, Edit3, Eye, FileText, Sparkles, HelpCircle, CheckCircle2 } from "lucide-react";
import { IntroRequest, IntroCategory } from "../types";

interface OutputProps {
  content: string;
  onChangeContent: (updated: string) => void;
  isLoading: boolean;
  request: IntroRequest;
}

export default function IntroOutputPanel({ content, onChangeContent, isLoading, request }: OutputProps) {
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Copy to clipboard
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  // Download as a raw TXT file
  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([content], { type: "text/plain;charset=utf-8" });
    element.href = URL.createObjectURL(file);
    element.download = `AI_자기소개서_추천_${request.role.replace(/[\s/]/g, "_")}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Real-time Text Statistics Calculations
  const cleanText = content || "";
  const charCountWithSpace = cleanText.length;
  const charCountWithoutSpace = cleanText.replace(/\s/g, "").length;
  const wordCount = cleanText.trim().split(/\s+/).filter(Boolean).length;

  // Speaking speed estimate: Korean average is ~320 characters per minute for speech/presentation
  const speechSeconds = Math.round((charCountWithSpace / 320) * 60);
  const formatSpeechTime = (seconds: number) => {
    if (seconds < 60) return `약 ${seconds}초`;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `약 ${mins}분 ${secs}초`;
  };

  // Keyword integrity check
  const keywordStatus = request.keywords.map((kw) => {
    const included = cleanText.toLowerCase().includes(kw.toLowerCase());
    return { name: kw, included };
  });

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-xs flex flex-col h-full overflow-hidden">
      {/* Panel Header Actions */}
      <div className="border-b border-gray-50 bg-gray-50/50 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-3 bg-indigo-600 rounded-xs" />
          <h3 className="text-sm font-bold text-gray-800">지능형 자기소개 고품격 결과</h3>
        </div>

        {content && !isLoading && (
          <div className="flex items-center gap-2">
            {/* Toggle Preview / Edit */}
            <button
              type="button"
              id="toggle-edit-btn"
              onClick={() => setIsEditing(!isEditing)}
              className="px-2.5 py-1.5 text-xs text-gray-600 hover:text-indigo-600 border border-gray-200 hover:border-indigo-100 rounded-lg flex items-center gap-1 transition-all bg-white cursor-pointer"
            >
              {isEditing ? (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  <span>미리보기</span>
                </>
              ) : (
                <>
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>수정하기</span>
                </>
              )}
            </button>

            {/* Quick Copy */}
            <button
              type="button"
              id="copy-text-btn"
              onClick={handleCopy}
              className="px-2.5 py-1.5 text-xs text-gray-600 hover:text-indigo-600 border border-gray-200 hover:border-indigo-100 rounded-lg flex items-center gap-1 transition-all bg-white cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="text-emerald-600">복사 완료</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>클립보드 복사</span>
                </>
              )}
            </button>

            {/* Save as .txt */}
            <button
              type="button"
              id="download-txt-btn"
              onClick={handleDownload}
              className="px-2.5 py-1.5 text-xs text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg flex items-center gap-1 transition-all cursor-pointer shadow-xs"
            >
              <Download className="h-3.5 w-3.5" />
              <span>TXT 저장</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-5 min-h-[350px] relative bg-white">
        {isLoading ? (
          <div className="absolute inset-0 bg-white/80 z-10 flex flex-col items-center justify-center gap-4">
            {/* Loading animation */}
            <div className="relative flex items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
              <Sparkles className="absolute h-5 w-5 text-indigo-500 animate-bounce" />
            </div>
            <div className="text-center space-y-1">
              <p className="text-sm font-semibold text-gray-800">문장 마감 도구를 조율하는 중</p>
              <p className="text-xs text-gray-400">직무 기여 서사와 유려한 어미를 정교하게 믹스하고 있습니다.</p>
            </div>
          </div>
        ) : null}

        {!content && !isLoading ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8 border border-dashed border-gray-100 rounded-xl bg-gray-50/20">
            <div className="bg-gray-50 text-gray-400 p-4 rounded-full mb-3.5">
              <FileText className="h-7 w-7" />
            </div>
            <h4 className="text-sm font-semibold text-gray-700">추천 자기소개서가 아직 없습니다</h4>
            <p className="text-xs text-gray-400 max-w-xs mt-1 leading-normal">
              왼쪽 양식을 기입하거나 상단 프리셋을 선택하고 아랫쪽 단추를 누르면, Gemini AI가 정교하고 격격 높은 한글 글뭉치들을 다듬어 냅니다.
            </p>
          </div>
        ) : (
          <div className="h-full flex flex-col justify-between">
            {/* Writer Space */}
            <div className="flex-1 overflow-y-auto pr-1">
              {isEditing ? (
                <textarea
                  id="output-editor"
                  value={content}
                  onChange={(e) => onChangeContent(e.target.value)}
                  className="w-full h-full min-h-[280px] p-4 bg-gray-50/50 rounded-xl border border-gray-200 text-xs text-gray-800 placeholder-gray-400 focus:outline-hidden focus:border-indigo-500 font-mono resize-none leading-relaxed"
                />
              ) : (
                <div className="markdown-body text-xs text-gray-800 leading-relaxed font-sans max-w-none prose prose-indigo">
                  <Markdown>{content}</Markdown>
                </div>
              )}
            </div>

            {/* Statistics Bar at the bottom */}
            <div className="mt-6 pt-4 border-t border-gray-100 grid grid-cols-2 md:grid-cols-4 gap-3">
              {/* Statistic 1 */}
              <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  공백 포함 글자수
                </span>
                <span className="text-sm font-bold text-gray-700 mt-0.5 inline-flex items-baseline gap-1">
                  {charCountWithSpace}
                  <span className="text-[10px] text-gray-400 font-normal">자</span>
                </span>
              </div>

              {/* Statistic 2 */}
              <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  공백 제외 글자수
                </span>
                <span className="text-sm font-bold text-gray-700 mt-0.5 inline-flex items-baseline gap-1">
                  {charCountWithoutSpace}
                  <span className="text-[10px] text-gray-400 font-normal">자</span>
                </span>
              </div>

              {/* Statistic 3 */}
              <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  단어수 (Words)
                </span>
                <span className="text-sm font-bold text-gray-700 mt-0.5 inline-flex items-baseline gap-1">
                  {wordCount}
                  <span className="text-[10px] text-gray-400 font-normal">개</span>
                </span>
              </div>

              {/* Statistic 4 */}
              <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  낭독 시간 (발표용)
                </span>
                <span className="text-sm font-bold text-indigo-600 mt-0.5 inline-flex items-baseline gap-1">
                  {formatSpeechTime(speechSeconds)}
                </span>
              </div>
            </div>

            {/* Keyword Integration Check status bar */}
            {request.keywords.length > 0 && (
              <div className="mt-3.5 bg-gray-50/50 p-3 rounded-xl border border-gray-100">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-indigo-500" />
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                    AI 키워드 유기적 융합 판독
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {keywordStatus.map((k) => (
                    <span
                      key={k.name}
                      style={{ contentVisibility: "auto" }}
                      className={`inline-flex items-center px-2 py-0.5 rounded text-[9px] font-semibold border ${
                        k.included
                          ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                          : "bg-amber-50 text-amber-600 border-amber-100"
                      }`}
                    >
                      <span className="mr-1">{k.included ? "●" : "○"}</span>
                      {k.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
