import { useState, useEffect } from "react";
import Header from "./components/Header";
import ProfilePresetNavigator from "./components/ProfilePresetNavigator";
import IntroConfigForm from "./components/IntroConfigForm";
import IntroOutputPanel from "./components/IntroOutputPanel";
import IntroHistoryPanel from "./components/IntroHistoryPanel";
import { IntroRequest, GeneratedIntro, PresetProfile } from "./types";
import { PRESET_PROFILES, WORD_COUNT_INFO } from "./data";
import { AlertCircle, BookOpen, Lightbulb, RefreshCw, Send, Sparkles } from "lucide-react";

export default function App() {
  // Setup initial request using the first preset (Frontend Developer)
  const defaultPreset = PRESET_PROFILES[0];
  const [request, setRequest] = useState<IntroRequest>({
    category: defaultPreset.category,
    role: defaultPreset.role,
    topic: defaultPreset.topic,
    tone: defaultPreset.tone,
    lengthLimit: defaultPreset.lengthLimit,
    keywords: [...defaultPreset.keywords],
    experiences: defaultPreset.experiences,
    strengths: defaultPreset.strengths,
    customPrompt: ""
  });

  const [activePresetName, setActivePresetName] = useState<string | null>(defaultPreset.name);
  const [generatedText, setGeneratedText] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [history, setHistory] = useState<GeneratedIntro[]>([]);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("ai_intro_history");
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load local history", e);
    }
  }, []);

  // Save history to localStorage
  const saveHistory = (updatedHistory: GeneratedIntro[]) => {
    try {
      setHistory(updatedHistory);
      localStorage.setItem("ai_intro_history", JSON.stringify(updatedHistory));
    } catch (e) {
      console.error("Failed to save local history", e);
    }
  };

  // Preset Select Handler
  const handleSelectPreset = (profile: PresetProfile) => {
    setRequest({
      category: profile.category,
      role: profile.role,
      topic: profile.topic,
      tone: profile.tone,
      lengthLimit: profile.lengthLimit,
      keywords: [...profile.keywords],
      experiences: profile.experiences,
      strengths: profile.strengths,
      customPrompt: ""
    });
    setActivePresetName(profile.name);
    setErrorMsg(null);
  };

  // Core Generator Trigger
  const handleGenerate = async () => {
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const response = await fetch("/api/intro/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request)
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.error === "system-no-key") {
          setErrorMsg("api-key-missing");
        } else {
          setErrorMsg(data.message || "작성 도중 예외 오류가 발생했습니다.");
        }
        setIsLoading(false);
        return;
      }

      const generated = data.content;
      setGeneratedText(generated);

      // Add to local history
      const now = new Date();
      const timeStr = now.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" });
      const newHistoryItem: GeneratedIntro = {
        id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
        title: `${request.role} (${request.topic})`,
        category: request.category,
        role: request.role,
        topic: request.topic,
        content: generated,
        keywords: [...request.keywords],
        tone: request.tone,
        lengthLimit: request.lengthLimit,
        createdAt: timeStr
      };

      saveHistory([newHistoryItem, ...history.slice(0, 19)]); // Limit history to last 20
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "서버 및 네트워크 상태를 확인해주십시오.");
    } finally {
      setIsLoading(false);
    }
  };

  // Selected history item loader
  const handleSelectHistoryItem = (item: GeneratedIntro) => {
    setRequest({
      category: item.category,
      role: item.role,
      topic: item.topic,
      tone: item.tone,
      lengthLimit: item.lengthLimit,
      keywords: [...item.keywords],
      experiences: "", // Keep current experiences or clear to avoid confusing forms
      strengths: "",
      customPrompt: ""
    });
    setGeneratedText(item.content);
    setActivePresetName(null);
    setErrorMsg(null);
  };

  // Remove single history draft
  const handleDeleteHistoryItem = (id: string) => {
    saveHistory(history.filter((h) => h.id !== id));
  };

  // Clear all histories
  const handleClearAllHistory = () => {
    if (confirm("저장된 모든 초안 보관 기록을 일괄 삭제하시겠습니까?")) {
      saveHistory([]);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-800 antialiased selection:bg-indigo-100 selection:text-indigo-900">
      {/* Universal Head bar */}
      <Header />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Preset Navigator */}
        <ProfilePresetNavigator
          onSelect={handleSelectPreset}
          activeProfileName={activePresetName}
        />

        {/* Informative API Danger alerts */}
        {errorMsg === "api-key-missing" && (
          <div className="bg-rose-50 border border-rose-100 rounded-2xl p-5 mb-8 flex items-start gap-3.5 shadow-xs animate-shake">
            <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-xs font-bold text-rose-800">Gemini API 키 구성 필요</h3>
              <p className="text-xs text-rose-600 leading-normal max-w-3xl">
                본 전용 소개서 생성 엔진은 보안을 위해 안전한 <strong>서버측 Gemini 3.5 API 전송 통신 구조</strong>를 채택하고 있습니다.
                앱을 사용하기 위해 화면 오른쪽 위의 <strong>메뉴의 Secrets</strong> 탭 혹은 환경 파일 기재 필드에 <code>GEMINI_API_KEY</code>를 등록해주시기 바랍니다.
              </p>
            </div>
          </div>
        )}

        {errorMsg && errorMsg !== "api-key-missing" && (
          <div className="bg-amber-50 border border-amber-100 rounded-2xl p-5 mb-8 flex items-start gap-3.5 shadow-xs">
            <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-xs font-bold text-amber-800">API 연동 예외 공지</h3>
              <p className="text-xs text-amber-600 leading-normal">
                {errorMsg}
              </p>
              <button
                type="button"
                onClick={() => setErrorMsg(null)}
                className="text-xs font-semibold text-amber-700 underline mt-1 block"
              >
                닫기
              </button>
            </div>
          </div>
        )}

        {/* Dashboard Double layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Column Left (Config Form) */}
          <div className="lg:col-span-6 bg-white p-6 sm:p-8 rounded-2xl border border-gray-100 shadow-xs space-y-6">
            <div className="flex items-center gap-2 border-b border-gray-50 pb-3">
              <Sparkles className="h-4.5 w-4.5 text-indigo-600" />
              <h2 className="text-sm font-bold text-gray-900 tracking-tight">수려한 자기소개서 핵심 양식 기입</h2>
            </div>
            <IntroConfigForm
              request={request}
              onChange={(updated) => {
                setRequest(updated);
                // If customized away from current preset, deselect preset highlight
                if (activePresetName) {
                  const match = PRESET_PROFILES.find((p) => p.name === activePresetName);
                  if (match) {
                    const isSame =
                      match.category === updated.category &&
                      match.role === updated.role &&
                      match.topic === updated.topic &&
                      match.tone === updated.tone &&
                      match.lengthLimit === updated.lengthLimit;
                    if (!isSame) setActivePresetName(null);
                  }
                }
              }}
              onSubmit={handleGenerate}
              isLoading={isLoading}
            />
          </div>

          {/* Column Right (Live Console Preview / Editor & History Tracker) */}
          <div className="lg:col-span-6 space-y-8">
            {/* Live Preview Panel */}
            <IntroOutputPanel
              content={generatedText}
              onChangeContent={setGeneratedText}
              isLoading={isLoading}
              request={request}
            />

            {/* Local History shelf */}
            <IntroHistoryPanel
              history={history}
              onSelect={handleSelectHistoryItem}
              onDelete={handleDeleteHistoryItem}
              onClearAll={handleClearAllHistory}
            />
          </div>
        </div>

        {/* Elegant Knowledge Segment for Korean Jobseekers */}
        <div className="mt-12 bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-2.5 border-b border-gray-50 pb-3 mb-5">
            <BookOpen className="h-5 w-5 text-indigo-500" />
            <h3 className="text-sm font-bold text-gray-800">인사담당자의 마음을 움직이는 자소서 골든 룰</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="flex items-center justify-center font-mono font-bold text-xs bg-indigo-50 text-indigo-600 w-5 h-5 rounded-full">1</span>
                <h4 className="text-xs font-bold text-gray-800">두괄식 키워드 훅 매핑 (Headlining)</h4>
              </div>
              <p className="text-xs text-gray-500 leading-normal font-sans">
                인사담당자는 1편의 소개서를 평균 30초 내에 훑어봅니다. 항목 최상단에 참신하고 정량화된 성과를 괄호 <code>[...]</code>와 함께 두괄식 소제목으로 매달아 첫눈에 시선을 집중시키십시오.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="flex items-center justify-center font-mono font-bold text-xs bg-indigo-50 text-indigo-600 w-5 h-5 rounded-full">2</span>
                <h4 className="text-xs font-bold text-gray-800">추상적 어휘 배제와 기여도 연결</h4>
              </div>
              <p className="text-xs text-gray-500 leading-normal font-sans">
                &quot;꾸준히 무한 노력을 다하겠습니다&quot; 같은 미사여구는 신뢰를 떨어트립니다. 구체적으로 자신이 보유한 개발/기획 프레임워크와 정량적 성과를 토대로 해당 직무에서 밀착해서 해결할 도전을 기술하십시오.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="flex items-center justify-center font-mono font-bold text-xs bg-indigo-50 text-indigo-600 w-5 h-5 rounded-full">3</span>
                <h4 className="text-xs font-bold text-gray-800">글자수 제한의 엄격함 충족</h4>
              </div>
              <p className="text-xs text-gray-500 leading-normal font-sans">
                {WORD_COUNT_INFO.koreanStandard} 본 프로그램은 글자수 조율 단추 및 한눈에 들어오는 라이브 분석 통계를 제공하여 시스템 서류 검토 단계의 규격을 빈틈없이 준비해줍니다.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Humble Footer */}
      <footer className="bg-white border-t border-gray-100 py-6 mt-16 text-center select-none">
        <p className="text-[11px] text-gray-400 font-sans">
          &copy; 2026 AI 자기소개서 빌더. Crafted with precise Gemini Generative AI for professional Korean communication.
        </p>
      </footer>
    </div>
  );
}
