# QuizerAI — Frontend

> **Next.js 14 · TypeScript · Tailwind CSS · Zustand · TanStack Query · Axios**

QuizerAI is a **multi-tenant, AI-powered EdTech SaaS** platform. This repository is the **frontend web app** — a Next.js 14 App Router application with four distinct role-based dashboards (Global Admin, School Admin, Teacher, Student) and real-time AI features.

---

## Table of Contents

1. [What This Repo Does](#1-what-this-repo-does)
2. [Tech Stack](#2-tech-stack)
3. [TypeScript Concepts Used](#3-typescript-concepts-used)
4. [Project Structure](#4-project-structure)
5. [Role-Based Architecture](#5-role-based-architecture)
6. [Key Concepts for New Engineers](#6-key-concepts-for-new-engineers)
7. [GitHub Issues — Sprint Breakdown](#7-github-issues--sprint-breakdown)
8. [Page & Route Map](#8-page--route-map)
9. [Development Setup](#9-development-setup)
10. [Engineering Rules](#10-engineering-rules)

---

## 1. What This Repo Does

The frontend provides four fully separate dashboard experiences:

| Role | Dashboard | Key Pages |
|------|-----------|-----------|
| **Global Admin** | Platform control panel | Institution list, verify/suspend, subscription, platform analytics |
| **School Admin** | Institution management | Teacher/student CRUD, classroom builder, institution settings |
| **Teacher** | Teaching tools | Quiz builder, AI quiz generator, classroom view, results dashboard |
| **Student** | Learning interface | Quiz attempt, AI tutor chat, assignment submission, analytics |

**AI features on the frontend:**
- **AI Tutor**: Real-time streaming chat using SSE (Server-Sent Events) — tokens stream in as they're generated
- **AI Quiz Generator**: Multi-step wizard that polls a Celery task and previews generated questions
- **Document Summarizer**: Upload PDF/paste text → iterative AI pipeline → formatted markdown result
- **Assignment Evaluation**: Upload handwritten assignment → AI OCR + scoring results view

---

## 2. Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| Framework | **Next.js 14** (App Router) | SSR, file-based routing, layouts, streaming |
| Language | **TypeScript** (strict mode) | Type safety across all API contracts |
| Styling | **Tailwind CSS** | Utility-first, no runtime overhead |
| State | **Zustand** | Lightweight global store for auth + UI state |
| Data Fetching | **TanStack Query (React Query)** | Server state, caching, mutations, optimistic updates |
| HTTP Client | **Axios** | JWT interceptors, refresh token logic |
| Forms | **React Hook Form + Zod** | Performant forms with type-safe schema validation |
| Auth | **JWT** (in-memory) + refresh token (cookie) | Secure, role-based |
| Charts | **Recharts** | Responsive, composable analytics charts |
| Math Rendering | **KaTeX** | LaTeX math in quiz questions and AI tutor |
| Notifications | **Firebase Web Push** | Browser push notifications |
| Testing | **Playwright** (E2E) + **msw** (unit) | Real user journey testing |
| CI/CD | **GitHub Actions** + **Lighthouse CI** | Lint, type-check, E2E, performance budgets |
| Containerisation | **Docker** + nginx | Production build serving |
| Error Tracking | **Sentry** | Frontend error monitoring with user context |

---

## 3. TypeScript Concepts Used

This project uses TypeScript in several important patterns. Here is what you will encounter:

### 3.1 Strict Typing from OpenAPI

All API response types are auto-generated from the backend OpenAPI spec:

```bash
npm run gen-types  # generates types/api.ts from {API_URL}/openapi.json
```

This means TypeScript knows the exact shape of every API response. No `any`.

### 3.2 Discriminated Unions for Roles

```typescript
type UserRole = 'GLOBAL_ADMIN' | 'SCHOOL_ADMIN' | 'TEACHER' | 'STUDENT';

interface AuthUser {
  id: number;
  role: UserRole;
  institution_id: number | null;  // null for Global Admin
  name: string;
  email: string;
}
```

### 3.3 Generic API Hooks

Each resource has a typed hook file:

```typescript
// hooks/useQuizzes.ts
export function useQuizList(classroomId: number) {
  return useQuery<QuizListResponse[]>({
    queryKey: ['quizzes', classroomId],
    queryFn: () => api.get(`/quiz/?classroom_id=${classroomId}`).then(r => r.data),
  });
}

export function useCreateQuiz() {
  return useMutation<QuizResponse, Error, QuizCreate>({
    mutationFn: (data) => api.post('/quiz/', data).then(r => r.data),
  });
}
```

### 3.4 Zod Schema Validation

Forms are validated with Zod schemas that match backend validators:

```typescript
const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type LoginForm = z.infer<typeof loginSchema>; // TypeScript type auto-derived
```

### 3.5 Next.js App Router Types

```typescript
// app/(teacher)/quizzes/[id]/page.tsx
export default function QuizDetailPage({
  params,
}: {
  params: { id: string };  // Next.js passes route params as strings — always
}) {
  const quizId = parseInt(params.id, 10);
  // ...
}
```

### 3.6 SSE Streaming with TypeScript

```typescript
interface TutorToken {
  token: string;
  done: boolean;
}

async function streamTutorResponse(sessionId: string, message: string) {
  const response = await fetch(
    `/api/v1/ai/tutor/session/${sessionId}/stream?message=${encodeURIComponent(message)}`,
    { headers: { Authorization: `Bearer ${getToken()}` } }
  );
  const reader = response.body!.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const text = decoder.decode(value);
    const parsed: TutorToken = JSON.parse(text.replace('data: ', ''));
    // append parsed.token to message display
    if (parsed.done) break;
  }
}
```

---

## 4. Project Structure

```
app/                              # Next.js App Router root
├── (auth)/                       # Route group — auth pages (no layout)
│   ├── login/page.tsx
│   ├── register/page.tsx
│   ├── forgot-password/page.tsx
│   ├── verify-otp/page.tsx
│   └── reset-password/page.tsx
│
├── (global-admin)/               # Route group — GA layout + pages
│   ├── layout.tsx                # GA sidebar nav
│   ├── admin/
│   │   ├── dashboard/page.tsx
│   │   ├── institutions/
│   │   │   ├── page.tsx          # List with filters
│   │   │   └── [id]/page.tsx     # Detail + verify/suspend
│   │   └── analytics/page.tsx
│
├── (school-admin)/               # Route group — SA layout + pages
│   ├── layout.tsx
│   ├── school/
│   │   ├── dashboard/page.tsx
│   │   ├── teachers/page.tsx
│   │   ├── students/page.tsx
│   │   ├── classrooms/
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx
│   │   ├── subjects/page.tsx
│   │   ├── settings/page.tsx
│   │   └── analytics/page.tsx
│
├── (teacher)/                    # Route group — Teacher layout + pages
│   ├── layout.tsx
│   ├── teacher/
│   │   ├── dashboard/page.tsx
│   │   ├── classrooms/[id]/page.tsx
│   │   ├── quizzes/
│   │   │   ├── page.tsx
│   │   │   ├── create/page.tsx   # Manual quiz builder
│   │   │   ├── ai-generate/page.tsx
│   │   │   └── [id]/results/page.tsx
│   │   └── assignments/
│   │       ├── page.tsx
│   │       ├── create/page.tsx
│   │       └── [id]/submissions/page.tsx
│
├── (student)/                    # Route group — Student layout + pages
│   ├── layout.tsx
│   ├── student/
│   │   ├── dashboard/page.tsx
│   │   ├── quizzes/
│   │   │   ├── page.tsx
│   │   │   └── [id]/attempt/[attemptId]/
│   │   │       ├── page.tsx      # Quiz taking UI
│   │   │       └── result/page.tsx
│   │   ├── assignments/
│   │   │   ├── page.tsx
│   │   │   ├── [id]/submit/page.tsx
│   │   │   └── [id]/result/page.tsx
│   │   ├── ai-tutor/page.tsx     # SSE streaming chat
│   │   └── analytics/page.tsx
│
├── tools/                        # Shared tools (teacher + student)
│   └── summarizer/page.tsx
│
├── notifications/page.tsx
└── layout.tsx                    # Root layout (QueryClientProvider, AuthProvider)

components/
├── ui/                           # Base components (Button, Input, Modal, Table...)
├── layouts/                      # Sidebar, TopBar, NotificationBell, UserMenu
├── charts/                       # Recharts wrappers (LineChart, BarChart, RadarChart)
├── quiz/                         # QuizCard, QuestionEditor, AttemptTimer, AnswerReview
├── ai/                           # TutorChat, StreamingMessage, SummarizerForm
└── forms/                        # Reusable form sections

hooks/
├── useAuth.ts                    # Auth state, useRequireAuth
├── useInstitutions.ts
├── useTeachers.ts
├── useStudents.ts
├── useClassrooms.ts
├── useQuizzes.ts
├── useAssignments.ts
├── useAITutor.ts
├── useNotifications.ts
└── useFeatureFlags.ts

store/
└── authStore.ts                  # Zustand: user, accessToken, role, institutionId

lib/
├── api/
│   ├── axios.ts                  # Axios instance + interceptors
│   └── queryClient.ts            # TanStack Query config
└── utils/
    ├── formatters.ts
    └── validators.ts

types/
└── api.ts                        # Auto-generated from backend OpenAPI spec

middleware.ts                     # Next.js edge middleware — route protection by role
```

---

## 5. Role-Based Architecture

### Route Groups (Next.js App Router)

Next.js route groups (`(folder)`) share a layout without affecting the URL. Each role gets its own layout:

```
(global-admin)/layout.tsx  → GA sidebar + nav
(school-admin)/layout.tsx  → SA sidebar + nav
(teacher)/layout.tsx       → Teacher sidebar + nav
(student)/layout.tsx       → Student sidebar + nav
```

### Middleware Protection

`middleware.ts` runs at the edge on every request and enforces:

1. **Unauthenticated** → redirect to `/login`
2. **Authenticated, wrong role** → redirect to own dashboard
3. **Authenticated, correct role** → allow through

```typescript
// middleware.ts
export function middleware(request: NextRequest) {
  const token = request.cookies.get('access_token')?.value;
  const { role } = decodeJWT(token);  // lightweight — no DB call

  const path = request.nextUrl.pathname;
  if (path.startsWith('/admin') && role !== 'GLOBAL_ADMIN') {
    return NextResponse.redirect('/school/dashboard');
  }
  // ...
}
```

### Auth State (Zustand)

```typescript
// store/authStore.ts
interface AuthStore {
  user: AuthUser | null;
  accessToken: string | null;  // kept in MEMORY — never localStorage
  isAuthenticated: boolean;
  login: (token: string, user: AuthUser) => void;
  logout: () => void;
}
```

Access token lives **in memory only**. Refresh token is in an `httpOnly` cookie. On page reload, the Axios interceptor calls `/auth/refresh` automatically using the cookie.

---

## 6. Key Concepts for New Engineers

### 6.1 Data Fetching Pattern

**Never use `useEffect + fetch`.** Always use TanStack Query:

```typescript
// Reading data
const { data: quizzes, isLoading, error } = useQuizList(classroomId);

// Mutations
const createQuiz = useCreateQuiz();
createQuiz.mutate(formData, {
  onSuccess: () => queryClient.invalidateQueries(['quizzes']),
});
```

### 6.2 Form Pattern

All forms use `react-hook-form` + `zod`:

```typescript
const form = useForm<LoginForm>({
  resolver: zodResolver(loginSchema),
});

// In JSX:
<Input {...form.register('email')} error={form.formState.errors.email?.message} />
```

### 6.3 Real-Time AI Tutor (SSE)

The AI Tutor chat uses Server-Sent Events — not WebSocket, not polling. The backend streams tokens one by one. On the frontend, you read from a `ReadableStream` and append each token to the current message:

```
User sends message
      │
      ▼
POST /ai/tutor/session/{id}/stream
      │ (connection stays open)
      ▼
data: {"token": "The ", "done": false}
data: {"token": "answer ", "done": false}
data: {"token": "is 42.", "done": false}
data: {"token": "", "done": true}
      │
      ▼ (connection closes)
Full response assembled and saved to history
```

### 6.4 Feature Flags

AI features (Tutor, Quiz Gen, Summarizer, Assignment Eval) are enabled per institution by the Global Admin. Always check flags before rendering AI feature sections:

```typescript
const { data: flags } = useFeatureFlags();

return (
  <FeatureGate flag="ai_tutor" flags={flags}>
    <AITutorButton />
  </FeatureGate>
);
// Shows "Upgrade your plan" message if flag is off
```

### 6.5 KaTeX Math Rendering

Quiz questions and AI tutor responses may contain LaTeX math. Wrap any content that might have math with the `<MathContent>` component:

```typescript
// Renders: inline $x^2$ and block $$\sum_{i=0}^n i = \frac{n(n+1)}{2}$$
<MathContent text={question.question_text} />
```

---

## 7. GitHub Issues — Sprint Breakdown

All 55 frontend issues are filed in this repo. Each has a full description with acceptance criteria and implementation notes.

### Sprint 1 — Project Foundation (FE-001 to FE-007)

**Goal**: Working Next.js app with auth store, Axios interceptors, base UI components, and React Query configured.

| Issue | Task | Key Concepts |
|-------|------|-------------|
| FE-001 | Next.js 14 + TypeScript + Tailwind setup | App Router, `tsconfig.json` strict mode |
| FE-002 | Axios instance with JWT interceptors | Request/response interceptors, token refresh |
| FE-003 | Zustand auth store | Global state, in-memory token storage |
| FE-004 | Role-based layout shells | Next.js route groups `(folder)` |
| FE-005 | Shared UI component library | Radix UI primitives, Tailwind composability |
| FE-006 | TanStack Query setup + hook pattern | `useQuery`, `useMutation`, query keys |
| FE-007 | Env config + OpenAPI type generation | `openapi-typescript`, types drift CI check |

**Read first**: Next.js App Router docs, TanStack Query "Getting Started"

---

### Sprint 2 — Auth Pages (FE-008 to FE-011)

**Goal**: All auth flows working — register institution, login, forgot password, route protection.

| Issue | Task | Key Concepts |
|-------|------|-------------|
| FE-008 | Institution registration wizard (5 steps) | Multi-step form, `sessionStorage` persistence |
| FE-009 | Login page (unified all roles) | JWT decode, role-based redirect |
| FE-010 | Forgot password + OTP + reset | 6-digit OTP input, reset token flow |
| FE-011 | Next.js `middleware.ts` route protection | Edge middleware, JWT decode at edge |

**Read first**: `docs/07_MIDDLEWARE_AND_SECURITY.md` (auth flow), Next.js Middleware docs

---

### Sprint 3 — Global Admin Panel (FE-012 to FE-016)

**Goal**: GA can see all institutions, verify/suspend them, toggle feature flags, view platform analytics.

| Issue | Task |
|-------|------|
| FE-012 | GA dashboard with platform KPI metrics |
| FE-013 | Institution list with filters + search + pagination |
| FE-014 | Institution detail + verify/suspend actions |
| FE-015 | Feature flags management UI (per institution) |
| FE-016 | GA analytics charts page (Recharts) |

---

### Sprint 4 — School Admin Panel (FE-017 to FE-022)

**Goal**: SA can manage their institution — teachers, students, classrooms, subjects, settings.

| Issue | Task |
|-------|------|
| FE-017 | SA dashboard |
| FE-018 | Teacher management (invite, list, deactivate) |
| FE-019 | Student management + bulk CSV import + task polling |
| FE-020 | Classroom builder (create, assign teacher, add students) |
| FE-021 | Institution settings page (logo upload to S3) |
| FE-022 | Subject management (simple CRUD) |

---

### Sprint 5 — Teacher & Quiz Builder (FE-023 to FE-028)

**Goal**: Teachers can build quizzes manually or with AI, view results, manage classrooms.

| Issue | Task | Key Concepts |
|-------|------|-------------|
| FE-023 | Teacher dashboard | |
| FE-024 | Quiz builder wizard (multi-step, drag-and-drop questions) | `react-beautiful-dnd`, auto-save |
| FE-025 | Quiz list + management page | |
| FE-026 | Quiz results dashboard | Score histogram, per-student breakdown |
| FE-027 | AI Quiz Generator wizard | Task polling, question preview/edit |
| FE-028 | Teacher classroom detail page | |

---

### Sprint 6 — Student Quiz UI (FE-029 to FE-033)

**Goal**: Students can take quizzes with a full-featured, timer-based interface.

| Issue | Task | Key Concepts |
|-------|------|-------------|
| FE-029 | Student dashboard | |
| FE-030 | Quiz listing (upcoming/in-progress/completed tabs) | |
| FE-031 | **Quiz attempt interface** (timer, navigator, auto-save) | `beforeunload` guard, localStorage answer cache |
| FE-032 | Quiz result review (per-question breakdown) | KaTeX, AI grading pending state |
| FE-033 | Student performance analytics | Recharts radar/spider chart |

**FE-031 is the most critical student-facing feature** — it must work on poor networks and mobile.

---

### Sprint 7 — Assignment UI (FE-034 to FE-038)

| Issue | Task | Key Concepts |
|-------|------|-------------|
| FE-034 | Assignment list (teacher + student views) | |
| FE-035 | Assignment creation form (rich text editor) | Tiptap editor |
| FE-036 | Student assignment submission (drag-and-drop upload to S3) | Presigned URL upload |
| FE-037 | AI evaluation results view (student) | Auto-poll until evaluated |
| FE-038 | Submission management (teacher, with score override) | Drawer component |

---

### Sprint 8 — AI Features UI (FE-039 to FE-043)

| Issue | Task | Key Concepts |
|-------|------|-------------|
| FE-039 | **AI Tutor chat** with SSE streaming | `ReadableStream`, token-by-token append |
| FE-040 | AI Tutor session history sidebar | Virtualised list |
| FE-041 | Document summarizer UI | File upload, step progress indicator |
| FE-042 | KaTeX math rendering throughout app | `react-katex`, inline + block |
| FE-043 | Feature flag gate component | `FeatureGate` wrapper, "Upgrade" CTA |

---

### Sprint 9 — Notifications & Analytics (FE-044 to FE-047)

| Issue | Task |
|-------|------|
| FE-044 | Notification centre (bell dropdown + full page) |
| FE-045 | Firebase Web Push integration |
| FE-046 | Teacher student analytics page |
| FE-047 | School Admin analytics page |

---

### Sprint 10 — Polish & Production (FE-048 to FE-055)

| Issue | Task |
|-------|------|
| FE-048 | PWA configuration (offline support, install banner) |
| FE-049 | Accessibility (a11y) audit — WCAG 2.1 AA |
| FE-050 | Playwright E2E test suite (5 critical journeys) |
| FE-051 | Lighthouse CI performance budget (LCP < 2.5s) |
| FE-052 | Dark mode (Tailwind `dark:`, `next-themes`) |
| FE-053 | Docker production build + nginx |
| FE-054 | Sentry error boundary integration |
| FE-055 | Responsive design audit (375px mobile through 1280px desktop) |

---

## 8. Page & Route Map

```
/                          → Landing / redirect to login
/login                     → Unified login (all roles)
/register                  → Institution onboarding wizard
/forgot-password           → Request OTP
/verify-otp                → Enter OTP code
/reset-password            → Set new password

/admin/dashboard           → GA: Platform KPI overview
/admin/institutions        → GA: Institution list + filters
/admin/institutions/[id]   → GA: Institution detail + actions
/admin/analytics           → GA: Platform analytics charts

/school/dashboard          → SA: Institution overview
/school/teachers           → SA: Teacher management
/school/students           → SA: Student management + bulk import
/school/classrooms         → SA: Classroom list
/school/classrooms/[id]    → SA: Classroom detail + member management
/school/subjects           → SA: Subject CRUD
/school/settings           → SA: Institution profile + logo
/school/analytics          → SA: Institution analytics

/teacher/dashboard         → Teacher: Overview + upcoming quizzes
/teacher/classrooms/[id]   → Teacher: Classroom + student list
/teacher/quizzes           → Teacher: Quiz management
/teacher/quizzes/create    → Teacher: Manual quiz builder
/teacher/quizzes/ai-generate → Teacher: AI quiz wizard
/teacher/quizzes/[id]/results → Teacher: Quiz results dashboard
/teacher/assignments       → Teacher: Assignment list
/teacher/assignments/create → Teacher: Create assignment
/teacher/assignments/[id]/submissions → Teacher: Submission review
/teacher/analytics         → Teacher: Student performance analytics

/student/dashboard         → Student: Home
/student/quizzes           → Student: Quiz list (tabs)
/student/quizzes/[id]/attempt/[attemptId] → Student: Quiz taking
/student/quizzes/[id]/attempt/[attemptId]/result → Student: Results
/student/assignments       → Student: Assignment list
/student/assignments/[id]/submit → Student: Upload submission
/student/assignments/[id]/result → Student: AI evaluation result
/student/ai-tutor          → Student: AI Tutor SSE chat
/student/analytics         → Student: Personal performance

/tools/summarizer          → Teacher + Student: Document summarizer
/notifications             → All roles: Full notification list
```

---

## 9. Development Setup

### Prerequisites
- Node.js 20+ (LTS)
- npm 10+

### Quick Start

```bash
# 1. Clone and enter
git clone https://github.com/shashankbindal/QuizerAi_frontend.git
cd QuizerAi_frontend

# 2. Install dependencies
npm install

# 3. Copy environment file
cp .env.local.example .env.local
# Edit .env.local — set NEXT_PUBLIC_API_URL to backend URL

# 4. Generate API types from backend spec (backend must be running)
npm run gen-types

# 5. Start dev server
npm run dev
# App running at: http://localhost:3000
```

### Scripts

```bash
npm run dev          # Start dev server (with Fast Refresh)
npm run build        # Production build
npm run start        # Start production server
npm run lint         # ESLint check
npm run type-check   # TypeScript check (tsc --noEmit)
npm run gen-types    # Regenerate API types from OpenAPI spec
npm run test:e2e     # Run Playwright E2E tests
npm run test:e2e:ui  # Playwright UI mode (visual debugging)
```

### Environment Variables

```env
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1

# Firebase (for push notifications)
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=quizerai
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
NEXT_PUBLIC_FIREBASE_VAPID_KEY=...

# Sentry (optional in dev)
NEXT_PUBLIC_SENTRY_DSN=https://...@sentry.io/...
SENTRY_AUTH_TOKEN=...
```

---

## 10. Engineering Rules

1. **Never `useEffect + fetch`** — always use TanStack Query (`useQuery` / `useMutation`)
2. **Access token in memory only** — never `localStorage`. Refresh token in `httpOnly` cookie.
3. **Every page has a loading skeleton** — no blank screens while data fetches
4. **Role check in middleware + layout** — defence in depth; don't rely on one guard only
5. **All strings from API are untrusted** — sanitise before `dangerouslySetInnerHTML`
6. **Quiz attempt page must work offline** — cache answers in `localStorage`, sync on reconnect
7. **Check feature flags before rendering AI features** — use `<FeatureGate>` wrapper
8. **TypeScript strict mode — no `any`** — if you need to escape types, use `unknown` + type guard

---

## Documentation

| File | What It Covers |
|------|---------------|
| [ARCHITECTURE_MAP.md](./docs/ARCHITECTURE_MAP.md) | Full system map — read this first as a new engineer |
| [04_API_ROUTES.md](./docs/04_API_ROUTES.md) | Every backend API endpoint — what to call and what you get back |
| [05_AI_MODEL_ARCHITECTURE.md](./docs/05_AI_MODEL_ARCHITECTURE.md) | AI pipelines — what the backend does so you can build the right UI |
| [00_PROJECT_OVERVIEW.md](./docs/00_PROJECT_OVERVIEW.md) | Platform overview, multi-tenancy concept, all roles explained |

---

*QuizerAI Frontend — Next.js 14 App Router, TypeScript strict, built for 10,000 concurrent students.*
