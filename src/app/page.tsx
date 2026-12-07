import Link from "next/link";

// 首頁（Landing Page）：伺服器元件、純靜態內容，介紹產品並引導使用者到 /interview

// 「適用職缺」跑馬燈的內容
const ROLES = [
  "前端工程師",
  "產品經理",
  "資料分析師",
  "UI/UX 設計師",
  "後端工程師",
  "行銷企劃",
  "專案經理",
  "業務開發",
  "人資專員",
  "財務分析",
];

const STEPS = [
  {
    no: "01",
    title: "貼上職缺描述",
    body: "把 104、LinkedIn 上看到的 JD 直接貼進來，再選擇想練幾題（1–10 題）。",
  },
  {
    no: "02",
    title: "與 AI 面試官對話",
    body: "面試官依職缺出題，並根據你的回答決定要追問細節，還是換下一題。",
  },
  {
    no: "03",
    title: "拿到評分與參考回答",
    body: "總分、每題分數、優缺點，以及每一題「比較好的回答方式」與範例。",
  },
];

const FAQ = [
  {
    q: "需要註冊或付費嗎？",
    a: "不需要。打開就能直接開始模擬面試，目前完全免費。",
  },
  {
    q: "我的回答會被保存嗎？",
    a: "不會存在我們的伺服器或資料庫。對話只保留在你的瀏覽器分頁中，重新整理就會清除；回答內容會傳送給 Google Gemini 以產生題目與評分。",
  },
  {
    q: "支援哪些職缺？",
    a: "任何職缺都可以。面試官會從你貼上的職缺描述中抓出關鍵技能與職責來出題，描述寫得越完整，題目越精準。",
  },
  {
    q: "可以用英文面試嗎？",
    a: "目前面試以繁體中文進行。英文面試模式在規劃中。",
  },
  {
    q: "AI 的評分可以當真嗎？",
    a: "評分是很好的參考，能幫你找出回答中空泛、缺乏數據或答非所問的地方，但它無法取代真實面試官的判斷。把它當成一位嚴格的練習夥伴就好。",
  },
];

export default function LandingPage() {
  return (
    <main>
      <Hero />
      <RoleMarquee />
      <Features />
      <HowItWorks />
      <Pricing />
      <Faq />
      <FinalCta />
    </main>
  );
}

