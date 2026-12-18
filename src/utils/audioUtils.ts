import { fetchGeminiSpeech, GeminiVoiceName, isGeminiTTSQuotaExceeded } from '../services/geminiService';

export { isGeminiTTSQuotaExceeded };

// Preloaded and cached browser voices to ensure natural voices are ready immediately
let cachedBrowserVoices: SpeechSynthesisVoice[] = [];

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  const loadVoices = () => {
    try {
      const v = window.speechSynthesis.getVoices();
      if (v && v.length > 0) {
        cachedBrowserVoices = v;
      }
    } catch {}
  };
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

/**
 * Intelligent selector for the best Natural / Neural / Human studio voice.
 * Completely eliminates robotic sounds by prioritizing modern Cloud & Neural voices (Google Studio, Microsoft Natural, Apple Samantha/Daniel)
 * and filtering out obsolete robotic engines (espeak, robotic synthesizer).
 */
export function getBestNaturalVoice(
  lang: 'en' | 'ar',
  preferredGender: 'female' | 'male' = 'female'
): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;

  const voices =
    cachedBrowserVoices.length > 0 ? cachedBrowserVoices : window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  const targetPrefix = lang === 'ar' ? 'ar' : 'en';
  const matchingVoices = voices.filter((v) => v.lang.toLowerCase().startsWith(targetPrefix));
  if (matchingVoices.length === 0) {
    return voices.find((v) => v.lang.toLowerCase().includes(targetPrefix)) || voices[0] || null;
  }

  const scoreVoice = (v: SpeechSynthesisVoice): number => {
    let score = 0;
    const name = v.name.toLowerCase();
    const voiceLang = v.lang.toLowerCase();

    // Heavy penalty for archaic robotic synthesizers
    if (name.includes('espeak') || name.includes('robotic') || name.includes('whisper') || name.includes('compact')) {
      score -= 500;
    }

    // Top tier bonus: Modern Natural / Online / Neural voices (Edge, Chrome, Apple, Android)
    if (name.includes('natural') || name.includes('neural') || name.includes('online')) score += 350;
    if (name.includes('google')) score += 290;
    if (name.includes('premium') || name.includes('enhanced')) score += 240;

    // Apple studio voices
    if (
      ['samantha', 'karen', 'daniel', 'maged', 'tarik', 'laila', 'victoria', 'ava', 'oliver', 'serena', 'tessa'].some(
        (k) => name.includes(k)
      )
    ) {
      score += 260;
    }

    // Gender detection
    const isFemale =
      name.includes('female') ||
      name.includes('jenny') ||
      name.includes('aria') ||
      name.includes('samantha') ||
      name.includes('karen') ||
      name.includes('zira') ||
      name.includes('laila') ||
      name.includes('fatima') ||
      name.includes('salma') ||
      name.includes('maryam') ||
      name.includes('hoda') ||
      name.includes('victoria') ||
      name.includes('ava') ||
      name.includes('tessa') ||
      name.includes('zariyah') ||
      name.includes('kore');

    const isMale =
      name.includes('male') ||
      name.includes('guy') ||
      name.includes('david') ||
      name.includes('daniel') ||
      name.includes('maged') ||
      name.includes('tarik') ||
      name.includes('george') ||
      name.includes('oliver') ||
      name.includes('shakir') ||
      name.includes('hamed') ||
      name.includes('charon') ||
      name.includes('puck') ||
      name.includes('fenrir');

    if (preferredGender === 'female' && isFemale) score += 120;
    if (preferredGender === 'male' && isMale) score += 120;

    // Locale preference
    if (lang === 'en') {
      if (voiceLang.startsWith('en-us')) score += 50;
      else if (voiceLang.startsWith('en-gb')) score += 35;
    } else if (lang === 'ar') {
      if (voiceLang.startsWith('ar-sa')) score += 60;
      else if (voiceLang.startsWith('ar-eg') || voiceLang.startsWith('ar-ae')) score += 40;
    }

    return score;
  };

  const sorted = [...matchingVoices].sort((a, b) => scoreVoice(b) - scoreVoice(a));
  return sorted[0] || null;
}

