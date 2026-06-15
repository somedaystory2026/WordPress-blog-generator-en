# ✍️ SEO 블로그 글 생성기

주제 하나를 입력하면 **메인 글 1개 + 서브 글 4개**를 자동으로 생성하는 Next.js 앱입니다.

## 📁 프로젝트 구조

```
seo-blog-generator/
├── app/
│   ├── api/generate/route.ts   ← Anthropic API 호출 (서버)
│   ├── page.tsx                ← 메인 페이지
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ArticlePanel.tsx        ← HTML 코드 표시 + 복사/다운로드
│   └── SearchBar.tsx           ← 주제 입력창
├── data/
│   └── prompts.ts              ← 시스템 프롬프트 및 글 유형 정의
├── .env.local                  ← API 키 설정 (직접 입력 필요)
└── package.json
```

## 🚀 시작하기

### 1. 의존성 설치

```bash
npm install
```

### 2. API 키 설정

`.env.local` 파일을 열고 Anthropic API 키를 입력합니다:

```
ANTHROPIC_API_KEY=sk-ant-여기에_실제_키_입력
```

> API 키는 https://console.anthropic.com 에서 발급받을 수 있습니다.

### 3. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 http://localhost:3000 접속

## 📝 생성되는 글 목록

| 탭 | 주제 |
|---|---|
| 메인 글 | 핵심 정보 총정리 |
| 서브 1 | 준비 방법 / 시작하는 법 |
| 서브 2 | 수입 현실 / 솔직한 후기 |
| 서브 3 | 장단점 / 힘든 점과 극복법 |
| 서브 4 | 전망 / 추천 대상 |

## 💡 사용법

1. 입력창에 주제 입력 (예: `미국 트럭커로 연봉 10만불 이상 벌기`)
2. 생성하기 버튼 클릭 (또는 엔터)
3. 순서대로 5개 글 자동 생성
4. 각 탭에서 HTML 코드 복사 또는 `.html` 파일로 다운로드
5. 미리보기 탭으로 실제 렌더링 확인 가능
