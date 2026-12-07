import { generateJson } from "@/lib/gemini";
import {
  MAX_QUESTIONS,
  MIN_QUESTIONS,
  type Evaluation,
  type InterviewRequest,
  type InterviewResponse,
  type Turn,
} from "@/lib/interview-types";

const MAX_JD_LENGTH = 5000;
const MAX_ANSWER_LENGTH = 3000;

function toGeminiContents(jobDescription: string, history: Turn[]) {
  // 第一則 user 訊息帶入職缺描述，之後依序轉換對話
  return [
    {
      role: "user" as const,
      parts: [{ text: `以下是職缺描述：\n${jobDescription}\n\n請開始面試。` }],
    },
    ...history.map((t) => ({
      role: t.role === "interviewer" ? ("model" as const) : ("user" as const),
      parts: [{ text: t.content }],
    })),
  ];
}

const questionSchema = {
  type: "OBJECT",
  properties: {
    message: {
      type: "STRING",
      description: "面試官要對求職者說的話（可含簡短回饋），結尾為一個問題",
    },
  },
  required: ["message"],
};

const evaluationSchema = {
  type: "OBJECT",
  properties: {
    overallScore: { type: "INTEGER", description: "總分 0-100" },
    summary: { type: "STRING", description: "整體表現總結" },
    strengths: { type: "ARRAY", items: { type: "STRING" } },
    improvements: { type: "ARRAY", items: { type: "STRING" } },
    perQuestion: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          question: { type: "STRING" },
          score: { type: "INTEGER", description: "此題分數 0-10" },
          feedback: { type: "STRING", description: "對求職者實際回答的評語" },
          betterAnswer: {
            type: "STRING",
            description:
              "這題比較好的回答方式：先點出回答架構/要點，再附一段可直接參考的範例回答",
          },
        },
        required: ["question", "score", "feedback", "betterAnswer"],
      },
    },
  },
  required: ["overallScore", "summary", "strengths", "improvements", "perQuestion"],
};

function questionPrompt(questionNumber: number, total: number) {
  const base = `你是一位專業、友善但嚴謹的面試官，正在依照使用者提供的職缺描述進行模擬面試。
全程使用繁體中文。整場面試共 ${total} 題，現在要提出第 ${questionNumber} 題。
規則：
- 一次只問一個問題，問題要和職缺描述中的技能、職責高度相關。
- 不要在此階段給分數或完整評價。`;
  if (questionNumber === 1) {
    return `${base}
- 先用一兩句話簡短開場（打招呼並說明共 ${total} 題），再提出第 1 題。`;
  }
  return `${base}
- 先針對求職者上一題的回答給一句簡短回應。
- 接著依據回答品質決定：若回答模糊、有值得深挖之處，就提出「追問」；否則出一道新的題目。
- 訊息中標示「第 ${questionNumber} 題」。`;
}

const evaluationPrompt = (total: number) => `你是一位資深面試官，模擬面試已結束（共 ${total} 題）。
請以繁體中文，根據職缺描述與求職者的全部回答，給出客觀評分與具體可行的建議。
- perQuestion 依序對應面試中的 ${total} 個問題，每一題都要有 betterAnswer。
- betterAnswer 要貼合此職缺與題目：先列出好回答應包含的要點或結構（例如 STAR），再提供一段第一人稱的範例回答；可參考求職者原本的內容加以改寫，但不要捏造求職者沒提過的具體公司名稱。
- overallScore 為 0-100 的整數，各題 score 為 0-10 的整數。
- 若回答空泛或答非所問，請如實反映在分數上。`;

function badRequest(message: string) {
  return Response.json({ error: message }, { status: 400 });
}

export async function POST(request: Request) {
  let body: InterviewRequest;
  try {
    body = await request.json();
  } catch {
    return badRequest("請求格式錯誤");
  }

  const jobDescription = body?.jobDescription?.trim();
  const history = Array.isArray(body?.history) ? body.history : [];

  const total = Number(body?.questionCount);

  if (!jobDescription) return badRequest("請提供職缺描述");
  if (!Number.isInteger(total) || total < MIN_QUESTIONS || total > MAX_QUESTIONS)
    return badRequest(`題數請介於 ${MIN_QUESTIONS} 到 ${MAX_QUESTIONS} 之間`);
  if (jobDescription.length > MAX_JD_LENGTH)
    return badRequest(`職缺描述請少於 ${MAX_JD_LENGTH} 字`);
  if (
    !history.every(
      (t) =>
        (t?.role === "interviewer" || t?.role === "candidate") &&
        typeof t.content === "string" &&
        t.content.length <= MAX_ANSWER_LENGTH,
    )
  ) {
    return badRequest("對話紀錄格式錯誤或內容過長");
  }

  // 由伺服器依「已回答數」決定階段，避免前端或模型跳關
  const answered = history.filter((t) => t.role === "candidate").length;
  if (answered > total) return badRequest("面試已結束");

  const contents = toGeminiContents(jobDescription, history);

  try {
    let result: InterviewResponse;
    if (answered < total) {
      const questionNumber = answered + 1;
      const { message } = await generateJson<{ message: string }>({
        systemInstruction: questionPrompt(questionNumber, total),
        contents,
        responseSchema: questionSchema,
      });
      result = { type: "question", questionNumber, message };
    } else {
      const evaluation = await generateJson<Evaluation>({
        systemInstruction: evaluationPrompt(total),
        contents: [
          ...contents,
          { role: "user", parts: [{ text: "面試結束，請給出評分與建議。" }] },
        ],
        responseSchema: evaluationSchema,
      });
      result = { type: "evaluation", evaluation };
    }
    return Response.json(result);
  } catch (err) {
    console.error("[/api/interview]", err);
    return Response.json(
      { error: "AI 面試官暫時無法回應，請稍後再試" },
      { status: 502 },
    );
  }
}
