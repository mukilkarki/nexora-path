# NEXORA PATH

**Discover Your Skills. Bridge Your Gaps. Build Your Future.**

NEXORA PATH is a full-stack AI-powered Personalized Learning Path Generator built for college engineering students. It combines persistent PostgreSQL storage, structured career knowledge graphs, transparent deterministic skill-gap calculations, prerequisite-aware roadmap generation, PostgreSQL `pgvector` RAG resource retrieval, and practical project progress tracking.

---

## Core Architecture

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons, SPA History Router with protected route guards.
- **Backend**: Express + TypeScript REST API (`server.ts`, `src/server/routes/api.ts`) with Zod schema validation and sliding-window AI rate limiting.
- **Database**: Cloud SQL PostgreSQL + `pgvector` managed with Drizzle ORM (`src/db/schema.ts`, 14 normalized tables with UUID PKs, foreign keys, and indexes).
- **Authentication**: Firebase Google Sign-In (`signInWithPopup`) with server-side `firebase-admin` ID token verification (`src/middleware/auth.ts`).
- **AI & RAG**: Server-side `@google/genai` (`gemini-4-hydrogen` structured JSON validated with Zod + `gemini-embedding-2` 768-d vectors in `pgvector`) with honest rule-based and keyword fallbacks whenever AI or embedding providers are unavailable.

---

## Career Tracks Included (Extensible Schema)

1. **Full-stack Developer** (12 structured skills, 4 projects)
2. **AI/ML Engineer** (11 structured skills, 4 projects)
3. **Embedded Systems Engineer** (11 structured skills, 4 projects)

Additional career tracks, skills, prerequisites, resources, and projects can be inserted directly into the PostgreSQL catalogue tables without rewriting application code.

---

## Environment Variables

Copy `.env.example` and configure the following server-side variables (in AI Studio, Cloud SQL variables and `GEMINI_API_KEY` are injected automatically):

| Variable | Purpose |
| :--- | :--- |
| `GEMINI_API_KEY` | Server-side Gemini API key for AI narratives & embeddings |
| `APP_URL` | Hosted application URL |
| `SQL_HOST` | Cloud SQL PostgreSQL host / Unix socket path |
| `SQL_DB_NAME` | PostgreSQL database name |
| `SQL_USER` | Runtime application database user |
| `SQL_PASSWORD` | Runtime application database password |
| `SQL_ADMIN_USER` | Admin user for Drizzle Kit schema migrations |
| `SQL_ADMIN_PASSWORD` | Admin password for Drizzle Kit schema migrations |

---

## Development, Testing & Build Commands

```bash
# Install dependencies
npm install

# Run full-stack development server (port 3000)
npm run dev

# Type-check entire codebase
npm run lint

# Run automated Vitest test suite
npm test

# Build production frontend bundle
npm run build

# Start production server
npm start
```

---

## Database & Seeding

1. Ensure the `vector` extension is enabled in PostgreSQL (`CREATE EXTENSION IF NOT EXISTS vector;`).
2. Push the Drizzle schema (`src/db/schema.ts`) using `src/db/drizzle.config.ts`.
3. On the first API request, `ensureSeeded()` (`src/db/seed.ts`) idempotently populates all 3 careers, 34 skills, prerequisite DAG edges, 34 curated verified learning resources with text chunks, and 12 practical projects.
4. From **Learning Resources & RAG** or **Account Settings**, click **Index pgvector Embeddings** (`POST /api/rag/ingest`) to compute and store 768-dimensional embeddings in `resource_chunks`.

---

## Security Safeguards

- Server-side Firebase ID token verification on every protected route (`/api/profile`, `/api/assessment`, `/api/skill-gap`, `/api/roadmap*`, `/api/projects/*/progress`, `/api/progress`, `/api/dashboard`, `/api/ai/*`, `/api/rag/*`).
- All private records are strictly scoped to the authenticated student's `profileId`.
- All SQL operations use Drizzle ORM parameterized queries.
- `GEMINI_API_KEY` and database credentials are strictly server-side and never bundled into client code.
- Sliding-window rate limiting protects AI and RAG ingestion endpoints.

---

## Known Limitations

- Skill assessments reflect student self-assessments rather than proctored technical certifications.
- Authentication uses Google Sign-In via Firebase OAuth; email/password sign-in is intentionally omitted unless configured separately in Firebase Console.
- If `GEMINI_API_KEY` is unset or rate-limited, AI explanations and roadmap narratives fall back cleanly to deterministic rule-based output, and RAG search falls back to lexical keyword matching.
