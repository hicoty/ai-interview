import Link from "next/link";

// 品牌標誌：一個「對話框」圖形 + 文字
export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label="AI Interview 首頁">
      <span
        className={`relative grid size-8 place-items-center rounded-[10px] rounded-bl-sm transition-transform group-hover:-rotate-6 ${
          inverted ? "bg-paper text-ink" : "bg-ink text-paper"
        }`}
      >
        <span className="font-display text-lg leading-none italic">Ai</span>
        <span className="absolute -top-1 -right-1 size-2.5 rounded-full bg-accent" />
      </span>
      <span className="font-display text-xl tracking-tight">AI Interview</span>
    </Link>
  );
}
