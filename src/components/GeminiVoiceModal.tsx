import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Volume2,
  Check,
  X,
  Play,
  Square,
  Radio,
  Sliders,
  Send,
  Loader2,
  Headphones,
  UserCheck,
  Info,
  ShieldCheck,
} from 'lucide-react';
import {
  GEMINI_VOICES,
  GeminiVoiceId,
  getPreferredVoice,
  setPreferredVoice,
  getUseGeminiTTS,
  setUseGeminiTTS,
  playGeminiSpeech,
  speakEnglish,
  stopSpeaking,
  isGeminiTTSQuotaExceeded,
} from '../utils/audioUtils';

interface GeminiVoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GeminiVoiceModal: React.FC<GeminiVoiceModalProps> = ({ isOpen, onClose }) => {
  const [selectedVoice, setSelectedVoice] = useState<GeminiVoiceId>(getPreferredVoice());
  const [useGemini, setUseGemini] = useState<boolean>(getUseGeminiTTS());
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  const [isLoadingPreview, setIsLoadingPreview] = useState<string | null>(null);
  const [quotaExceeded, setQuotaExceeded] = useState<boolean>(isGeminiTTSQuotaExceeded());

  // Live Test Sandbox State
  const [customText, setCustomText] = useState<string>(
    'Arthur goes to work by bus every single morning. Welcome to Super Goal 3!'
  );
  const [isTestingCustom, setIsTestingCustom] = useState<boolean>(false);

  useEffect(() => {
    const handleQuota = () => setQuotaExceeded(true);
    window.addEventListener('gemini-tts-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gemini-tts-quota-exceeded', handleQuota);
  }, []);

  if (!isOpen) return null;

  const handleSelectVoice = (voiceId: GeminiVoiceId) => {
    setSelectedVoice(voiceId);
    setPreferredVoice(voiceId);
  };

  const handleToggleGemini = (enabled: boolean) => {
    setUseGemini(enabled);
    setUseGeminiTTS(enabled);
  };

  const handlePlaySample = async (voiceId: GeminiVoiceId, phrase: string) => {
    if (playingVoiceId === voiceId) {
      stopSpeaking();
      setPlayingVoiceId(null);
      return;
    }

    stopSpeaking();
    setIsLoadingPreview(voiceId);
    setPlayingVoiceId(voiceId);

    try {
      // speakEnglish will try Gemini first, and if quota is reached, plays the best Natural Studio voice!
      speakEnglish(phrase, 0.86, () => {
        setPlayingVoiceId(null);
        setIsLoadingPreview(null);
      }, voiceId);
    } catch {
      setPlayingVoiceId(null);
      setIsLoadingPreview(null);
    } finally {
      setTimeout(() => setIsLoadingPreview(null), 300);
    }
  };

  const handleTestCustom = () => {
    if (!customText.trim()) return;

    if (isTestingCustom) {
      stopSpeaking();
      setIsTestingCustom(false);
      return;
    }

    stopSpeaking();
    setIsTestingCustom(true);

    try {
      // speakEnglish will use Gemini or fall back to our high-quality natural studio voices
      speakEnglish(customText.trim(), 0.86, () => {
        setIsTestingCustom(false);
      }, selectedVoice);
    } catch {
      setIsTestingCustom(false);
    }
  };

  const quickSamples = [
    { label: 'شرح قاعدة إنجليزية', text: 'In the present simple tense, we add "s" or "es" to the verb when the subject is singular.' },
    { label: 'جملة ثنائية اللغة', text: 'I always wake up early. أنا دائماً أستيقظ مبكراً لبدء يومي بنشاط.' },
    { label: 'تشجيع تفاعلي', text: 'Well done, champion! That is an outstanding answer!' },
  ];

