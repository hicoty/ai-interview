import type { Metadata } from "next";
import { InterviewApp } from "@/components/interview-app";

// /interview 頁面：本身是伺服器元件（才能匯出 metadata），
// 互動的部分全部放在客戶端元件 InterviewApp 裡。
export const metadata: Metadata = {
  title: "模擬面試",
};

export default function InterviewPage() {
  return <InterviewApp />;
}