// Sound effects synthesizer using standard Web Audio API
class AudioSynthesizer {
  private ctx: AudioContext | null = null;
  private enabled: boolean = true;

  setEnabled(val: boolean) {
    this.enabled = val;
  }

  getIsEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playSuccess() {
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // Arpeggio chime
      const freqs = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + idx * 0.08);

        gain.gain.setValueAtTime(0.001, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.2, now + idx * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.25);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.26);
      });
    } catch {
      // Ignore audio failure
    }
  }

  playCorrect() {
    this.playSuccess();
  }

  playError() {
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.2);

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.25);
    } catch {
      // Ignore
    }
  }

  playIncorrect() {
    this.playError();
  }

  playLevelUp() {
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const chords = [
        [523.25, 659.25], // C5, E5
        [587.33, 698.46], // D5, F5
        [659.25, 783.99], // E5, G5
        [783.99, 1046.5], // G5, C6
      ];

      chords.forEach((chord, i) => {
        chord.forEach((f) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(f, now + i * 0.12);

          gain.gain.setValueAtTime(0.001, now + i * 0.12);
          gain.gain.exponentialRampToValueAtTime(0.18, now + i * 0.12 + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.35);

          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.start(now + i * 0.12);
          osc.stop(now + i * 0.12 + 0.36);
        });
      });
    } catch {
      // Ignore
    }
  }

  playClick() {
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.05);
    } catch {
      // Ignore
    }
  }

  playTap() {
    this.playClick();
  }
}

export const soundEffects = new AudioSynthesizer();
export const audioSynthesizer = soundEffects;

export type GeminiVoiceId = GeminiVoiceName;

export interface VoiceProfile {
  id: GeminiVoiceId;
  nameAr: string;
  nameEn: string;
  gender: 'female' | 'male';
  titleAr: string;
  avatar: string;
  descriptionAr: string;
  badge: string;
  samplePhrase: string;
}

export const GEMINI_VOICES: VoiceProfile[] = [
  {
    id: 'Kore',
    nameAr: 'المعلمة سارة',
    nameEn: 'Miss Sarah',
    gender: 'female',
    titleAr: 'صوت نسائي دافئ وطبيعي',
    avatar: '👩‍🏫',
    descriptionAr: 'صوت تربوي دافئ ومريح جداً، ممتاز لشرح القواعد والنطق الهادئ برقة وحنان.',
    badge: 'طبيعي ومريح ⭐',
    samplePhrase: 'Hello champions! Welcome to Super Goal English. Let us learn together step by step.',
  },
  {
    id: 'Charon',
    nameAr: 'الأستاذ رضوان',
    nameEn: 'Mr. Radwan',
    gender: 'male',
    titleAr: 'صوت رجالي وقور وواضح',
    avatar: '👨‍🏫',
    descriptionAr: 'صوت جهوري وقور وهادئ، مخارج حروف واضحة جداً مثالية للشرح المدرسي والمذكرات.',
    badge: 'وقور وفصيح 🎓',
    samplePhrase: 'Good day students. Today we will master English grammar and vocabulary with confidence.',
  },
  {
    id: 'Puck',
    nameAr: 'المدرب الذكي',
    nameEn: 'Coach Puck',
    gender: 'male',
    titleAr: 'صوت رجالي شاب تفاعلي',
    avatar: '⚡',
    descriptionAr: 'صوت حيوي وتفاعلي مناسب جداً للمحادثة والألعاب السريعة وتشجيع الطلاب.',
    badge: 'حيوي وتفاعلي 🚀',
    samplePhrase: 'Awesome effort! Keep up the great momentum and practice speaking every single day!',
  },
  {
    id: 'Zephyr',
    nameAr: 'المرشدة الهادئة',
    nameEn: 'Guide Zephyr',
    gender: 'female',
    titleAr: 'صوت نسائي متزن وهادئ',
    avatar: '🌿',
    descriptionAr: 'نبرة صوت هادئة ومطمئنة تساعد على التركيز والاستيعاب وتصفية الذهن دون أي توتر.',
    badge: 'هادئ ومريح 🌸',
    samplePhrase: 'Take a deep breath, listen carefully to the sentence, and repeat after me calmly.',
  },
  {
    id: 'Fenrir',
    nameAr: 'المدرب الفصيح',
    nameEn: 'Master Fenrir',
    gender: 'male',
    titleAr: 'صوت رجالي متمكن',
    avatar: '🎯',
    descriptionAr: 'نطق متقن ولكنة إنجليزية قوية ودقيقة لتدريب مخارج الحروف الصعبة.',
    badge: 'نطق احترافي 🏆',
    samplePhrase: 'Pay close attention to the word stress and intonation pattern of this sentence.',
  },
];

