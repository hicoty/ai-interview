// 客戶端元件：要用 useState / useEffect、處理點擊與輸入，所以必須在瀏覽器執行。
"use client";

import { useEffect, useRef, useState } from "react";
import {
  DEFAULT_QUESTIONS, // 預設題數（3）
  MAX_QUESTIONS, // 題數上限（10）
  MIN_QUESTIONS, // 題數下限（1）
  type Evaluation, // 最終評分的資料結構
  type InterviewResponse, // API 回傳的資料結構（出題 或 評分）
  type Turn, // 對話中的一則訊息：{ role: 面試官/求職者, content: 內容 }
} from "@/lib/interview-types";

// 頁面的三個階段：setup（設定）→ interview（面試中）→ result（結果）
type Stage = "setup" | "interview" | "result";

export function InterviewApp() {
  // ===== 狀態（State）=====
  const [stage, setStage] = useState<Stage>("setup"); // 目前階段
  const [jobDescription, setJobDescription] = useState(""); // 職缺描述
  const [questionCount, setQuestionCount] = useState(DEFAULT_QUESTIONS); // 題數
  // 完整對話紀錄。後端不保存任何東西，每次都把整份紀錄送給 API。
  const [history, setHistory] = useState<Turn[]>([]);
  const [answer, setAnswer] = useState(""); // 輸入框中尚未送出的回答
  const [questionNumber, setQuestionNumber] = useState(0); // 目前第幾題
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null); // 評分結果
  const [loading, setLoading] = useState(false); // 是否等待 API 中
  const [error, setError] = useState<string | null>(null); // 錯誤訊息
  const bottomRef = useRef<HTMLDivElement>(null); // 對話最底部的捲動錨點

  // 對話或載入狀態改變時，自動捲到最新訊息
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [history, loading]);

  // 已回答的題數（用來判斷進度、以及等待中是在「出題」還是「評分」）
  const answered = history.filter((t) => t.role === "candidate").length;

  // ===== 核心：呼叫後端 /api/interview =====
  // 後端依「已回答幾題」決定回傳下一題（question）或評分（evaluation）。
  // 回傳 true / false 代表成功與否，讓呼叫者決定失敗時要不要還原畫面。
  async function callInterview(nextHistory: Turn[]) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobDescription, questionCount, history: nextHistory }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "發生錯誤");

      const result = data as InterviewResponse;
      if (result.type === "question") {
        // 新題目：接到對話紀錄後面
        setHistory([...nextHistory, { role: "interviewer", content: result.message }]);
        setQuestionNumber(result.questionNumber);
      } else {
        // 評分：存起來並切到結果階段
        setHistory(nextHistory);
        setEvaluation(result.evaluation);
        setStage("result");
      }
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "發生錯誤");
      return false;
    } finally {
      setLoading(false);
    }
  }

  // 按下「開始面試」：用空的對話呼叫 API → 後端出第 1 題
  async function startInterview() {
    if (!jobDescription.trim()) return;
    setStage("interview");
    setHistory([]);
    const ok = await callInterview([]);
    if (!ok) setStage("setup"); // 失敗退回設定頁
  }

  // 送出回答：先樂觀地顯示在畫面上，失敗再還原
  async function submitAnswer() {
    const content = answer.trim();
    if (!content || loading) return;
    const nextHistory: Turn[] = [...history, { role: "candidate", content }];
    setHistory(nextHistory);
    setAnswer("");
    const ok = await callInterview(nextHistory);
    if (!ok) {
      setHistory(history);
      setAnswer(content);
    }
  }

  // 重新開始：保留職缺描述與題數，方便同一職缺再練一次
  function reset() {
    setStage("setup");
    setHistory([]);
    setAnswer("");
    setQuestionNumber(0);
    setEvaluation(null);
    setError(null);
  }

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-12">
      {/* 頁面標題 */}
      <div className="mb-10">
        <div className="flex items-center gap-3 font-mono text-xs tracking-[0.2em] text-muted uppercase">
          <span className="h-px w-8 bg-current" />
          {stage === "setup" ? "Setup" : stage === "interview" ? "Live interview" : "Report"}
        </div>
        <h1 className="mt-4 font-display text-4xl tracking-tight sm:text-5xl">
          {stage === "setup" && (
            <>
              先告訴我，你要面試<span className="italic">什麼職位</span>？
            </>
          )}
          {stage === "interview" && (
            <>
              面試進行中<span className="text-accent">.</span>
            </>
          )}
          {stage === "result" && (
            <>
              你的<span className="marker italic">面試報告</span>
            </>
          )}
        </h1>
      </div>

      {/* 錯誤提示 */}
      {error && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-2xl border border-accent/30 bg-accent-soft/60 px-5 py-4 text-sm"
        >
          <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-accent text-xs text-white">
            !
          </span>
          <span>{error}</span>
        </div>
      )}

      {stage === "setup" && (
        <SetupForm
          jobDescription={jobDescription}
          setJobDescription={setJobDescription}
          questionCount={questionCount}
          setQuestionCount={setQuestionCount}
          loading={loading}
          onStart={startInterview}
        />
      )}

      {stage !== "setup" && (
        <section className="flex flex-col gap-6">
          {/* 進度條：每一題一格，已完成的填滿 */}
          {stage === "interview" && (
            <div className="rounded-2xl border border-line bg-card px-5 py-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted">進度</span>
                <span className="font-mono">
                  {String(questionNumber).padStart(2, "0")} / {String(questionCount).padStart(2, "0")}
                </span>
              </div>
              <div className="mt-3 flex gap-1.5">
                {Array.from({ length: questionCount }, (_, i) => (
                  <div
                    key={i}
                    className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${
                      i < answered ? "bg-ink" : i < questionNumber ? "bg-accent" : "bg-line"
                    }`}
                  />
                ))}
              </div>
            </div>
          )}

          {/* 對話列表 */}
          <div className="flex flex-col gap-4">
            {history.map((t, i) => (
              <Message key={i} turn={t} />
            ))}
            {loading && <Typing label={answered >= questionCount ? "面試官正在評分中" : "面試官思考中"} />}
            <div ref={bottomRef} />
          </div>

          {/* 回答輸入區：黏在畫面底部 */}
          {stage === "interview" && history.length > 0 && (
            <div className="sticky bottom-4 rounded-2xl border border-ink/15 bg-card p-2 shadow-[0_20px_50px_-20px_rgb(20_20_19/0.35)] focus-within:border-ink">
              <textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                // Ctrl/Cmd + Enter 送出；單按 Enter 換行
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) submitAnswer();
                }}
                rows={4}
                maxLength={3000}
                disabled={loading}
                placeholder="輸入你的回答……"
                aria-label="你的回答"
                className="w-full resize-none bg-transparent px-3 pt-2 leading-relaxed outline-none placeholder:text-muted/70"
              />
              <div className="flex items-center justify-between px-2 pb-1">
                <span className="text-xs text-muted">
                  <kbd className="rounded border border-line bg-paper px-1.5 py-0.5 font-mono text-[10px]">Ctrl</kbd>{" "}
                  +{" "}
                  <kbd className="rounded border border-line bg-paper px-1.5 py-0.5 font-mono text-[10px]">Enter</kbd>{" "}
                  送出
                </span>
                <button
                  onClick={submitAnswer}
                  disabled={!answer.trim() || loading}
                  className="group inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-ink"
                >
                  送出回答
                  <span className="transition-transform group-hover:translate-x-0.5">→</span>
                </button>
              </div>
            </div>
          )}

          {stage === "result" && evaluation && <EvaluationReport evaluation={evaluation} onRestart={reset} />}
        </section>
      )}
    </main>
  );
}

// ===== 設定表單 =====
function SetupForm({
  jobDescription,
  setJobDescription,
  questionCount,
  setQuestionCount,
  loading,
  onStart,
}: {
  jobDescription: string;
  setJobDescription: (v: string) => void;
  questionCount: number;
  setQuestionCount: (n: number) => void;
  loading: boolean;
  onStart: () => void;
}) {
  // 把題數限制在 MIN～MAX 之間
  const clamp = (n: number) => Math.min(MAX_QUESTIONS, Math.max(MIN_QUESTIONS, n));

  return (
    <section className="grid gap-5 md:grid-cols-[1fr_280px]">
      {/* 左：職缺描述 */}
      <div className="rounded-3xl border border-line bg-card p-6 focus-within:border-ink/40">
        <div className="flex items-center justify-between">
          <label htmlFor="jd" className="flex items-center gap-3 font-medium">
            <span className="font-mono text-xs text-muted">01</span>
            職缺描述
          </label>
          <span className="font-mono text-xs text-muted">{jobDescription.length} / 5000</span>
        </div>
        <textarea
          id="jd"
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          rows={13}
          maxLength={5000}
          placeholder={"例如：\n前端工程師\n・熟悉 React / Next.js、TypeScript\n・重視網頁效能與使用者體驗\n・3 年以上相關經驗"}
          className="mt-4 w-full resize-none bg-transparent leading-relaxed outline-none placeholder:text-muted/60"
        />
      </div>

      {/* 右：題數與開始按鈕 */}
      <div className="flex flex-col gap-5">
        <div className="rounded-3xl border border-line bg-card p-6">
          <div className="flex items-center gap-3 font-medium">
            <span className="font-mono text-xs text-muted">02</span>
            題數
          </div>
          {/* 加減按鈕的數字選擇器 */}
          <div className="mt-5 flex items-center justify-between">
            <StepButton
              label="減少題數"
              disabled={questionCount <= MIN_QUESTIONS}
              onClick={() => setQuestionCount(clamp(questionCount - 1))}
            >
              −
            </StepButton>
            <div className="text-center">
              <div className="font-display text-6xl leading-none" aria-live="polite">
                {questionCount}
              </div>
              <div className="mt-1 text-xs text-muted">題</div>
            </div>
            <StepButton
              label="增加題數"
              disabled={questionCount >= MAX_QUESTIONS}
              onClick={() => setQuestionCount(clamp(questionCount + 1))}
            >
              +
            </StepButton>
          </div>
          <p className="mt-5 text-center text-xs text-muted">
            約 {questionCount * 2} 分鐘 · 可選 {MIN_QUESTIONS}–{MAX_QUESTIONS} 題
          </p>
        </div>

        <button
          onClick={onStart}
          disabled={!jobDescription.trim() || loading}
          className="group flex items-center justify-between rounded-3xl bg-accent px-6 py-5 text-left font-medium text-white shadow-[0_12px_40px_-12px] shadow-accent/70 transition-transform enabled:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
        >
          <span>
            <span className="block text-lg">{loading ? "準備中…" : "開始面試"}</span>
            <span className="block text-xs font-normal text-white/70">
              {jobDescription.trim() ? "面試官已就位" : "請先填寫職缺描述"}
            </span>
          </span>
          <span className="grid size-10 place-items-center rounded-full bg-white/20 transition-transform group-enabled:group-hover:translate-x-1">
            →
          </span>
        </button>

        <p className="px-2 text-xs leading-relaxed text-muted">
          小提示：職缺描述寫得越完整（技能、職責、年資），題目就越貼近真實面試。
        </p>
      </div>
    </section>
  );
}

function StepButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-11 place-items-center rounded-full border border-line text-xl transition-colors hover:border-ink hover:bg-ink hover:text-paper disabled:pointer-events-none disabled:opacity-30"
    >
      {children}
    </button>
  );
}

// ===== 單則對話訊息 =====
function Message({ turn }: { turn: Turn }) {
  const isInterviewer = turn.role === "interviewer";
  return (
    <div className={`animate-rise flex gap-3 ${isInterviewer ? "" : "flex-row-reverse"}`}>
      {/* 頭像 */}
      <div
        className={`grid size-9 shrink-0 place-items-center rounded-full text-xs font-medium ${
          isInterviewer ? "bg-ink font-display text-base text-paper italic" : "bg-lime text-ink"
        }`}
      >
        {isInterviewer ? "Ai" : "你"}
      </div>
      <div
        className={`max-w-[80%] rounded-2xl px-5 py-4 leading-relaxed whitespace-pre-wrap ${
          isInterviewer ? "rounded-tl-sm border border-line bg-card" : "rounded-tr-sm bg-ink text-paper"
        }`}
      >
        {turn.content}
      </div>
    </div>
  );
}

// 等待中的「打字」提示
function Typing({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="grid size-9 shrink-0 place-items-center rounded-full bg-ink font-display text-base text-paper italic">
        Ai
      </div>
      <div className="flex items-center gap-3 rounded-2xl rounded-tl-sm border border-line bg-card px-5 py-4 text-sm text-muted">
        <span className="flex gap-1">
          <span className="typing-dot size-1.5 rounded-full bg-muted" />
          <span className="typing-dot size-1.5 rounded-full bg-muted" />
          <span className="typing-dot size-1.5 rounded-full bg-muted" />
        </span>
        {label}
      </div>
    </div>
  );
}

// ===== 評分報告 =====
function EvaluationReport({ evaluation, onRestart }: { evaluation: Evaluation; onRestart: () => void }) {
  return (
    <div className="animate-rise mt-6 flex flex-col gap-5">
      {/* 總分 + 總結：深色主卡 */}
      <div className="grid gap-8 rounded-3xl bg-ink p-8 text-paper md:grid-cols-[auto_1fr] md:items-center">
        <ScoreRing score={evaluation.overallScore} />
        <div>
          <div className="font-mono text-xs tracking-[0.2em] text-paper/40 uppercase">Summary</div>
          <p className="mt-3 leading-relaxed whitespace-pre-wrap text-paper/85">{evaluation.summary}</p>
        </div>
      </div>

      {/* 優點 / 改進建議 */}
      <div className="grid gap-5 md:grid-cols-2">
        <ListCard title="優點" dot="bg-lime" items={evaluation.strengths} />
        <ListCard title="改進建議" dot="bg-accent" items={evaluation.improvements} />
      </div>

      {/* 各題回饋 */}
      <div className="mt-6">
        <h2 className="font-display text-3xl">各題回饋</h2>
        <div className="mt-5 flex flex-col gap-4">
          {evaluation.perQuestion.map((q, i) => (
            <article key={i} className="rounded-3xl border border-line bg-card p-6">
              <div className="flex items-start gap-4">
                <span className="font-mono text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>
                <p className="flex-1 font-medium leading-relaxed">{q.question}</p>
                {/* 分數徽章：依分數高低換顏色 */}
                <span
                  className={`shrink-0 rounded-full px-3 py-1 font-mono text-sm ${
                    q.score >= 7 ? "bg-lime text-ink" : q.score >= 4 ? "bg-paper-2 text-ink" : "bg-accent-soft text-accent"
                  }`}
                >
                  {q.score}/10
                </span>
              </div>
              {/* 分數條 */}
              <div className="mt-4 ml-8 h-1 overflow-hidden rounded-full bg-line">
                <div className="h-full rounded-full bg-ink" style={{ width: `${q.score * 10}%` }} />
              </div>
              <p className="mt-4 ml-8 text-sm leading-relaxed text-muted">{q.feedback}</p>
              {/* 建議的回答方式 */}
              {q.betterAnswer && (
                <div className="mt-5 ml-8 rounded-2xl border-l-4 border-accent bg-accent-soft/50 p-5">
                  <div className="text-xs font-semibold tracking-wider text-accent">建議的回答方式</div>
                  <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap text-ink/85">{q.betterAnswer}</p>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-line bg-paper-2/60 p-6">
        <p className="text-sm text-muted">把建議練熟，再來一場看看分數會不會更高？</p>
        <button
          onClick={onRestart}
          className="group inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-medium text-paper transition-colors hover:bg-accent"
        >
          再練一場
          <span className="transition-transform group-hover:rotate-180">↻</span>
        </button>
      </div>
    </div>
  );
}

// 環形分數圖：用 SVG 圓的 stroke-dasharray 畫出分數比例
function ScoreRing({ score }: { score: number }) {
  const r = 52;
  const circumference = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, score)) / 100;
  return (
    <div className="relative mx-auto size-36">
      <svg viewBox="0 0 120 120" className="size-full -rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="currentColor" strokeWidth="8" className="text-paper/10" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${circumference * pct} ${circumference}`}
          className="text-lime"
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="font-display text-5xl leading-none">{score}</div>
          <div className="mt-1 text-xs text-paper/50">/ 100</div>
        </div>
      </div>
    </div>
  );
}

function ListCard({ title, dot, items }: { title: string; dot: string; items: string[] }) {
  return (
    <div className="rounded-3xl border border-line bg-card p-6">
      <h3 className="flex items-center gap-2 font-medium">
        <span className={`size-2.5 rounded-full ${dot}`} />
        {title}
      </h3>
      <ul className="mt-4 space-y-3 text-sm leading-relaxed">
        {items.map((s, i) => (
          <li key={i} className="flex gap-3">
            <span className="font-mono text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>
            <span>{s}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
