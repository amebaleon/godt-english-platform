import type { Metadata } from "next";
import Link from "next/link";
import { HeaderActions } from "@/components/HeaderActions";
import { PublicNav } from "@/components/PublicNav";
import "./globals.css";

export const metadata: Metadata = {
  title: "갓티영어 | 듣고, 풀고, 다시 말하는 영어",
  description: "갓티영어 공식 홈페이지입니다. 듣기, 내신, 오답 복습까지 이어지는 영어 수업을 안내합니다."
};

export const dynamic = "force-dynamic";

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko" data-scroll-behavior="smooth">
      <body>
        <div className="site-shell">
          <header className="topbar">
            <div className="container nav">
              <Link className="brand" href="/" aria-label="갓티영어 홈">
                <span className="brand-mark" aria-hidden="true" />
                <span>갓티영어</span>
              </Link>
              <PublicNav />
              <HeaderActions />
            </div>
          </header>
          {children}
          <footer className="footer">
            <div className="container grid two">
              <div>
                <div className="brand">
                  <span className="brand-mark" aria-hidden="true" />
                  <span>갓티영어</span>
                </div>
                <p className="muted">듣기와 내신, 오답 복습을 꾸준히 이어가는 영어 학습 공간입니다.</p>
              </div>
              <div>
                <strong>상담 안내</strong>
                <p className="muted">수업 가능 시간과 반 구성은 상담 문의를 남겨주시면 확인 후 안내드립니다.</p>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