// ===== Hero 區 =====
function Hero() {
  return (
    <section className="bg-grid relative overflow-hidden border-b border-line">
      {/* 底部漸層，讓格線自然淡出 */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-paper to-transparent" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pt-20 pb-24 lg:grid-cols-[1.1fr_1fr] lg:pt-28">
        <div className="animate-rise">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-3 py-1 text-xs text-muted">
            <span className="size-1.5 rounded-full bg-accent" />
            由 Google Gemini 驅動 · 免費使用
          </span>
          <h1 className="mt-6 font-display text-5xl leading-[1.1] tracking-tight sm:text-6xl lg:text-[4rem] xl:text-[4.25rem]">
            下一場面試，
            <br />
            <span className="whitespace-nowrap">
              先在這裡<span className="marker italic">練過一遍</span>。
            </span>
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted">
            貼上職缺描述，AI 面試官依職缺出題、針對你的回答追問，結束後給你評分、改進建議，以及每一題的參考回答。
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              href="/interview"
              className="group inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3.5 font-medium text-white shadow-[0_8px_30px_-8px] shadow-accent/60 transition-transform hover:-translate-y-0.5"
            >
              免費開始模擬面試
              <span className="transition-transform group-hover:translate-x-1">→</span>
            </Link>
            <Link
              href="/#how"
              className="rounded-full border border-ink/15 px-6 py-3.5 font-medium transition-colors hover:border-ink"
            >
              看看怎麼運作
            </Link>
          </div>
          <p className="mt-6 text-sm text-muted">不需註冊 · 約 5 分鐘完成一場 · 1–10 題自由選</p>
        </div>

        <ProductPreview />
      </div>
    </section>
  );
}

// Hero 右側：產品畫面示意（純裝飾的假資料）
function ProductPreview() {
  return (
    <div className="animate-rise relative [animation-delay:150ms]" aria-hidden>
      {/* 主視窗 */}
      <div className="relative rotate-[1.5deg] rounded-2xl border border-line bg-card shadow-[0_30px_80px_-30px_rgb(20_20_19/0.35)]">
        <div className="flex items-center gap-1.5 border-b border-line px-4 py-3">
          <span className="size-2.5 rounded-full bg-line" />
          <span className="size-2.5 rounded-full bg-line" />
          <span className="size-2.5 rounded-full bg-line" />
          <span className="ml-3 text-xs text-muted">模擬面試 · 前端工程師</span>
          <span className="ml-auto font-mono text-xs text-muted">2 / 3</span>
        </div>
        <div className="space-y-3 p-5 pb-32 text-sm">
          <Bubble who="面試官">
            你提到用 React.memo 優化渲染，能說說當時是怎麼定位出效能瓶頸的嗎？
          </Bubble>
          <Bubble who="你" me>
            我先用 React DevTools Profiler 錄製操作，發現清單每次點擊都整批重新渲染……
          </Bubble>
          <div className="flex items-center gap-2 pl-1 text-muted">
            <span className="flex gap-1">
              <span className="typing-dot size-1.5 rounded-full bg-muted" />
              <span className="typing-dot size-1.5 rounded-full bg-muted" />
              <span className="typing-dot size-1.5 rounded-full bg-muted" />
            </span>
            <span className="text-xs">面試官思考中</span>
          </div>
        </div>
      </div>

      {/* 浮動的評分卡片 */}
      <div className="absolute -bottom-16 -left-4 w-56 -rotate-3 rounded-2xl bg-ink p-5 text-paper shadow-2xl sm:-left-10">
        <div className="text-xs tracking-widest text-paper/50 uppercase">Overall</div>
        <div className="mt-1 flex items-baseline gap-1">
          <span className="font-display text-5xl">82</span>
          <span className="text-paper/50">/100</span>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-paper/15">
          <div className="h-full w-[82%] rounded-full bg-lime" />
        </div>
        <div className="mt-3 text-xs text-paper/60">回答具體、有量化成果</div>
      </div>

      {/* 浮動的小標籤 */}
      <div className="absolute -top-5 right-4 rotate-6 rounded-full bg-lime px-3 py-1.5 text-xs font-medium text-ink shadow-lg">
        ✦ 會追問的面試官
      </div>
    </div>
  );
}

function Bubble({ who, me, children }: { who: string; me?: boolean; children: React.ReactNode }) {
  return (
    <div className={`flex ${me ? "justify-end" : ""}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-3 leading-relaxed ${
          me ? "rounded-br-sm bg-ink text-paper" : "rounded-bl-sm bg-paper-2"
        }`}
      >
        <div className={`mb-1 text-[10px] tracking-wider ${me ? "text-paper/50" : "text-muted"}`}>
          {who}
        </div>
        {children}
      </div>
    </div>
  );
}

// ===== 職缺跑馬燈 =====
function RoleMarquee() {
  // 內容重複兩次，搭配 translateX(-50%) 動畫形成無縫循環
  const items = [...ROLES, ...ROLES];
  return (
    <section className="overflow-hidden border-b border-line bg-card py-5">
      <div className="flex w-max animate-[marquee_40s_linear_infinite] gap-10 motion-reduce:animate-none">
        {items.map((r, i) => (
          <span key={i} className="flex items-center gap-10 font-display text-2xl text-ink/70">
            {r}
            <span className="text-accent">✦</span>
          </span>
        ))}
      </div>
    </section>
  );
}

// ===== 功能區（Bento Grid）=====
function Features() {
  return (
    <section id="features" className="scroll-mt-16 border-b border-line">
      <div className="mx-auto max-w-6xl px-5 py-24">
        <SectionHeading
          eyebrow="Features"
          title={
            <>
              不只是題庫，
              <br />
              是一位<span className="italic">真的會聽</span>的面試官。
            </>
          }
        />

        <div className="mt-14 grid gap-4 md:grid-cols-6">
          {/* 大卡：依職缺出題 */}
          <FeatureCard className="md:col-span-4" index="01" title="依職缺量身出題">
            <p>
              貼上任何職缺描述，面試官會抓出關鍵技能與職責，出最可能被問到的題目，而不是千篇一律的「請自我介紹」。
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {["React", "TypeScript", "效能優化", "跨部門溝通", "系統設計"].map((t) => (
                <span key={t} className="rounded-full border border-line bg-paper px-3 py-1 text-xs">
                  {t}
                </span>
              ))}
            </div>
          </FeatureCard>

          {/* 深色卡：題數自由 */}
          <div className="flex flex-col justify-between rounded-3xl bg-ink p-7 text-paper md:col-span-2">
            <span className="font-mono text-xs text-paper/40">02</span>
            <div>
              <div className="font-display text-7xl leading-none">
                1<span className="text-accent">–</span>10
              </div>
              <h3 className="mt-4 text-lg font-medium">題數自己決定</h3>
              <p className="mt-2 text-sm leading-relaxed text-paper/60">
                午休快速練 1 題，或週末完整模擬 10 題。
              </p>
            </div>
          </div>

          <FeatureCard className="md:col-span-2" index="03" title="會追問的面試官">
            <p>回答太模糊？面試官會像真人一樣往下追問，逼你把細節講清楚。</p>
          </FeatureCard>

          {/* 寬卡：參考回答示意 */}
          <FeatureCard className="md:col-span-4" index="04" title="每一題都有參考回答">
            <p>不只告訴你哪裡不好，還示範怎麼答得更好：先給回答架構，再給一段可以直接參考的範例。</p>
            <div className="mt-6 rounded-2xl border-l-4 border-accent bg-accent-soft/60 p-4 text-sm">
              <div className="text-xs font-semibold text-accent">建議的回答方式</div>
              <p className="mt-1 text-ink/80">
                用 STAR 結構：先說明情境與目標，再講你採取的具體行動，最後用數據收尾，例如「P95 從 800ms 降到
                120ms」。
              </p>
            </div>
          </FeatureCard>

          <FeatureCard className="md:col-span-3" index="05" title="具體的評分報告">
            <p>總分、每題分數、優點與改進建議一次看完，清楚知道下次該加強哪裡。</p>
          </FeatureCard>

          <FeatureCard className="md:col-span-3" index="06" title="不留下你的資料">
            <p>不需註冊，對話不寫入資料庫。關掉分頁，紀錄就跟著消失。</p>
          </FeatureCard>
        </div>
      </div>
    </section>
  );
}

function FeatureCard({
  index,
  title,
  className = "",
  children,
}: {
  index: string;
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`group rounded-3xl border border-line bg-card p-7 transition-colors hover:border-ink/30 ${className}`}
    >
      <span className="font-mono text-xs text-muted">{index}</span>
      <h3 className="mt-6 text-lg font-medium">{title}</h3>
      <div className="mt-2 text-sm leading-relaxed text-muted">{children}</div>
    </div>
  );
}