let preferredVoiceId: GeminiVoiceId = 'Kore';
let useGeminiTTSSetting: boolean = true;

if (typeof window !== 'undefined') {
  try {
    const saved = localStorage.getItem('sg3_gemini_voice');
    if (saved && GEMINI_VOICES.some((v) => v.id === saved)) {
      preferredVoiceId = saved as GeminiVoiceId;
    }
    const savedTTS = localStorage.getItem('sg3_use_gemini_tts');
    if (savedTTS !== null) {
      useGeminiTTSSetting = savedTTS === 'true';
    }
  } catch {}
}

export function getPreferredVoice(): GeminiVoiceId {
  return preferredVoiceId;
}

export function setPreferredVoice(voice: GeminiVoiceId): void {
  preferredVoiceId = voice;
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem('sg3_gemini_voice', voice);
      window.dispatchEvent(new CustomEvent('gemini-voice-changed', { detail: voice }));
    } catch {}
  }
}

export function getUseGeminiTTS(): boolean {
  return useGeminiTTSSetting;
}

export function setUseGeminiTTS(val: boolean): void {
  useGeminiTTSSetting = val;
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem('sg3_use_gemini_tts', String(val));
      window.dispatchEvent(new CustomEvent('gemini-tts-mode-changed', { detail: val }));
    } catch {}
  }
}

let currentAudio: HTMLAudioElement | null = null;

export function stopSpeaking() {
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch {}
    currentAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {}
  }
}

export async function playGeminiSpeech(
  text: string,
  voiceOverride?: GeminiVoiceId,
  onEnd?: () => void
): Promise<boolean> {
  stopSpeaking();
  const voice = voiceOverride || getPreferredVoice();
  try {
    const dataUri = await fetchGeminiSpeech(text, voice);
    if (!dataUri) {
      return false;
    }
    const audio = new Audio(dataUri);
    currentAudio = audio;
    audio.onended = () => {
      if (currentAudio === audio) currentAudio = null;
      if (onEnd) onEnd();
    };
    audio.onerror = () => {
      if (currentAudio === audio) currentAudio = null;
      if (onEnd) onEnd();
    };
    await audio.play();
    return true;
  } catch (err) {
    console.warn('Gemini audio playback error, falling back to browser:', err);
    currentAudio = null;
    return false;
  }
}

// Helper to detect if a text fragment has Arabic characters
export function containsArabic(text: string): boolean {
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(text);
}

