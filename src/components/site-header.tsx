import Link from "next/link";
import { Logo } from "./logo";

// 導覽連結：指到首頁各區塊的錨點（從 /interview 點也能跳回首頁對應位置）
const NAV = [
  { href: "/#features", label: "功能" },
  { href: "/#how", label: "使用流程" },
  { href: "/#pricing", label: "方案" },
  { href: "/#faq", label: "常見問題" },
];

export function SiteHeader() {
  return (
    // sticky + 半透明模糊背景：捲動時固定在上方，又能隱約看到底下內容
    <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Logo />
        <nav className="hidden items-center gap-8 text-sm text-muted md:flex">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="transition-colors hover:text-ink">
              {item.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/interview"
          className="group inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper transition-colors hover:bg-accent"
        >
          開始模擬面試
          <span className="transition-transform group-hover:translate-x-0.5">→</span>
        </Link>
      </div>
    </header>
  );
}
