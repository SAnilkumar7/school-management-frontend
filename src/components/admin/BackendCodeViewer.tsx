import React, { useState } from 'react';
import {
  Copy,
  Check,
  Download,
  FolderTree,
  Server,
  RotateCw,
  AlertCircle,
} from 'lucide-react';
import { apiDownloadBlob } from '../../services/api';

interface CodeSnippet {
  title: string;
  path: string;
  category: 'API' | 'MODELS' | 'MIGRATIONS' | 'SECURITY' | 'FRONTEND' | 'DOCKER';
  language: string;
  code: string;
}

const SNIPPETS: CodeSnippet[] = [
  {
    title: 'Separated Frontend + Backend Architecture',
    path: 'README.md (Project Tree)',
    category: 'FRONTEND',
    language: 'text',
    code: `academiapro-fullstack/
├── frontend/                  # Standalone React + Vite + TypeScript + Tailwind SPA
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/         # Admin Console, Rosters, Faculty, Results, Analytics
│   │   │   ├── auth/          # Student & Teacher OTP Registration + Login Modals
│   │   │   ├── common/        # Header, Footer, SchoolLogo
│   │   │   ├── public/        # LandingPage, ActivitiesPage
│   │   │   ├── student/       # StudentPortal, Results, Attendance, Courses, Mentor
│   │   │   └── teacher/       # TeacherPortal (9 faculty modules)
│   │   ├── context/           # AuthContext.tsx, DataContext.tsx
│   │   ├── services/api.ts    # Typed REST API client (in-memory Bearer + HttpOnly cookie)
│   │   └── types/index.ts     # TypeScript domain contracts
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts         # Proxies /api & /health to FastAPI backend
├── backend/                   # Standalone Python FastAPI + SQLAlchemy Async API
│   ├── routes/                # auth, public, admin, students, results, analytics, content, lms
│   ├── core/                  # config, database, deps (RBAC), security (Argon2id + JWT)
│   ├── models/                # user, academic, result, content, lms, audit
│   ├── schemas/               # Pydantic v2 validation contracts
│   ├── services/              # roll, excel, analytics, pdf, email, export, seed, serializers
│   ├── tests/
│   ├── main.py
│   ├── Dockerfile
│   └── requirements.txt
├── server.ts                  # Unified gateway serving Vite/dist + FastAPI reverse proxy
├── docker-compose.yml
├── .env.example
└── package.json`,
  },
  {
    title: 'FastAPI Main Application & Middleware',
    path: 'backend/main.py',
    category: 'API',
    language: 'python',
    code: `from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from core.config import settings
from core.database import init_db, close_db, is_sqlite
from routes.router import api_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield
    await close_db()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    docs_url="/api/docs" if settings.ENVIRONMENT != "production" else None,
    redoc_url=None,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api/v1")

@app.get("/health", tags=["System"])
async def health_check():
    return {
        "status": "healthy",
        "environment": settings.ENVIRONMENT,
        "database": "connected (sqlite async)" if is_sqlite else "connected (postgresql pool)",
        "version": settings.VERSION,
    }`,
  },
  {
    title: 'Frontend API Client (In-Memory Bearer + Cookies)',
    path: 'frontend/src/services/api.ts',
    category: 'FRONTEND',
    language: 'typescript',
    code: `let inMemoryAccessToken: string | null = null;

export function setApiAccessToken(token: string | null) {
  inMemoryAccessToken = token;
}

export async function apiRequest<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  if (inMemoryAccessToken && !headers.has('Authorization')) {
    headers.set('Authorization', \`Bearer \${inMemoryAccessToken}\`);
  }

  const res = await fetch(\`/api/v1\${path}\`, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (!res.ok) {
    throw new Error(\`Request failed with status \${res.status}\`);
  }
  return res.status === 204 ? ({} as T) : res.json();
}`,
  },
  {
    title: 'Argon2id & JWT Authentication Engine',
    path: 'backend/core/security.py',
    category: 'SECURITY',
    language: 'python',
    code: `from datetime import datetime, timedelta, timezone
import hashlib
from argon2 import PasswordHasher
from jose import jwt
from core.config import settings

hasher = PasswordHasher(time_cost=3, memory_cost=65536, parallelism=4, hash_len=32, salt_len=16)

def hash_password(password: str) -> str:
    return hasher.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return hasher.verify(hashed_password, plain_password)
    except Exception:
        return False

def hash_otp(otp_code: str) -> str:
    return hashlib.sha256(otp_code.encode("utf-8")).hexdigest()

def create_access_token(subject: str, role: str) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(subject),
        "role": role,
        "exp": now + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES),
        "iat": now,
        "nbf": now,
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)`,
  },
  {
    title: 'Docker & Compose Multi-Container Orchestration',
    path: 'docker-compose.yml',
    category: 'DOCKER',
    language: 'yaml',
    code: `services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: academiapro_user
      POSTGRES_PASSWORD: \${POSTGRES_PASSWORD}
      POSTGRES_DB: academiapro_db
    ports:
      - "5432:5432"

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "8000:8000"
    environment:
      DATABASE_URL: postgresql+asyncpg://academiapro_user:\${POSTGRES_PASSWORD}@db:5432/academiapro_db
      SECRET_KEY: \${SECRET_KEY}
      ENVIRONMENT: production

  frontend:
    image: node:22-alpine
    working_dir: /app/frontend
    volumes:
      - ./frontend:/app/frontend
    ports:
      - "5173:5173"
    environment:
      VITE_BACKEND_URL: http://backend:8000
    command: sh -c "npm install && npm run dev -- --host 0.0.0.0 --port 5173"`,
  },
];

