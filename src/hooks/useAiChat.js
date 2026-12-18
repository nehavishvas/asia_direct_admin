import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getAiStatus,
  getAiContext,
  getAiHistory,
  createAiSession,
  sendClaudeStream,
} from '../api/aiChat';

const sessionKey = (userId) => `ai-chat-session:${userId}`;

export function useAiChat({ userId }) {
  const [sessionId, setSessionId] = useState(() => {
    try {
      return localStorage.getItem(sessionKey(userId)) || null;
    } catch {
      return null;
    }
  });
  const [messages, setMessages] = useState([]);
  const [topics, setTopics] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [aiStatus, setAiStatus] = useState(null);
  const [booting, setBooting] = useState(true);
  const abortRef = useRef(null);

  const persistSession = useCallback(
    (sid) => {
      setSessionId(sid || null);
      try {
        if (sid) {
          localStorage.setItem(sessionKey(userId), sid);
        } else {
          localStorage.removeItem(sessionKey(userId));
        }
      } catch {}
    },
    [userId]
  );

  useEffect(() => {
    let cancelled = false;
    async function boot() {
      if (!userId) return;
      setBooting(true);
      try {
        const [statusRes, ctx] = await Promise.all([
          getAiStatus().catch(() => null),
          getAiContext(userId),
        ]);
        if (!cancelled && statusRes) {
          setAiStatus(statusRes);
        }
        if (!cancelled && ctx?.success) {
          setUser(ctx.user);
          setTopics(ctx.topics || []);
        }

        let stored = null;
        try {
          stored = localStorage.getItem(sessionKey(userId));
        } catch {}

        const hist = await getAiHistory(userId, stored);
        if (cancelled) return;

        if (hist.success && hist.messages?.length) {
          persistSession(hist.sessionId);
          setMessages(
            hist.messages.map((m) => ({
              role: m.role,
              content: m.content,
              data: m.data || null,
            }))
          );
        } else {
          persistSession(null);
          setMessages([]);
        }
      } catch (err) {
        console.error('Error booting AI chat session:', err);
      } finally {
        if (!cancelled) setBooting(false);
      }
    }
    boot();
    return () => {
      cancelled = true;
    };
  }, [userId, persistSession]);

  const ensureSession = useCallback(async () => {
    if (sessionId) return sessionId;
    const hist = await getAiHistory(userId, null);
    if (hist.success && hist.sessionId) {
      persistSession(hist.sessionId);
      return hist.sessionId;
    }
    const created = await createAiSession(userId);
    if (created.success && created.sessionId) {
      persistSession(created.sessionId);
      return created.sessionId;
    }
    const fallback = `u${userId}-${Date.now().toString(36)}`;
    persistSession(fallback);
    return fallback;
  }, [sessionId, userId, persistSession]);

  const send = useCallback(
    async (text) => {
      const message = String(text || '').trim();
      if (!message || !userId) return;

      const sid = await ensureSession();
      const streamId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setMessages((prev) => [
        ...prev,
        { role: 'user', content: message },
        { id: streamId, role: 'assistant', content: '', data: null, streaming: true },
      ]);
      setLoading(true);
      setStatusText('');

      let streamFailed = false;
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        await sendClaudeStream({
          userId,
          sessionId: sid,
          message,
          signal: controller.signal,
          onStatus: (status) => {
            setStatusText(status || '');
          },
          onToken: (chunk) => {
            if (!chunk) return;
            setStatusText('');
            setMessages((prev) =>
              prev.map((m) =>
                m.id === streamId ? { ...m, content: (m.content || '') + chunk } : m
              )
            );
          },
          onDone: (payload) => {
            setStatusText('');
            if (payload?.sessionId) persistSession(payload.sessionId);
            setMessages((prev) =>
              prev.map((m) =>
                m.id === streamId
                  ? {
                      role: 'assistant',
                      content: payload?.reply !== undefined ? payload.reply : m.content,
                      data: payload?.data || null,
                      streaming: false,
                    }
                  : m
              )
            );
          },
          onError: (errMessage) => {
            streamFailed = true;
            setStatusText('');
            setMessages((prev) =>
              prev.map((m) =>
                m.id === streamId
                  ? { role: 'system', content: errMessage || 'Request failed' }
                  : m
              )
            );
          },
        });
      } catch (err) {
        if (err?.name === 'AbortError') {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === streamId ? { ...m, streaming: false } : m
            )
          );
        } else if (!streamFailed) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === streamId
                ? { role: 'system', content: err.message || 'Network error' }
                : m
            )
          );
        }
      } finally {
        abortRef.current = null;
        setStatusText('');
        setLoading(false);
      }
    },
    [userId, ensureSession, persistSession]
  );

  const stop = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
  }, []);

  const newChat = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const data = await createAiSession(userId);
      if (data.success && data.sessionId) {
        persistSession(data.sessionId);
        setMessages([]);
      }
    } catch (err) {
      console.error('Error starting new chat session:', err);
    } finally {
      setLoading(false);
    }
  }, [userId, persistSession]);

  return {
    user,
    topics,
    messages,
    loading,
    statusText,
    aiStatus,
    booting,
    sessionId,
    send,
    stop,
    newChat,
  };
}
