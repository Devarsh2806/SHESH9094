import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

import type { Note, Article, Flashcard } from "../types";
import { api } from "../api/client";

export interface Folder {
  id: string;
  name: string;
  color: string;
  icon: string;
  articleCount: number;
}

interface WorkspaceState {
  notes: Note[];
  flashcards: Flashcard[];
  folders: Folder[];
  savedArticleIds: number[];
  streak: number;
  totalReadTime: number; // minutes
  topicsStudied: string[];
  examReadinessScore: number;
  activeNote: number | null;
}

// Async thunks for loading real data
export const loadNotes = createAsyncThunk(
  'workspace/loadNotes',
  async () => {
    const response = await api.workspace.notes.list();
    return response;
  }
);

export const loadFlashcards = createAsyncThunk(
  'workspace/loadFlashcards',
  async () => {
    const response = await api.workspace.flashcards.listDue();
    return response;
  }
);

export const loadBookmarks = createAsyncThunk(
  'workspace/loadBookmarks',
  async () => {
    const response = await api.workspace.bookmarks.list();
    return response;
  }
);

const initialState: WorkspaceState = {
  notes: [],
  flashcards: [],
  folders: [],
  savedArticleIds: [],
  streak: 0,
  totalReadTime: 0,
  topicsStudied: [],
  examReadinessScore: 0,
  activeNote: null,
};

const workspaceSlice = createSlice({
  name: 'workspace',
  initialState,
  reducers: {
    addNote: (state, action: PayloadAction<Partial<Note>>) => {
      const note: Note = {
        id: Date.now(),
        title: action.payload.title || 'Untitled Note',
        content: action.payload.content || '',
        tags: action.payload.tags || [],
        last_edited_at: new Date().toISOString(),
        ...action.payload,
      } as Note;
      state.notes.unshift(note);
    },
    updateNote: (
      state,
      action: PayloadAction<{ id: number; content: string; title?: string }>,
    ) => {
      const note = state.notes.find((n) => n.id === action.payload.id);
      if (note) {
        note.content = action.payload.content;
        if (action.payload.title) note.title = action.payload.title;
        note.last_edited_at = new Date().toISOString();
      }
    },
    deleteNote: (state, action: PayloadAction<number>) => {
      state.notes = state.notes.filter((n) => n.id !== action.payload);
    },
    setActiveNote: (state, action: PayloadAction<number | null>) => {
      state.activeNote = action.payload;
    },
    saveArticle: (state, action: PayloadAction<number>) => {
      if (!state.savedArticleIds.includes(action.payload)) {
        state.savedArticleIds.push(action.payload);
      }
    },
    unsaveArticle: (state, action: PayloadAction<number>) => {
      state.savedArticleIds = state.savedArticleIds.filter(
        (id) => id !== action.payload,
      );
    },
    reviewFlashcard: (
      state,
      action: PayloadAction<{ id: number; quality: number }>,
    ) => {
      const card = state.flashcards.find((f) => f.id === action.payload.id);
      if (card) {
        /**
         * SM-2 (SuperMemo-2) Algorithm Calibration:
         * I(n) = 1 if n = 1
         * I(n) = 6 if n = 2
         * I(n) = I(n-1) * EF if n > 2
         * EF' = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
         */
        const q = action.payload.quality;

        // Update Ease Factor (EF)
        card.easeFactor = Math.max(
          1.3,
          card.easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)),
        );

        if (q < 3) {
          // Failure: Reset repetitions but keep ease factor (standard SM-2 modification)
          card.repetitions = 0;
          card.interval = 1;
        } else {
          // Success: Calculate next interval
          if (card.repetitions === 0) {
            card.interval = 1;
          } else if (card.repetitions === 1) {
            card.interval = 6;
          } else {
            card.interval = Math.round(card.interval * card.easeFactor);
          }
          card.repetitions += 1;
        }

        // Atomic synchronization of next review date
        const nextReview = new Date();
        nextReview.setDate(nextReview.getDate() + card.interval);
        card.due_date = nextReview.toISOString();
        // SM-2 calibration complete — no console output in production
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadNotes.fulfilled, (state, action) => {
        state.notes = action.payload;
      })
      .addCase(loadFlashcards.fulfilled, (state, action) => {
        state.flashcards = action.payload;
      })
      .addCase(loadBookmarks.fulfilled, (state, action) => {
        state.savedArticleIds = action.payload.articles.map((article: Article) => article.id);
      });
  },
});

export const {
  addNote,
  updateNote,
  deleteNote,
  setActiveNote,
  saveArticle,
  unsaveArticle,
  reviewFlashcard,
} = workspaceSlice.actions;
export default workspaceSlice.reducer;