export const BackendCodeViewer: React.FC = () => {
  const [selectedSnippet, setSelectedSnippet] = useState<CodeSnippet>(SNIPPETS[0]);
  const [copied, setCopied] = useState(false);
  const [downloadingZip, setDownloadingZip] = useState(false);
  const [zipError, setZipError] = useState<string | null>(null);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(selectedSnippet.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadProjectZip = async () => {
    setZipError(null);
    setDownloadingZip(true);
    try {
      const blob = await apiDownloadBlob('/public/export-project.zip');
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'academiapro-fullstack.zip';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err: any) {
      setZipError(err?.message || 'Unable to export project archive.');
    } finally {
      setDownloadingZip(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Server className="w-5 h-5 text-slate-800" />
            <h2 className="text-base font-black text-slate-900">
              Full-Stack Architecture (`frontend/` + `backend/`)
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
            <FolderTree className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>
              Strictly separated React/Vite frontend and Python FastAPI backend ready for local or Docker deployment.
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleDownloadProjectZip}
            disabled={downloadingZip}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-xs disabled:opacity-60"
          >
            {downloadingZip ? (
              <RotateCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span>{downloadingZip ? 'Packaging ZIP...' : 'Download Full-Stack ZIP'}</span>
          </button>

          <button
            onClick={copyToClipboard}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-xs"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-amber-400" />}
            <span>{copied ? 'Copied' : 'Copy Code'}</span>
          </button>
        </div>
      </div>

      {zipError && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{zipError}</span>
        </div>
      )}

      {/* Code Browser Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 block">
            Architecture Files
          </span>

          <div className="space-y-1">
            {SNIPPETS.map((snip) => {
              const isSelected = selectedSnippet.path === snip.path;
              return (
                <button
                  key={snip.path}
                  onClick={() => setSelectedSnippet(snip)}
                  className={`w-full text-left p-3 rounded-xl transition flex flex-col cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold gap-2">
                    <span className="line-clamp-1">{snip.title}</span>
                    <span
                      className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold shrink-0 ${
                        isSelected ? 'bg-amber-400 text-slate-950' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {snip.category}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono mt-1 text-slate-400">
                    {snip.path}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-8 bg-slate-950 rounded-2xl border border-slate-800 shadow-xl overflow-hidden">
          <div className="bg-slate-900 px-5 py-3 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-500/80" />
              <span className="w-3 h-3 rounded-full bg-amber-500/80" />
              <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
              <span className="text-xs font-mono text-slate-400 ml-2 font-medium">
                {selectedSnippet.path}
              </span>
            </div>
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
              {selectedSnippet.language}
            </span>
          </div>

          <pre className="p-6 text-xs font-mono leading-relaxed text-slate-200 overflow-x-auto max-h-[600px] scrollbar-thin">
            <code>{selectedSnippet.code}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};
