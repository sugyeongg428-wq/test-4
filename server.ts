import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with User-Agent telemetry
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// API endpoint for self-introduction generation
app.post("/api/intro/generate", async (req, res) => {
  try {
    const {
      category,
      role,
      topic,
      tone,
      lengthLimit,
      keywords,
      experiences,
      strengths,
      customPrompt
    } = req.body;

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY") {
      return res.status(400).json({
        error: "system-no-key",
        message: "Gemini API 키가 설정되지 않았습니다. AI 스튜디오 설정(Secrets)에서 GEMINI_API_KEY를 등록해주세요."
      });
    }

    // Build standard, thorough instructions to guide the model for peak Korean writing quality
    let categoryGuide = "";
    if (category === "recruit") {
      categoryGuide = `
[취업/대입 자기소개서 작성 규정]
1. 세련되고 임팩트 있는 '소제목'([소제목 내용 형태])으로 글을 시작해주십시오.
2. 성실, 노력 같은 진부한 단어(식상한 표현)는 최소화하고, 구체적인 수치나 행동 양식으로 경험을 서술하십시오.
3. [도입] -> [구체적 사례/문제해결 과정(STAR 기법: 상황-역할-행동-성과)] -> [회사/직무 기여 방안 및 마무리] 단계적 흐름을 엄격히 준수하십시오.
4. 문장은 간결하고 명확하게 끝마치며(~하였습니다, ~했습니다), 비문과 중언부언을 배제해주십시오.
`;
    } else if (category === "business") {
      categoryGuide = `
[전문 비즈니스 / 링크드인 프로필 규정]
1. 신뢰감을 주면서도 유능한 인상을 심어줄 수 있는 프로필 요약 형태로 작성하십시오.
2. 경력 사항 및 직무 강점이 한눈에 들어오도록 불필요한 미사여구를 없애고 명쾌하고 구조적인 언어로 쓰십시오.
3. 주요 역량이나 기술 세그먼트를 깔끔한 단락이나 리스트업으로 정리해도 좋습니다.
4. 문맥상 적절한 비즈니스 경어체(~합니다)를 활용하십시오.
`;
    } else if (category === "social") {
      categoryGuide = `
[SNS 및 네트워킹 프로필 규정]
1. 친근하고 매력적이며, 사람들의 흥미를 유발할 수 있는 스타일로 작성하십시오.
2. 성격적 매력, 취미/관심사, 나의 가치관을 조화롭게 녹여내십시오.
3. 이모티콘을 대화하듯 위트 있게 섞어가며 독자의 가독성을 극대화시켜 주십시오.
4. 개성 있는 첫인상을 남길 수 있도록 유연한 어조(~해요체 또는 개성 있는 반말체도 가능하나 기본은 존댓말)로 디자인해 주십시오.
`;
    } else if (category === "pitch") {
      categoryGuide = `
[1분 스피치 / 엘리베이터 피치 규정]
1. 오프닝 훅(귀에 꽂히는 비유나 첫 마디)으로 청중의 주의를 단번에 사로잡으십시오.
2. 자신이 하는 일, 자신만의 무기/차별점, 그리고 협업/만남의 기대 효과를 60초 내외로 읽을 수 있게 한 흐름으로 작성해 주십시오.
3. 말하듯이 자연스러운 구어체 체로 유연하게 서술하십시오 ("안녕하십니까, ~하는 OOO입니다" 로 시작해서 "감사합니다"로 마무리).
`;
    }

    const keywordList = keywords && keywords.length > 0 ? keywords.join(", ") : "없음";

    const prompt = `
당신은 한국 최고의 자기소개서 컨설턴트 및 카피라이터입니다. 전달받은 사용자의 정보와 작성 기준에 입각하여 완전히 새로워진 최고급 자기소개문(자기소개서)을 한글로 정성껏 집필해 주십시오.

[신원 및 직무 정보]
- 분야/역할: ${role}
- 주제/항목: ${topic}
- 핵심 키워드: ${keywordList}
- 대표적 경험/경력 사항: ${experiences || "자연스럽게 어울리는 예시 추가 바람"}
- 나의 강점/가치관: ${strengths || "자연스럽게 어울리는 예시 추가 바람"}
- 어조/말투 분위기: ${tone}
- 권장 글자수: 공백 포함 약 ${lengthLimit}자 이내 (가장 보기 좋은 길이로 완성하되, 마크다운 기호를 제외한 순수 텍스트 공백 포함 글자 수가 ${lengthLimit}자를 유의미하게 초과하지 않도록 엄격히 맞춰 정제해 주십시오.)

${categoryGuide}

[작성 지침]
- 출력 결과물은 웹 화면에 마크다운으로 렌더링될 예정입니다. 가독성을 위해 적절히 문단을 나누고, 중요 포인트에는 굵게(**text**) 표시해 주십시오.
- 사용자가 준 정보가 단순하거나 부족한 경우, 해당 직무(${role})에서 반드시 요구되는 핵심 전문 경험과 디테일을 설득력 있게 가상의 살을 붙여 현실적이고 완성도 있게 다듬어 주십시오.
- 인격적이면서도 자연스럽게 글의 깊이를 살려야 합니다. "열정", "도전" 과 같은 추상적 만능 고정형 어휘를 무분별하게 남발하는 것을 금지합니다.
${customPrompt ? `- [사용자 추가 요구사항]: ${customPrompt}` : ""}

자, 이제 오직 이 사용자만을 위한 대체 불가능한 탁월한 자기소개서를 격조 높게 지필하여 주십시오.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    const generatedText = response.text || "";

    res.json({
      content: generatedText,
    });
  } catch (error: any) {
    console.error("Error generating self-introduction:", error);
    res.status(500).json({
      error: "server-error",
      message: error.message || "서버 통신 중 알 수 없는 오류가 발생했습니다."
    });
  }
});

// Serve frontend assets in production & development
const buildAndServe = async () => {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Full-Stack Server] running on http://localhost:${PORT}`);
  });
};

buildAndServe().catch((err) => {
  console.error("Failed to start server:", err);
});
