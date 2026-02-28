// Backend API URL
// For local dev: set EXPO_PUBLIC_API_URL=http://your-local-ip:3001/api
// For production: http://175.178.96.118/api
const API_BASE = process.env.EXPO_PUBLIC_API_URL ?? 'http://175.178.96.118/api';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

async function apiPost<T>(endpoint: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${API_BASE}/${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: '请求失败' }));
    throw new Error(err.error ?? '服务器错误');
  }
  return res.json() as Promise<T>;
}

export async function askTutor(
  messages: ChatMessage[],
  context?: { lessonId?: string; currentCode?: string; error?: string }
): Promise<string> {
  const data = await apiPost<{ reply: string }>('tutor', {
    messages,
    lessonId: context?.lessonId,
    currentCode: context?.currentCode,
    error: context?.error,
  });
  return data.reply;
}

export async function generateCodeFromIdea(
  idea: string,
  history: ChatMessage[] = []
): Promise<{ code: string; explanation: string; fullResponse: string }> {
  return apiPost('generate-code', { idea, history });
}

export async function explainError(code: string, error: string): Promise<string> {
  const data = await apiPost<{ explanation: string }>('explain-error', { code, error });
  return data.explanation;
}
