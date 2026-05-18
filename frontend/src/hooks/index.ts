import { useState, useEffect, useCallback, useRef } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import { api } from '../api/client';
import type { Article } from '../types';

export const useSocket = (userId?: number) => {
  const [connected, setConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<Record<string, unknown> | null>(null);
  const socketRef = useRef<WebSocket | null>(null);
  const [reconnectCount, setReconnectCount] = useState(0);

  useEffect(() => {
    if (!userId) return;

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.hostname;
    const wsUrl = `${protocol}//${host}:8000/ws/${userId}`;

    const ws = new WebSocket(wsUrl);

    ws.onopen = () => { setConnected(true); };
    ws.onmessage = (event) => {
      try { setLastMessage(JSON.parse(event.data)); }
      catch { /* malformed frame — ignore */ }
    };
    ws.onclose = () => {
      setConnected(false);
      setTimeout(() => setReconnectCount(c => c + 1), 5000);
    };

    socketRef.current = ws;
    return () => { ws.close(); socketRef.current = null; };
  }, [userId, reconnectCount]);

  const sendMessage = useCallback((msg: unknown) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify(msg));
    }
  }, []);

  return { connected, lastMessage, sendMessage };
};

export const useAuth = () => {
  const { user, isAuthenticated, token } = useSelector((state: RootState) => state.auth);
  return {
    user,
    isAuthenticated,
    token,
    isAdmin: user?.role_clearance === 'ADMIN' || user?.isAdmin,
  };
};

export const useNews = (category?: string) => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.news.getFeed({ category });
      setArticles(data.articles);
    } catch {
      // error surfaced via useApiError at the call site
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => { refresh(); }, [refresh]);

  return { articles, loading, refresh };
};


// ── useAsync ────────────────────────────────────────────────
// Generic hook for any async operation.
// Usage:
//   const { data, loading, error, run } = useAsync(api.news.getFeed);
//   useEffect(() => { run({ limit: 10 }); }, []);
//
export function useAsync<T, A extends unknown[]>(
  fn: (...args: A) => Promise<T>
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const activeRef = useRef(true);

  // Reset active flag on unmount to prevent setState on unmounted components
  useEffect(() => {
    activeRef.current = true;
    return () => { activeRef.current = false; };
  }, []);

  const run = useCallback(
    async (...args: A) => {
      setLoading(true);
      setError(null);
      try {
        const result = await fn(...args);
        if (activeRef.current) setData(result);
        return result;
      } catch (err: unknown) {
        const msg = extractApiError(err);
        if (activeRef.current) setError(msg);
        throw err;
      } finally {
        if (activeRef.current) setLoading(false);
      }
    },
    [fn]
  );

  return { data, loading, error, run, setData };
}


// ── useApiError ─────────────────────────────────────────────
// Extracts a human-readable error string from any Axios/API error.
// Usage:
//   const { error } = useAsync(...);
//   if (error) toast.error(error);
//
export function extractApiError(err: unknown): string {
  if (!err) return 'An unknown error occurred.';
  const e = err as {
    response?: { data?: { detail?: string | Array<{msg: string}> | unknown; error?: string }; status?: number };
    message?: string;
  };
  
  const detail = e.response?.data?.detail;
  if (detail) {
    if (Array.isArray(detail)) {
      // FastAPI 422 validation error array
      return detail.map(d => typeof d === 'string' ? d : d.msg || 'Validation error').join(', ');
    }
    return String(detail);
  }
  
  if (e.response?.data?.error) return String(e.response.data.error);
  if (e.response?.status === 401) return 'Session expired. Please sign in again.';
  if (e.response?.status === 403) return 'You do not have permission to do this.';
  if (e.response?.status === 429) return 'Too many requests. Please wait a moment.';
  if (e.response?.status && e.response.status >= 500) return 'Server error. Please try again.';
  if (e.message) return e.message;
  return 'Request failed. Check your connection.';
}
