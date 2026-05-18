import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../api/client';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Article } from '../types';

interface TodaySpecial {
  history: { year: string; event: string }[];
  article_of_the_day: { number: string; title: string; gs: string; desc: string } | null;
  quote: { text: string; author: string } | null;
}

interface NewsState {
  articles: Article[];
  trending: Article[];
  breaking: Article[];
  breakingHeadlines: string[];
  bookmarked: number[];
  readArticles: number[];
  selectedCategory: string;
  searchQuery: string;
  isLoading: boolean;
  hasMore: boolean;
  page: number;
  todaySpecial: TodaySpecial;
  lastFetchedAt: string | null;
}

// ── Fetch from DB (legacy/fallback) ──
export const fetchFeed = createAsyncThunk(
  'news/fetchFeed',
  async (params: { category?: string; limit?: number; offset?: number } = {}) => {
    const response = await api.news.getFeed(params);
    return response.articles;
  }
);

// ── Fetch LIVE from RSS feeds (primary) ──
export const fetchLiveFeed = createAsyncThunk(
  'news/fetchLiveFeed',
  async (params: { country?: string; category?: string; limit?: number; lang?: string } = {}) => {
    const response = await api.news.getLiveFeed({ limit: 30, ...params });
    return response;
  }
);

// ── Fetch breaking news ticker ──
export const fetchBreaking = createAsyncThunk(
  'news/fetchBreaking',
  async (params: { country?: string; lang?: string } = {}) => {
    const response = await api.news.getBreaking({ limit: 8, ...params });
    return response;
  }
);

// ── Fetch Today's Special (date-accurate) ──
export const fetchTodaySpecial = createAsyncThunk(
  'news/fetchTodaySpecial',
  async () => {
    const data = await api.news.getTodaySpecial();
    return data;
  }
);

const initialState: NewsState = {
  articles: [],
  trending: [],
  breaking: [],
  breakingHeadlines: [],
  bookmarked: [],
  readArticles: [],
  selectedCategory: 'All',
  searchQuery: '',
  isLoading: false,
  hasMore: true,
  page: 1,
  todaySpecial: {
    history: [],
    article_of_the_day: null,
    quote: null,
  },
  lastFetchedAt: null,
};

const newsSlice = createSlice({
  name: 'news',
  initialState,
  reducers: {
    toggleBookmark: (state, action: PayloadAction<number>) => {
      const idx = state.bookmarked.indexOf(action.payload);
      if (idx >= 0) {
        state.bookmarked.splice(idx, 1);
      } else {
        state.bookmarked.push(action.payload);
      }
    },
    markAsRead: (state, action: PayloadAction<number>) => {
      if (!state.readArticles.includes(action.payload)) {
        state.readArticles.push(action.payload);
      }
    },
    setCategory: (state, action: PayloadAction<string>) => {
      state.selectedCategory = action.payload;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // DB Feed (fallback)
      .addCase(fetchFeed.pending, (state) => { state.isLoading = true; })
      .addCase(fetchFeed.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload.length > 0) {
          state.articles = action.payload;
          state.trending = action.payload.filter(a => a.isTrending);
          state.breaking = action.payload.filter(a => a.isBreaking);
        }
      })
      .addCase(fetchFeed.rejected, (state) => { state.isLoading = false; })

      // Live RSS Feed (primary)
      .addCase(fetchLiveFeed.pending, (state) => { state.isLoading = true; })
      .addCase(fetchLiveFeed.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload.articles.length > 0) {
          state.articles = action.payload.articles;
          state.trending = action.payload.articles.filter(a => a.isTrending);
          state.lastFetchedAt = action.payload.fetched_at;
        }
      })
      .addCase(fetchLiveFeed.rejected, (state) => { state.isLoading = false; })

      // Breaking news ticker
      .addCase(fetchBreaking.fulfilled, (state, action) => {
        state.breaking = action.payload.articles;
        state.breakingHeadlines = action.payload.headlines;
      })

      // Today's Special
      .addCase(fetchTodaySpecial.fulfilled, (state, action) => {
        state.todaySpecial = {
          history: action.payload.history || [],
          article_of_the_day: action.payload.article_of_the_day || null,
          quote: action.payload.quote || null,
        };
      });
  },
});

export const { toggleBookmark, markAsRead, setCategory, setSearchQuery, setLoading } = newsSlice.actions;
export default newsSlice.reducer;
