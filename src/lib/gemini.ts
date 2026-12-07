// 僅供伺服器端使用（會讀取 API Key）
const API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const FALLBACK_MODELS = ["gemini-2.5-flash", "gemini-flash-lite-latest"];

type GeminiContent = {
  role: "user" | "model";
  parts: { text: string }[];
};

type GenerateOptions = {
  systemInstruction: string;
  contents: GeminiContent[];
  responseSchema: Record<string, unknown>;
};

export async function generateJson<T>({
  systemInstruction,
  contents,
  responseSchema,
}: GenerateOptions): Promise<T> {
  const apiKey = process.env.Gemini_API_Key;
  if (!apiKey) {
    throw new Error("缺少環境變數 Gemini_API_Key");
  }
  const primary = process.env.GEMINI_MODEL ?? "gemini-flash-latest";
  const models = [primary, ...FALLBACK_MODELS.filter((m) => m !== primary)];

  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: systemInstruction }] },
    contents,
    generationConfig: {
      temperature: 0.7,
      responseMimeType: "application/json",
      responseSchema,
    },
  });

  // 429 / 5xx（例如模型忙碌）時重試，並依序改用備援模型
  let res: Response | undefined;
  let lastError = "";
  outer: for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      res = await fetch(`${API_BASE}/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body,
      });
      if (res.ok) break outer;
      lastError = `${model} (${res.status}): ${(await res.text()).slice(0, 300)}`;
      if (res.status !== 429 && res.status < 500) {
        throw new Error(`Gemini API 錯誤 ${lastError}`);
      }
      await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
    }
  }
  if (!res?.ok) {
    throw new Error(`Gemini API 錯誤 ${lastError}`);
  }

  const data = await res.json();
  const text: string | undefined = data?.candidates?.[0]?.content?.parts
    ?.map((p: { text?: string }) => p.text ?? "")
    .join("");
  if (!text) {
    throw new Error("Gemini 沒有回傳內容");
  }
  return JSON.parse(text) as T;
}
