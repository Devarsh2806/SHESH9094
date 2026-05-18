import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { User } from '../types';
import { api } from '../api/client';

interface AuthState {
  token: string | null;
  isAuthenticated: boolean;
  user: User | null;
  isInitializing: boolean;
}

/** Safely parse token from localStorage — rejects "null", "undefined", "" */
const getSafeToken = (): string | null => {
  const raw = localStorage.getItem('token');
  if (!raw || raw === 'null' || raw === 'undefined' || raw.trim() === '') return null;
  return raw;
};

/** Safely parse user JSON from localStorage */
const getSafeUser = (): User | null => {
  try {
    const data = localStorage.getItem('user');
    if (!data || data === 'null' || data === 'undefined') return null;
    return JSON.parse(data);
  } catch {
    return null;
  }
};

/** Normalize user object — ensure is_admin, isAdmin, and is_super_admin are all consistent */
const normalizeUser = (user: User): User => ({
  ...user,
  is_admin: Boolean(user.is_admin),
  isAdmin: Boolean(user.is_admin || user.isAdmin),
  is_super_admin: Boolean(user.is_super_admin),
});

const storedToken = getSafeToken();
const initialState: AuthState = {
  token: storedToken,
  isAuthenticated: Boolean(storedToken),
  user: getSafeUser(),
  isInitializing: Boolean(storedToken), // Only initializes if there's a token to validate
};

export const checkSession = createAsyncThunk(
  'auth/checkSession',
  async (_, { rejectWithValue }) => {
    try {
      const user = await api.auth.getMe();
      return user;
    } catch {
      return rejectWithValue('Session invalid');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    login: (state, action: PayloadAction<{ user: User; token: string }>) => {
      const normalizedUser = normalizeUser(action.payload.user);
      state.user = normalizedUser;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      state.isInitializing = false;
      localStorage.setItem('token', action.payload.token);
      localStorage.setItem('user', JSON.stringify(normalizedUser));
    },
    logout(state) {
      state.token = null;
      state.isAuthenticated = false;
      state.user = null;
      state.isInitializing = false;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login?reason=session_invalidation';
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(checkSession.pending, (state) => {
        state.isInitializing = true;
      })
      .addCase(checkSession.fulfilled, (state, action) => {
        const normalizedUser = normalizeUser(action.payload);
        state.user = normalizedUser;
        state.isAuthenticated = true;
        state.isInitializing = false;
        localStorage.setItem('user', JSON.stringify(normalizedUser));
      })
      .addCase(checkSession.rejected, (state) => {
        // Token was invalid — clear everything
        state.token = null;
        state.isAuthenticated = false;
        state.user = null;
        state.isInitializing = false;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      });
  },
});

export const { login, logout } = authSlice.actions;
export default authSlice.reducer;