// Fallback Text to Speech for English via high quality browser natural voice
function fallbackSpeakEnglish(
  text: string,
  rate = 0.86,
  onEnd?: () => void,
  voiceOverride?: GeminiVoiceId
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (onEnd) onEnd();
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = rate;

    const chosenVoiceProfile = GEMINI_VOICES.find((v) => v.id === (voiceOverride || getPreferredVoice()));
    const gender = chosenVoiceProfile?.gender || 'female';

    utterance.pitch = gender === 'female' ? 1.04 : 0.98;

    const naturalVoice = getBestNaturalVoice('en', gender);
    if (naturalVoice) {
      utterance.voice = naturalVoice;
    }

    if (onEnd) {
      utterance.onend = onEnd;
      utterance.onerror = () => onEnd();
    }

    window.speechSynthesis.speak(utterance);
    return true;
  } catch (err) {
    console.warn('Speech synthesis error:', err);
    if (onEnd) onEnd();
    return false;
  }
}

// Text to Speech for English (Prioritizes natural Gemini AI TTS, then best Natural Studio voice)
export function speakEnglish(
  text: string,
  rate = 0.86,
  onEnd?: () => void,
  voiceOverride?: GeminiVoiceId
): boolean {
  if (useGeminiTTSSetting) {
    playGeminiSpeech(text, voiceOverride, onEnd).then((success) => {
      if (!success) {
        fallbackSpeakEnglish(text, rate, onEnd, voiceOverride);
      }
    });
    return true;
  }
  return fallbackSpeakEnglish(text, rate, onEnd, voiceOverride);
}

// Fallback Text to Speech for Arabic via high quality browser natural voice
function fallbackSpeakArabic(
  text: string,
  rate = 0.88,
  onEnd?: () => void,
  voiceOverride?: GeminiVoiceId
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (onEnd) onEnd();
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ar-SA';
    utterance.rate = rate;

    const chosenVoiceProfile = GEMINI_VOICES.find((v) => v.id === (voiceOverride || getPreferredVoice()));
    const gender = chosenVoiceProfile?.gender || 'female';

    utterance.pitch = gender === 'female' ? 1.04 : 0.98;

    const naturalVoice = getBestNaturalVoice('ar', gender);
    if (naturalVoice) {
      utterance.voice = naturalVoice;
    }

    if (onEnd) {
      utterance.onend = onEnd;
      utterance.onerror = () => onEnd();
    }

    window.speechSynthesis.speak(utterance);
    return true;
  } catch (err) {
    console.warn('Arabic Speech synthesis error:', err);
    if (onEnd) onEnd();
    return false;
  }
}

// Text to Speech for Arabic (Prioritizes natural Gemini AI TTS, then best Natural Studio voice)
export function speakArabic(
  text: string,
  rate = 0.88,
  onEnd?: () => void,
  voiceOverride?: GeminiVoiceId
): boolean {
  if (useGeminiTTSSetting) {
    playGeminiSpeech(text, voiceOverride, onEnd).then((success) => {
      if (!success) {
        fallbackSpeakArabic(text, rate, onEnd, voiceOverride);
      }
    });
    return true;
  }
  return fallbackSpeakArabic(text, rate, onEnd, voiceOverride);
}

// Fallback bilingual speech using best natural voices
function fallbackSpeakBilingualSegments(
  segments: { text: string; lang: 'ar' | 'en' }[],
  speedMultiplier: number = 0.86,
  onFinish?: () => void,
  voiceOverride?: GeminiVoiceId
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (onFinish) onFinish();
    return;
  }

  window.speechSynthesis.cancel();
  if (!segments || segments.length === 0) {
    if (onFinish) onFinish();
    return;
  }

  const chosenVoiceProfile = GEMINI_VOICES.find((v) => v.id === (voiceOverride || getPreferredVoice()));
  const gender = chosenVoiceProfile?.gender || 'female';
  const naturalArabic = getBestNaturalVoice('ar', gender);
  const naturalEnglish = getBestNaturalVoice('en', gender);

  let currentIdx = 0;

  const playNext = () => {
    if (currentIdx >= segments.length) {
      if (onFinish) onFinish();
      return;
    }

    const item = segments[currentIdx];
    currentIdx++;

    if (!item.text || !item.text.trim()) {
      playNext();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(item.text.trim());
    if (item.lang === 'ar') {
      utterance.lang = 'ar-SA';
      if (naturalArabic) utterance.voice = naturalArabic;
      utterance.rate = Math.max(0.72, Math.min(1.0, speedMultiplier * 0.96));
      utterance.pitch = gender === 'female' ? 1.04 : 0.98;
    } else {
      utterance.lang = 'en-US';
      if (naturalEnglish) utterance.voice = naturalEnglish;
      utterance.rate = Math.max(0.72, Math.min(1.0, speedMultiplier));
      utterance.pitch = gender === 'female' ? 1.04 : 0.98;
    }

    utterance.onend = () => {
      setTimeout(() => {
        playNext();
      }, 160);
    };

    utterance.onerror = () => {
      playNext();
    };

    window.speechSynthesis.speak(utterance);
  };

  playNext();
}

