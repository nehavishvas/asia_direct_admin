import { getAuthToken, handleSecurityHttpStatus } from '../utils/security';

const getApiBase = () => {
  const url = process.env.REACT_APP_BASE_URL_AICHATT || '';
  return url.replace(/['"]/g, '').trim().replace(/\/+$/, '');
};

const API_BASE = getApiBase();

const buildAuthHeaders = (extraHeaders = {}) => {
  const token = getAuthToken();
  return {
    ...extraHeaders,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

async function fetchWithAuth(url, options = {}) {
  const res = await fetch(url, {
    credentials: 'include',
    ...options,
    headers: buildAuthHeaders(options.headers || {}),
  });
  if (res.status === 401 || res.status === 403 || res.status === 429) {
    let errMsg = '';
    try {
      const cloned = res.clone();
      const body = await cloned.json();
      errMsg = body?.message || '';
    } catch {}
    handleSecurityHttpStatus(res.status, errMsg, url);
  }
  return res;
}

export async function getAiStatus() {
  const res = await fetchWithAuth(`${API_BASE}/api/claude-ai/status`);
  return res.json();
}

export async function getAiContext(userId) {
  const res = await fetchWithAuth(
    `${API_BASE}/api/claude-ai/context?user_id=${encodeURIComponent(userId)}`
  );
  return res.json();
}

export async function getAiHistory(userId, sessionId) {
  let url = `${API_BASE}/api/claude-ai/history?user_id=${encodeURIComponent(userId)}`;
  if (sessionId) url += `&session_id=${encodeURIComponent(sessionId)}`;
  const res = await fetchWithAuth(url);
  return res.json();
}

export async function createAiSession(userId) {
  const res = await fetchWithAuth(`${API_BASE}/api/claude-ai/new-session`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: Number(userId) }),
  });
  return res.json();
}

export async function sendAiMessage({ userId, sessionId, message }) {
  const res = await fetchWithAuth(`${API_BASE}/api/claude-ai/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      user_id: Number(userId),
      session_id: sessionId,
      message,
    }),
  });
  return res.json();
}

export async function sendClaudeStream({
  userId,
  message,
  sessionId,
  signal,
  onStatus,
  onToken,
  onDone,
  onError,
}) {
  const res = await fetchWithAuth(`${API_BASE}/api/claude-ai/message/stream`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({
      user_id: Number(userId),
      message,
      session_id: sessionId,
    }),
  });

  if (!res.ok || !res.body) {
    throw new Error(`HTTP ${res.status}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = '';

  const processBlock = (block) => {
    let event = 'message';
    const dataLines = [];
    for (const line of block.split('\n')) {
      if (line.startsWith('event:')) event = line.slice(6).trim();
      else if (line.startsWith('data:')) dataLines.push(line.slice(5).trimStart());
    }
    const dataStr = dataLines.join('\n').trim();
    if (!dataStr || dataStr === '[DONE]') return;
    try {
      const payload = JSON.parse(dataStr);
      if (event === 'status') onStatus?.(payload.text);
      else if (event === 'token') onToken?.(payload.text);
      else if (event === 'done') onDone?.(payload);
      else if (event === 'error') onError?.(payload.message);
      else if (payload.text) onToken?.(payload.text);
      else if (payload.reply) onDone?.(payload);
    } catch {
      // Fallback if server sends plain text token
      if (event === 'token') onToken?.(dataStr);
    }
  };

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n');
    const blocks = buf.split('\n\n');
    buf = blocks.pop() || '';
    for (const block of blocks) {
      if (block.trim()) processBlock(block);
    }
  }

  buf += decoder.decode().replace(/\r\n/g, '\n');
  if (buf.trim()) {
    for (const block of buf.split('\n\n')) {
      if (block.trim()) processBlock(block);
    }
  }
}

export async function comparePricing(payload) {
  const res = await fetchWithAuth(`${API_BASE}/api/claude-ai/pricing-compare`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function predictTransitAndQuote(payload) {
  const res = await fetchWithAuth(`${API_BASE}/api/claude-ai/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function saveMarketBenchmark(payload) {
  const res = await fetchWithAuth(`${API_BASE}/api/claude-ai/benchmarks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}
