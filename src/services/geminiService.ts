export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  corrections?: string | null;
  followUp?: string;
  timestamp: number;
}

export interface PronunciationResult {
  score: number;
  spokenText: string;
  targetText: string;
  feedback: string;
  phoneticTip: string;
  passed: boolean;
  matchedWords?: string[];
  needsPracticeWords?: string[];
  xpAwarded: number;
}

export interface WritingEvaluationResult {
  score: number;
  passed: boolean;
  feedback: string;
  corrections: Array<{ original: string; suggestion: string; reason: string }>;
  improvedSentence: string;
  xpAwarded: number;
}

function isJsonResponse(res: Response): boolean {
  const ct = res.headers.get('content-type') || '';
  return res.ok && ct.includes('application/json');
}

export async function sendChatMessage(
  message: string,
  history: Array<{ role: 'user' | 'assistant'; content: string }>,
  unitTitle: string,
  grammarFocus: string
): Promise<{ reply: string; corrections?: string | null; followUp?: string; xpEarned?: number }> {
  try {
    const res = await fetch('/api/gemini/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history, unitTitle, grammarFocus }),
    });

    if (!isJsonResponse(res)) {
      throw new Error(`API unavailable (${res.status})`);
    }

    return await res.json();
  } catch (err) {
    console.warn('API Chat call error, using local fallback:', err);
    return {
      reply: `Nice response! You shared: "${message}". Keep practicing talking about ${unitTitle}!`,
      corrections: null,
      followUp: "What's another example or detail you can add?",
      xpEarned: 15,
    };
  }
}

export async function evaluatePronunciation(
  targetText: string,
  spokenText: string,
  unitTitle: string
): Promise<PronunciationResult> {
  try {
    const res = await fetch('/api/gemini/evaluate-pronunciation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetText, spokenText, unitTitle }),
    });

    if (!isJsonResponse(res)) {
      throw new Error(`API unavailable (${res.status})`);
    }

    return await res.json();
  } catch (err) {
    console.warn('Pronunciation API call error, using fallback:', err);
    const cleanTarget = targetText.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
    const cleanSpoken = spokenText.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
    const score = cleanTarget === cleanSpoken ? 100 : 80;

    return {
      score,
      spokenText,
      targetText,
      feedback: score >= 80 ? "Impressive pronunciation! Clear and confident." : "Good try! Practice stressing key syllables.",
      phoneticTip: "Listen to the native audio and match the rhythm and sentence melody.",
      passed: score >= 70,
      xpAwarded: 20,
    };
  }
}

export async function evaluateWriting(
  promptText: string,
  studentSubmission: string,
  targetGrammar: string,
  unitTitle: string
): Promise<WritingEvaluationResult> {
  try {
    const res = await fetch('/api/gemini/evaluate-writing', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ promptText, studentSubmission, targetGrammar, unitTitle }),
    });

    if (!isJsonResponse(res)) {
      throw new Error(`API unavailable (${res.status})`);
    }

    return await res.json();
  } catch (err) {
    console.warn('Writing API call error, using fallback:', err);
    return {
      score: 85,
      passed: true,
      feedback: "Great sentence! You used the vocabulary and grammar well.",
      corrections: [],
      improvedSentence: studentSubmission,
      xpAwarded: 20,
    };
  }
}

export type GeminiVoiceName = 'Kore' | 'Charon' | 'Puck' | 'Zephyr' | 'Fenrir';

export interface GeminiTTSResponse {
  audio: string; // base64
  mimeType: string;
  voice: GeminiVoiceName;
  sampleRate: number;
}

// In-memory cache for fast instant playback of repeated phrases
const ttsAudioCache = new Map<string, string>();
let isQuotaExceeded = false;
let isTtsApiUnavailable = false;

export function isGeminiTTSQuotaExceeded(): boolean {
  return isQuotaExceeded;
}

export async function fetchGeminiSpeech(
  text: string,
  voice: GeminiVoiceName = 'Kore'
): Promise<string | null> {
  const clean = text.trim();
  if (!clean || isTtsApiUnavailable) return null;

  const cacheKey = `${voice}:${clean.toLowerCase()}`;
  if (ttsAudioCache.has(cacheKey)) {
    return ttsAudioCache.get(cacheKey)!;
  }

  try {
    const res = await fetch('/api/gemini/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: clean, voice }),
    });

    if (res.status === 429) {
      isQuotaExceeded = true;
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('gemini-tts-quota-exceeded'));
      }
      return null;
    }

    // On static hosts (e.g. GitHub Pages), /api/gemini/tts returns 404/405 HTML.
    // Remember this so subsequent clicks play browser speech immediately without network delays.
    if (res.status === 404 || res.status === 405 || !isJsonResponse(res)) {
      if (res.status === 404 || res.status === 405) {
        isTtsApiUnavailable = true;
      }
      return null;
    }

    const data: GeminiTTSResponse = await res.json();
    if (data.audio) {
      const dataUri = `data:${data.mimeType || 'audio/wav'};base64,${data.audio}`;
      ttsAudioCache.set(cacheKey, dataUri);
      isQuotaExceeded = false;
      return dataUri;
    }
    return null;
  } catch (err) {
    console.warn('Gemini TTS fetch error:', err);
    return null;
  }
}