// ===== 使用流程 =====
function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-16 bg-ink text-paper">
      <div className="mx-auto max-w-6xl px-5 py-24">
        <SectionHeading
          dark
          eyebrow="How it works"
          title={
            <>
              三個步驟，
              <span className="italic text-accent">五分鐘</span>一場面試。
            </>
          }
        />
        <ol className="mt-16 grid gap-px overflow-hidden rounded-3xl bg-paper/10 md:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.no} className="bg-ink p-8">
              <div className="font-display text-6xl text-paper/20">{s.no}</div>
              <h3 className="mt-8 text-xl font-medium">{s.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-paper/60">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

// ===== 方案 =====
function Pricing() {
  return (
    <section id="pricing" className="scroll-mt-16 border-b border-line">
      <div className="mx-auto max-w-6xl px-5 py-24">
        <SectionHeading
          eyebrow="Pricing"
          title={
            <>
              現在，<span className="marker italic">完全免費</span>。
            </>
          }
        />
        <div className="mt-14 grid gap-4 md:grid-cols-2">
          {/* 免費方案 */}
          <div className="relative flex flex-col rounded-3xl border-2 border-ink bg-card p-8">
            <span className="absolute -top-3 left-8 rounded-full bg-accent px-3 py-1 text-xs font-medium text-white">
              目前方案
            </span>
            <h3 className="text-lg font-medium">Free</h3>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="font-display text-6xl">NT$0</span>
              <span className="text-muted">/ 永久</span>
            </div>
            <ul className="mt-8 flex-1 space-y-3 text-sm">
              {["無限次模擬面試", "每場 1–10 題", "依職缺出題 + 追問", "完整評分報告", "每題參考回答"].map((f) => (
                <Check key={f}>{f}</Check>
              ))}
            </ul>
            <Link
              href="/interview"
              className="mt-8 rounded-full bg-ink py-3.5 text-center font-medium text-paper transition-colors hover:bg-accent"
            >
              立即開始
            </Link>
          </div>

          {/* Pro 方案（即將推出） */}
          <div className="flex flex-col rounded-3xl border border-line bg-paper-2/60 p-8">
            <h3 className="text-lg font-medium">Pro</h3>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="font-display text-6xl text-ink/40">即將推出</span>
            </div>
            <ul className="mt-8 flex-1 space-y-3 text-sm text-muted">
              {["英文面試模式", "語音作答", "面試紀錄保存與進步追蹤", "上傳履歷，針對經歷出題"].map((f) => (
                <Check key={f} muted>
                  {f}
                </Check>
              ))}
            </ul>
            <span className="mt-8 rounded-full border border-line py-3.5 text-center font-medium text-muted">
              敬請期待
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Check({ muted, children }: { muted?: boolean; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3">
      <span
        className={`grid size-5 shrink-0 place-items-center rounded-full text-[10px] ${
          muted ? "bg-line text-muted" : "bg-lime text-ink"
        }`}
      >
        ✓
      </span>
      {children}
    </li>
  );
}

// ===== 常見問題（用原生 <details> 做手風琴，不需要 JavaScript）=====
function Faq() {
  return (
    <section id="faq" className="scroll-mt-16 border-b border-line">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-24 md:grid-cols-[1fr_1.6fr]">
        <SectionHeading eyebrow="FAQ" title="常見問題" />
        <div className="divide-y divide-line border-y border-line">
          {FAQ.map((item) => (
            <details key={item.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-medium [&::-webkit-details-marker]:hidden">
                {item.q}
                <span className="grid size-8 shrink-0 place-items-center rounded-full border border-line text-muted transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 pr-12 leading-relaxed text-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

// ===== 最後的行動呼籲 =====
function FinalCta() {
  return (
    <section className="px-5 py-20">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-accent px-8 py-16 text-white md:px-16 md:py-20">
        {/* 裝飾用的大圓 */}
        <div className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full border-[40px] border-white/10" />
        <div className="pointer-events-none absolute -bottom-32 right-40 size-64 rounded-full bg-white/10" />
        <div className="relative max-w-2xl">
          <h2 className="font-display text-4xl leading-tight sm:text-5xl md:text-6xl">
            準備好了嗎？
            <br />
            <span className="italic">面試官已經在等你。</span>
          </h2>
          <p className="mt-5 text-lg text-white/80">貼上職缺描述，五分鐘後你會知道自己哪裡還能更好。</p>
          <Link
            href="/interview"
            className="group mt-9 inline-flex items-center gap-2 rounded-full bg-ink px-7 py-4 font-medium text-paper transition-transform hover:-translate-y-0.5"
          >
            開始模擬面試
            <span className="transition-transform group-hover:translate-x-1">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

// 區塊標題：小字 eyebrow + 大標
function SectionHeading({
  eyebrow,
  title,
  dark,
}: {
  eyebrow: string;
  title: React.ReactNode;
  dark?: boolean;
}) {
  return (
    <div>
      <div
        className={`flex items-center gap-3 font-mono text-xs tracking-[0.2em] uppercase ${
          dark ? "text-paper/50" : "text-muted"
        }`}
      >
        <span className="h-px w-8 bg-current" />
        {eyebrow}
      </div>
      <h2 className="mt-5 font-display text-4xl leading-tight tracking-tight sm:text-5xl">{title}</h2>
    </div>
  );
}