// Speaks bilingual text in sequential calm segments
export function speakBilingualSegments(
  segments: { text: string; lang: 'ar' | 'en' }[],
  speedMultiplier: number = 0.86,
  onFinish?: () => void,
  voiceOverride?: GeminiVoiceId
): void {
  if (useGeminiTTSSetting) {
    const fullText = segments.map((s) => s.text.trim()).filter(Boolean).join(' ');
    if (fullText) {
      playGeminiSpeech(fullText, voiceOverride, onFinish).then((success) => {
        if (!success) {
          fallbackSpeakBilingualSegments(segments, speedMultiplier, onFinish, voiceOverride);
        }
      });
      return;
    }
  }
  fallbackSpeakBilingualSegments(segments, speedMultiplier, onFinish, voiceOverride);
}

// Convenience function to speak English phrase followed optionally by Arabic explanation
export function speakBilingual(
  enText: string,
  arText?: string,
  onFinish?: () => void
): void {
  const segments: { text: string; lang: 'ar' | 'en' }[] = [{ text: enText, lang: 'en' }];
  if (arText && arText.trim()) {
    segments.push({ text: arText.trim(), lang: 'ar' });
  }
  speakBilingualSegments(segments, 0.86, onFinish);
}

// Fallback browser encouraging voice using warm natural voice
function fallbackEncouragingVoice(
  studentName?: string,
  mode: 'bilingual' | 'en' | 'ar' = 'bilingual',
  onFinish?: () => void
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (onFinish) onFinish();
    return;
  }

  const cleanName = studentName && studentName.trim() ? studentName.trim() : '';
  const enName = cleanName || 'Champion';
  const arName = cleanName || 'بطل';

  const enPhrases = [
    `Well done, ${enName}! Excellent job!`,
    `Well done, ${enName}! Brilliant answer!`,
    `Well done, ${enName}! That is totally correct!`,
    `Well done, ${enName}! Keep up the great work!`,
  ];

  const arPhrases = [
    `أحسنت يا ${arName}! إجابة ممتازة ورائعة!`,
    `أحسنت يا ${arName}! بارك الله فيك!`,
    `أحسنت يا ${arName}! استمر في هذا التألق!`,
    `أحسنت يا ${arName}! إجابة دقيقة وصحيحة!`,
  ];

  const randomEn = enPhrases[Math.floor(Math.random() * enPhrases.length)];
  const randomAr = arPhrases[Math.floor(Math.random() * arPhrases.length)];

  const englishNatural = getBestNaturalVoice('en', 'female');
  const arabicNatural = getBestNaturalVoice('ar', 'female');

  window.speechSynthesis.cancel();

  if (mode === 'en') {
    const utt = new SpeechSynthesisUtterance(randomEn);
    utt.lang = 'en-US';
    if (englishNatural) utt.voice = englishNatural;
    utt.pitch = 1.05;
    utt.rate = 0.88;
    if (onFinish) utt.onend = onFinish;
    window.speechSynthesis.speak(utt);
  } else if (mode === 'ar') {
    const utt = new SpeechSynthesisUtterance(randomAr);
    utt.lang = 'ar-SA';
    if (arabicNatural) utt.voice = arabicNatural;
    utt.pitch = 1.05;
    utt.rate = 0.88;
    if (onFinish) utt.onend = onFinish;
    window.speechSynthesis.speak(utt);
  } else {
    const enUtt = new SpeechSynthesisUtterance(`Well done, ${enName}!`);
    enUtt.lang = 'en-US';
    if (englishNatural) enUtt.voice = englishNatural;
    enUtt.pitch = 1.05;
    enUtt.rate = 0.88;

    const arUtt = new SpeechSynthesisUtterance(randomAr);
    arUtt.lang = 'ar-SA';
    if (arabicNatural) arUtt.voice = arabicNatural;
    arUtt.pitch = 1.05;
    arUtt.rate = 0.88;

    enUtt.onend = () => {
      setTimeout(() => {
        window.speechSynthesis.speak(arUtt);
      }, 150);
    };

    if (onFinish) {
      arUtt.onend = onFinish;
      arUtt.onerror = onFinish;
    }

    window.speechSynthesis.speak(enUtt);
  }
}

