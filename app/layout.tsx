import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SEO 블로그 글 생성기',
  description: '주제를 입력하면 메인 글 1개 + 서브 글 4개를 자동 생성합니다.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