  return (
    <div
      id="gemini-voice-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200 overflow-y-auto"
    >
      <div
        id="gemini-voice-modal-card"
        className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 p-5 sm:p-7 space-y-6 my-8 text-right"
        dir="rtl"
      >
        {/* Close Button */}
        <button
          id="close-voice-modal-btn"
          onClick={() => {
            stopSpeaking();
            onClose();
          }}
          className="absolute left-4 top-4 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-amber-400 p-0.5 shadow-md flex-shrink-0">
            <div className="w-full h-full bg-white rounded-[14px] flex items-center justify-center text-indigo-600">
              <Headphones className="w-6 h-6" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                أصوات الذكاء الاصطناعي الطبيعية
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-xs">
                Gemini 3.1 TTS
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              أصوات بشرية عالية النقاء طبيعية وغير آلية لتعليم النطق وشرح المنهج
            </p>
          </div>
        </div>

        {/* Global Toggle for Gemini TTS */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${useGemini ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-200 text-slate-600'}`}>
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-sm text-slate-900">
                تفعيل أصوات الذكاء الاصطناعي الطبيعية (Gemini AI Voices)
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                {useGemini
                  ? 'مفعلة: استمع لأصوات طبيعية حقيقية للشرح والأسئلة والتشجيع.'
                  : 'معطلة: استخدام أصوات المتصفح الطبيعية.'}
              </p>
            </div>
          </div>

          <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
            <input
              type="checkbox"
              id="toggle-gemini-tts-input"
              checked={useGemini}
              onChange={(e) => handleToggleGemini(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-12 h-6.5 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[3px] after:start-[3px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
          </label>
        </div>

        {/* Status Notice about Natural Voice Engine */}
        {quotaExceeded ? (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex items-start gap-3 text-right text-amber-900">
            <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <p className="font-bold">
                تنبيه الحصة اليومية: تم بلوغ حد باقة Gemini TTS المجانية (10 طلبات يومياً)
              </p>
              <p className="text-amber-800 leading-relaxed">
                يعمل التطبيق الآن فورياً بـ <strong>محرك الأصوات الطبيعية المحسنة (Studio Natural Voices)</strong> بنبرة بشرية ملائمة ومخارج حروف واضحة بدلاً من الأصوات الروبوتية المزعجة. كما تعمل الجمل المحفوظة سلفاً في الذاكرة بصوت Gemini الكامل!
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 flex items-center gap-2.5 text-right text-emerald-900">
            <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span className="text-xs font-semibold">
              نظام نطق طبيعي ذكي مدعوم بالذكاء الاصطناعي مع معالجة النغمات البشرية ومخارج الحروف.
            </span>
          </div>
        )}

        {/* Voice Selection Cards */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">
              اختر صوت المعلم المفضل لديك في كامل التطبيق:
            </span>
            <span className="text-[11px] text-slate-500 font-medium">
              5 أصوات طبيعية (رجال ونساء)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {GEMINI_VOICES.map((v) => {
              const isSelected = selectedVoice === v.id;
              const isPlaying = playingVoiceId === v.id;
              const isLoading = isLoadingPreview === v.id;

              return (
                <div
                  key={v.id}
                  id={`voice-card-${v.id}`}
                  onClick={() => handleSelectVoice(v.id)}
                  className={`relative p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-3 text-right ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/50 shadow-md shadow-indigo-100'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-3xl p-1 bg-white rounded-xl shadow-xs border border-slate-100 flex-shrink-0">
                        {v.avatar}
                      </span>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h4 className="font-extrabold text-sm text-slate-900">
                            {v.nameAr}
                          </h4>
                          <span className="text-[10px] text-slate-400 font-semibold" dir="ltr">
                            ({v.nameEn})
                          </span>
                        </div>
                        <span className="inline-block mt-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                          {v.titleAr}
                        </span>
                      </div>
                    </div>

                    {isSelected ? (
                      <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center flex-shrink-0 shadow-xs">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    ) : (
                      <div className="w-6 h-6 rounded-full border border-slate-300 flex items-center justify-center flex-shrink-0 text-transparent hover:border-indigo-400">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </div>

                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    {v.descriptionAr}
                  </p>

                  <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      id={`preview-voice-btn-${v.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePlaySample(v.id, v.samplePhrase);
                      }}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        isPlaying
                          ? 'bg-rose-500 text-white shadow-xs animate-pulse'
                          : 'bg-slate-900 hover:bg-indigo-700 text-white shadow-xs'
                      }`}
                    >
                      {isLoading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : isPlaying ? (
                        <Square className="w-3.5 h-3.5 fill-current" />
                      ) : (
                        <Play className="w-3.5 h-3.5 fill-current" />
                      )}
                      <span>{isPlaying ? 'إيقاف' : 'استمع للصوت 🔊'}</span>
                    </button>

                    <span className="text-[10px] font-semibold text-slate-400">
                      {v.badge}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Audio Testing Sandbox */}
        <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-2xl p-4 sm:p-5 space-y-3 shadow-inner">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <h4 className="font-bold text-xs sm:text-sm text-slate-100">
                تجربة الصوت المباشرة (Live Speech Test)
              </h4>
            </div>
            <span className="text-[11px] text-indigo-300 font-medium">
              جرب أي عبارة ترغب بسماعها
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {quickSamples.map((s, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCustomText(s.text)}
                className="text-[10px] font-bold px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 border border-white/10 transition-colors"
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="relative">
            <textarea
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              rows={2}
              className="w-full bg-white/10 border border-white/20 rounded-xl p-3 text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-amber-400/50 transition-all resize-none"
              placeholder="اكتب أي جملة إنجليزية أو عربية هنا لتجربة نطق الصوت..."
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="text-[11px] text-slate-300 flex items-center gap-1.5">
              <span>الصوت النشط حالياً:</span>
              <span className="font-bold text-amber-400">
                {GEMINI_VOICES.find((v) => v.id === selectedVoice)?.nameAr} ({selectedVoice})
              </span>
            </div>

            <button
              type="button"
              id="test-custom-speech-btn"
              onClick={handleTestCustom}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-md ${
                isTestingCustom
                  ? 'bg-rose-500 hover:bg-rose-600 text-white'
                  : 'bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-indigo-950 font-black'
              }`}
            >
              {isTestingCustom ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>إيقاف القراءة</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4" />
                  <span>نطق النص الآن 🎙️</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              onClose();
            }}
            className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer"
          >
            حفظ وإغلاق ✓
          </button>
        </div>
      </div>
    </div>
  );
};