/**
 * Encouragement voice with natural Gemini AI audio, addressing the student personally by name.
 */
export function playEncouragingVoice(
  studentName?: string,
  mode: 'bilingual' | 'en' | 'ar' = 'bilingual',
  onFinish?: () => void,
  voiceOverride?: GeminiVoiceId
): void {
  const cleanName = studentName && studentName.trim() ? studentName.trim() : '';
  const enName = cleanName || 'Champion';
  const arName = cleanName || 'بطل';

  const enPhrases = [
    `Well done, ${enName}! Excellent job!`,
    `Well done, ${enName}! Brilliant answer!`,
    `Well done, ${enName}! That is totally correct!`,
    `Well done, ${enName}! Keep up the great work!`,
  ];

  const arPhrases = [
    `أحسنت يا ${arName}! إجابة ممتازة ورائعة!`,
    `أحسنت يا ${arName}! بارك الله فيك!`,
    `أحسنت يا ${arName}! استمر في هذا التألق!`,
    `أحسنت يا ${arName}! إجابة دقيقة وصحيحة!`,
  ];

  const randomEn = enPhrases[Math.floor(Math.random() * enPhrases.length)];
  const randomAr = arPhrases[Math.floor(Math.random() * arPhrases.length)];

  if (useGeminiTTSSetting) {
    let phrase = '';
    if (mode === 'en') {
      phrase = randomEn;
    } else if (mode === 'ar') {
      phrase = randomAr;
    } else {
      phrase = `Well done, ${enName}! ${randomAr}`;
    }

    playGeminiSpeech(phrase, voiceOverride, onFinish).then((success) => {
      if (!success) {
        fallbackEncouragingVoice(studentName, mode, onFinish);
      }
    });
    return;
  }

  fallbackEncouragingVoice(studentName, mode, onFinish);
}

// Browser Speech Recognition for spoken conversation / pronunciation
export function createSpeechRecognizer(
  onResult: (transcript: string, isFinal: boolean) => void,
  onError: (error: string) => void,
  onEnd: () => void
) {
  if (typeof window === 'undefined') return null;

  const SpeechRecognition =
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

  if (!SpeechRecognition) {
    return null;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = 'en-US';
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;
  recognition.continuous = false;

  recognition.onresult = (event: any) => {
    let interim = '';
    let final = '';

    for (let i = event.resultIndex; i < event.results.length; ++i) {
      if (event.results[i].isFinal) {
        final += event.results[i][0].transcript;
      } else {
        interim += event.results[i][0].transcript;
      }
    }

    if (final.length > 0) {
      onResult(final.trim(), true);
    } else if (interim.length > 0) {
      onResult(interim.trim(), false);
    }
  };

  recognition.onerror = (event: any) => {
    console.warn('Speech recognition error:', event.error);
    onError(event.error);
  };

  recognition.onend = () => {
    onEnd();
  };

  return recognition;
}
