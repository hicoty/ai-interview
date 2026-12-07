import Link from "next/link";
import { Logo } from "./logo";

const COLUMNS = [
  {
    title: "產品",
    links: [
      { href: "/interview", label: "開始模擬面試" },
      { href: "/#features", label: "功能" },
      { href: "/#pricing", label: "方案" },
    ],
  },
  {
    title: "資源",
    links: [
      { href: "/#how", label: "使用流程" },
      { href: "/#faq", label: "常見問題" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="bg-ink text-paper">
      <div className="mx-auto max-w-6xl px-5 pt-16 pb-10">
        <div className="grid gap-12 md:grid-cols-[1.5fr_1fr_1fr]">
          <div className="max-w-sm">
            <Logo inverted />
            <p className="mt-4 text-sm leading-relaxed text-paper/60">
              把每一場面試都先練過一遍。依職缺出題、即時追問、結束給你具體的改進方向。
            </p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h4 className="text-xs font-medium tracking-[0.2em] text-paper/40 uppercase">
                {col.title}
              </h4>
              <ul className="mt-4 space-y-3 text-sm">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-paper/80 transition-colors hover:text-accent">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* 超大品牌字：footer 的視覺重點 */}
        <div
          aria-hidden
          className="mt-16 font-display text-[18vw] leading-[0.8] tracking-tight text-paper/[0.07] select-none md:text-[11rem]"
        >
          rehearse.
        </div>

        <div className="mt-8 flex flex-col justify-between gap-3 border-t border-paper/10 pt-6 text-xs text-paper/40 sm:flex-row">
          <span>© AI Interview</span>
          <span>Powered by Google Gemini</span>
        </div>
      </div>
    </footer>
  );
}
