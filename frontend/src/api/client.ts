import axios from 'axios';
import toast from 'react-hot-toast';

// In dev: use Vite's proxy (/api → backend) to eliminate CORS issues entirely.
// In production: VITE_API_BASE_URL must be set to the Railway/Render URL.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

/** WebSocket origin (FastAPI on :8000 in local dev). Override with VITE_WS_URL if needed. */
export const getWsBaseUrl = (): string => {
  const explicit = import.meta.env.VITE_WS_URL as string | undefined;
  if (explicit) return explicit.replace(/\/$/, '');
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.hostname}:8000`;
};

export const getMediaURL = (path: string) => {
  if (path.startsWith('http')) return path;
  const base = API_BASE_URL.replace('/api', '');
  return `${base}${path}`;
};

import type {
  User, Article, Comment, Note, Flashcard, UserStats,
  AuthRequest, AuthResponse, OnboardingData, SearchArticlesArgs,
  UpdateProfileRequest, UpdateSettingsRequest, UserProfile, UserSettings,
  DiscoveryTrend, SyllabusTarget, PracticeQuestion, MarketIndex, LibraryItem, SportsEvent, TodaySpecial,
  Category, Source, MatrixData
} from '../types';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000, // 15s timeout — prevents hanging on dead requests
});

export const api = {
  auth: {
    // OAuth2PasswordRequestForm requires application/x-www-form-urlencoded.
    login: (data: AuthRequest) => {
      const form = new URLSearchParams();
      form.append('username', data.email);
      form.append('password', data.password ?? '');
      return apiClient
        .post<AuthResponse>('/auth/login', form, {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        })
        .then(r => r.data);
    },
    register: (data: AuthRequest & { full_name?: string }) =>
      apiClient.post<AuthResponse>('/auth/register', data).then(r => r.data),
    getMe: () => apiClient.get<User>('/auth/me').then(r => r.data),
    onboarding: (data: OnboardingData) =>
      apiClient.post<{ user: User }>('/onboarding/calibrate', data).then(r => r.data),
    socialLogin: (platform: string) =>
      apiClient.post<AuthResponse>(`/auth/social-login?platform=${platform}`).then(r => r.data),
    getCaptcha: () =>
      // Backend wraps response as {success, data: {question, token}}
      // We unwrap to {question, token} for simpler consumption
      apiClient.get<{ success: boolean; data: { question: string; token: string } }>('/auth/captcha')
        .then(r => ({ question: r.data.data.question, token: r.data.data.token })),
  },

  intelligence: {
    discovery: () =>
      apiClient.get<{ trends: DiscoveryTrend[] }>('/discovery/trends').then(r => r.data),
    getCategories: () =>
      apiClient.get<Category[]>('/discovery/categories').then(r => r.data),
    getSources: () =>
      apiClient.get<Source[]>('/discovery/sources').then(r => r.data),
    getMatrix: () =>
      apiClient.get<MatrixData>('/discovery/matrix').then(r => r.data),
    chat: (message: string, contextArticleId?: number) =>
      apiClient.post<{ reply: string }>('/counselor/chat', { message, context_article_id: contextArticleId }).then(r => r.data),
  },

  news: {
    getFeed: (params?: SearchArticlesArgs) =>
      apiClient.get<{ articles: Article[] }>('/news/feed', { params }).then(r => r.data),
    getLiveFeed: (params: { country?: string; category?: string; limit?: number; lang?: string }) =>
      apiClient.get<{ articles: Article[], fetched_at: string }>('/news/live', { params }).then(r => r.data),
    // Alias for TrendingLocal/Global — same endpoint
    getLive: (params: { country?: string; category?: string; limit?: number; lang?: string }) =>
      apiClient.get<{ articles: Article[], fetched_at: string }>('/news/live', { params }).then(r => r.data),
    getBreaking: (params: { country?: string; limit?: number }) =>
      apiClient.get<{ articles: Article[], headlines: string[], fetched_at: string }>('/news/breaking', { params }).then(r => r.data),
    getTodaySpecial: () =>
      apiClient.get<TodaySpecial>('/news/today-special').then(r => r.data),
    search: (q: string) =>
      apiClient.get<{ articles: Article[] }>('/news/search', { params: { q } }).then(r => r.data),
    getArticle: (id: number) =>
      apiClient.get<Article>(`/news/article/${id}`).then(r => r.data),
  },

  workspace: {
    bookmarks: {
      // Backend returns List[{id, article_id, user_id, collection_id}] — normalize to {articles:[]}
      list: () =>
        apiClient.get<{id:number;article_id:number}[]>('/workspace/bookmarks/').then(r => ({
          articles: r.data.map(b => ({ id: b.article_id } as Article))
        })),
      toggle: (articleId: number) =>
        apiClient.post('/workspace/bookmarks/', { article_id: articleId })
          .then(r => r.data)
          .catch(err => {
            // 400 means already bookmarked — treat as success (toggle = unbookmark)
            if (err.response?.status === 400) return { toggled: true };
            throw err;
          }),
    },
    notes: {
      list: (articleId?: number) =>
        apiClient.get<Note[]>('/workspace/notes/', { params: { article_id: articleId } }).then(r => r.data),
      create: (data: { article_id?: number; title?: string; content: string }) =>
        apiClient.post<Note>('/workspace/notes/', data).then(r => r.data),
      update: (id: number, data: { title?: string; content?: string }) =>
        apiClient.patch<Note>(`/workspace/notes/${id}`, data).then(r => r.data),
      getCloudNotes: () =>
        apiClient.get<Note[]>('/workspace/notes').then(r => r.data),
    },
    flashcards: {
      listDue: () =>
        apiClient.get<Flashcard[]>('/workspace/flashcards/due').then(r => r.data),
      generate: (articleId: number) =>
        apiClient.post<{ count: number }>('/ai/flashcard/generate', { article_id: articleId }).then(r => r.data),
      review: (id: number, perf: number) =>
        apiClient.post(`/workspace/flashcards/review/${id}?performance=${perf}`).then(r => r.data),
    },
  },

  social: {
    getComments: (articleId: number) =>
      apiClient.get<Comment[]>(`/social/comments/${articleId}`).then(r => r.data),
    postComment: (articleId: number, content: string) =>
      apiClient.post('/social/comments', { article_id: articleId, content }).then(r => r.data),
    getGroups: () =>
      apiClient.get('/social/groups').then(r => r.data),
  },

  ai: {
    summarize: (articleId: number, level: string = 'balanced') =>
      apiClient.post('/ai/summarize/', { article_id: articleId, detail_level: level }).then(r => r.data),
    translate: (text: string, lang: string) =>
      apiClient.post('/ai/translate', { text, target_language: lang }).then(r => r.data),
    ocr: (formData: FormData) =>
      apiClient.post('/ocr/ingest', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }).then(r => r.data),
    chat: (message: string) =>
      apiClient.post<{ reply: string }>('/counselor/chat', { message }).then(r => r.data),
  },

  user: {
    getProfile: () =>
      apiClient.get<UserProfile>('/user/profile').then(r => r.data),
    updateProfile: (data: UpdateProfileRequest) =>
      apiClient.put<UserProfile>('/user/profile', data).then(r => r.data),
    getSettings: () =>
      apiClient.get<UserSettings>('/user/settings').then(r => r.data),
    updateSettings: (data: UpdateSettingsRequest) =>
      apiClient.put<UserSettings>('/user/settings', data).then(r => r.data),
  },

  exam: {
    getSyllabus: () =>
      apiClient.get<SyllabusTarget[]>('/exam/upsc/syllabus').then(r => r.data),
    getPractice: (subject: string) =>
      apiClient.get<PracticeQuestion[]>(`/exam/upsc/practice/${subject}`).then(r => r.data),
  },

  analytics: {
    getSummary: () =>
      apiClient.get<UserStats>('/analytics/user/reading-stats').then(r => r.data),
    getUserStats: () =>
      apiClient.get<UserStats>('/analytics/user/reading-stats').then(r => r.data),
    logAction: (action: string) =>
      apiClient.post('/analytics/user/log', null, { params: { action } }).then(r => r.data),
  },

  market: {
    getIndices: () =>
      apiClient.get<MarketIndex[]>('/market/indices').then(r => r.data),
    getNews: (country?: string) =>
      apiClient.get<Article[]>('/market/news', { params: { country } }).then(r => r.data),
    getStatus: () =>
      apiClient.get<Record<string, string>>('/market/status').then(r => r.data),
    getStock: (ticker: string) =>
      apiClient.get<{ ticker: string; name: string; price: number; change: number; change_pct: number; volume: number }>(`/market/stock/${ticker}`).then(r => r.data),
    getCrypto: () =>
      apiClient.get<{ symbol: string; name: string; price: number; change_24h: number; market_cap: number }[]>('/market/crypto').then(r => r.data),
    getFearGreed: () =>
      apiClient.get<{ score: number; label: string; color: string; description: string }>('/market/fear-greed').then(r => r.data),
  },

  library: {
    getCatalog: (category?: string) =>
      apiClient.get<LibraryItem[]>('/library/catalog', { params: { category } }).then(r => r.data),
    search: (q: string) =>
      apiClient.get<LibraryItem[]>(`/library/search?q=${encodeURIComponent(q)}`).then(r => r.data),
  },

  sports: {
    getFeed: (country?: string) =>
      apiClient.get<{ articles: Article[] }>('/sports/feed', { params: { country } }).then(r => r.data),
    getEvents: () =>
      apiClient.get<{ events: SportsEvent[] }>('/sports/events').then(r => r.data),
  },

  media: {
    generateBriefing: (text: string) =>
      apiClient.post<{ audio_url: string }>('/media/briefing', { text }).then(r => r.data),
  },

  teacher: {
    getLessons: () =>
      apiClient.get<{ lessons: unknown[]; total: number }>('/teacher/lessons').then(r => r.data),
    getQuizzes: () =>
      apiClient.get<{ quizzes: unknown[]; total: number }>('/teacher/quizzes').then(r => r.data),
    getResources: () =>
      apiClient.get<{ resources: unknown[]; total: number }>('/teacher/resources').then(r => r.data),
    getStats: () =>
      apiClient.get<{ lesson_templates: number; quiz_bank_size: number; free_resources: number; live_articles: number }>('/teacher/stats').then(r => r.data),
  },

  payments: {
    subscribe: (tier: string, plan: string) =>
      apiClient.post('/payments/subscribe', { tier, plan }).then(r => r.data),
    getMetrics: () =>
      apiClient.get('/payments/metrics').then(r => r.data),
  },

  // ── Admin namespace ───────────────────────────────────────────────────────
  admin: {
    getStats: () =>
      apiClient.get<AdminStats>('/admin/stats').then(r => r.data),
    listUsers: (params?: { skip?: number; limit?: number; search?: string }) =>
      apiClient.get<AdminUserOut[]>('/admin/users', { params }).then(r => r.data),
    getUser: (id: number) =>
      apiClient.get<AdminUserOut>(`/admin/users/${id}`).then(r => r.data),
    updateUser: (id: number, data: AdminUserUpdate) =>
      apiClient.patch<AdminUserOut>(`/admin/users/${id}`, data).then(r => r.data),
    deleteUser: (id: number) =>
      apiClient.delete(`/admin/users/${id}`).then(r => r.data),
    makeAdmin: (id: number) =>
      apiClient.post<AdminUserOut>(`/admin/users/${id}/make-admin`).then(r => r.data),
    revokeAdmin: (id: number) =>
      apiClient.post<AdminUserOut>(`/admin/users/${id}/revoke-admin`).then(r => r.data),
  },
};

// ── Admin types (inlined to avoid circular imports) ───────────────────────────
export interface AdminStats {
  total_users: number;
  active_users: number;
  admin_users: number;
  premium_users: number;
  new_today: number;
}

export interface AdminUserOut {
  id: number;
  email: string;
  full_name?: string;
  is_active: boolean;
  is_admin: boolean;
  is_super_admin: boolean;
  is_premium: boolean;
  role_clearance?: string;
  created_at: string;
}

export interface AdminUserUpdate {
  is_active?: boolean;
  is_admin?: boolean;
  is_super_admin?: boolean;
  is_premium?: boolean;
}

// ── Request interceptor — attach Bearer token ─────────────────────────────────
apiClient.interceptors.request.use((config) => {
  const rawToken = localStorage.getItem('token');
  // Guard against string "null" / "undefined" stored by buggy code
  if (rawToken && rawToken !== 'null' && rawToken !== 'undefined' && config.headers) {
    config.headers.Authorization = `Bearer ${rawToken}`;
  }
  return config;
});

// ── Response interceptor ──────────────────────────────────────────────────────
// 401 → clear session and redirect to login
// 502/503/504 → retry once (handles cold-start on Render/Railway/Fly.io)
const _retried = new WeakSet();

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status: number | undefined = error.response?.status;

    // Session expired — clear local state and bounce to login
    if (status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login?session=expired';
      }
      return Promise.reject(error);
    }

    // 403 — access denied, show toast
    if (status === 403) {
      toast.error('Access denied. You do not have permission for this action.');
      return Promise.reject(error);
    }

    // Retry once on gateway errors (cold-start / transient infra blip)
    if (
      error.config &&
      !_retried.has(error.config) &&
      (status === 502 || status === 503 || status === 504)
    ) {
      _retried.add(error.config);
      await new Promise((r) => setTimeout(r, 800));
      return apiClient(error.config);
    }

    return Promise.reject(error);
  }
);

export default apiClient;
