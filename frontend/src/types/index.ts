export interface User {
  id: number;
  email: string;
  full_name?: string;
  role_clearance: 'STUDENT' | 'ASPIRANT' | 'EXPERT' | 'SCHOLAR' | 'ADMIN' | 'INITIALIZING_NODE';
  is_admin: boolean;
  isAdmin?: boolean; // Added for frontend routing compatibility
  is_super_admin?: boolean;
  is_premium: boolean;
  avatar_url?: string;
  country_code?: string;
  preferred_language?: string;
  language?: string; // Aliased for easier frontend usage
  created_at: string;
}

export interface Article {
  id: number;
  title: string;
  summary: string;
  content_text?: string;
  ai_summary?: string;
  summary_school?: string;
  summary_expert?: string;
  smart_summary?: string;
  imageUrl?: string;
  image_url?: string; // RSS Alias
  category: string;
  categories?: { name: string }[]; // RSS Alias
  subcategory?: string;
  source: string;
  source_url?: string; // RSS Alias
  sourceUrl?: string;
  language?: string;
  url?: string;
  author?: string;
  readTime: number;
  read_time?: number; // RSS Alias
  publishedAt: string;
  published_at?: string; // RSS Alias
  upscRelevance: number;
  relevance_score?: number; // RSS Alias
  tags: string[];
  credibilityScore: number;
  credibility?: number; // RSS Alias
  biasScore: number;
  bias_score?: number; // RSS Alias
  isBreaking?: boolean;
  isTrending?: boolean;
  explanation_mode?: string | null;
  gs_paper?: string;
}

export interface Comment {
  id: number;
  user_name: string;
  created_at: string;
  content: string;
  upvotes: number;
}

export interface Note {
  id: number;
  article_id?: number;
  title: string;
  content: string;
  last_edited_at: string;
  tags?: string[];
}

export interface Flashcard {
  id: number;
  front: string;
  back: string;
  due_date: string;
  stability: number;
  difficulty: number;
  easeFactor: number;
  interval: number;
  repetitions: number;
  topic: string;
}

export interface Source {
  name: string;
  region: string;
  bias: string;
  credibility: number;
  reliability?: number;
  type: string;
}

export interface Category {
  id: string;
  name: string;
  count: number;
  description?: string;
  desc?: string;
}

export interface UserStats {
  streak: number;
  examReadinessScore: number;
  articlesReadToday: number;
  totalReadingTime: number;
  readingSpeed: number;
  topicMastery: Record<string, number>;
  interviewQuestions?: number;
  avgInterviewTime?: string;
  personalityScore?: number;
}

export interface UserSettings {
  id: number;
  user_id: number;
  theme_preset: string;
  focus_mode: boolean;
  ai_summary_level: string;
  push_notifications: boolean;
  daily_digest_email: boolean;
}

export interface UserProfile {
  id: number;
  user_id: number;
  bio?: string;
  avatar_url?: string;
  target_exam_year?: number;
  visibility?: string;
  full_name?: string;
  current_streak?: number;
  highest_streak?: number;
  role_clearance?: string;
  user?: User;
}

// ── API REQUEST/RESPONSE TYPES ──

export interface AuthRequest {
  email: string;
  password?: string;
  full_name?: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface OnboardingData {
  role: string;
  goal: string;
  interests: string[];
  language: string;
  exam: string;
  country: string;
  state: string;
  theme: string;
}

export interface SearchArticlesArgs {
  q?: string;
  category?: string;
  source?: string;
  limit?: number;
  offset?: number;
}

export interface UpdateProfileRequest {
  full_name?: string;
  avatar_url?: string;
  bio?: string;
  target_exam_year?: number;
  visibility?: string;
}

export interface UpdateSettingsRequest {
  notifications?: boolean;
  theme?: string;
  language?: string;
  theme_preset?: string;
  focus_mode?: boolean;
  ai_summary_level?: string;
  push_notifications?: boolean;
  daily_digest_email?: boolean;
  country_code?: string;
  preferred_language?: string;
}

export interface StepProps {
  onNext: (data: Partial<OnboardingData>) => void;
  onBack: () => void;
  data: OnboardingData;
}

export interface GraphNode {
  id: string;
  group: string;
  val: number;
}

export interface MatrixData {
  nodes: GraphNode[];
  links: Array<{ source: string; target: string; label: string }>;
}

export interface SyllabusTarget {
  id: number;
  exam_name: string;
  paper_code: string;
  topic_header: string;
  description: string;
}

export interface PracticeQuestion {
  id: number;
  syllabus_id: number;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: string;
  explanation: string;
}

export interface DiscoveryTrend {
  id: number;
  topic: string;
  momentum: number;
  category: string;
}

export interface MarketIndex {
  name: string;
  value?: string;
  change?: string | number;
  percentChange?: string;
  percent?: number;
  status?: 'up' | 'down' | 'neutral';
  symbol?: string;
  price?: number;
  description?: string;
}

export interface LibraryItem {
  id: number;
  title: string;
  author: string;
  category: string;
  year: number;
  cover_url?: string;
  trending?: boolean;
  rating?: number;
  type?: string;
  desc?: string;
}

export interface SportsEvent {
  name: string;
  sport: string;
  start?: string;
  end?: string;
  status: string;
  dateLabel?: string;
  startM?: number;
  startY?: number;
  endM?: number;
  endY?: number;
  category?: string;
}

export interface TodaySpecial {
  history: { year: string; event: string }[];
  article_of_the_day: {
    number: string;
    title: string;
    gs: string;
    desc: string;
  };
  quote: {
    text: string;
    author: string;
  };
}
