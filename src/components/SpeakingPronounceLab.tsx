import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  Sparkles,
  Award,
  RotateCcw,
  Send,
  MessageSquare,
  VolumeX,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
} from 'lucide-react';
import { PronunciationChallenge } from '../types';
import { soundEffects, speakEnglish, stopSpeaking, createSpeechRecognizer } from '../utils/audioUtils';
import {
  evaluatePronunciation,
  sendChatMessage,
  PronunciationResult,
  ChatMessage,
} from '../services/geminiService';
import confetti from 'canvas-confetti';

interface SpeakingPronounceLabProps {
  challenges: PronunciationChallenge[];
  unitTitle: string;
  grammarFocus: string;
  onReward: (xp: number, skill: 'speaking') => void;
  soundEnabled: boolean;
}

export const SpeakingPronounceLab: React.FC<SpeakingPronounceLabProps> = ({
  challenges,
  unitTitle,
  grammarFocus,
  onReward,
  soundEnabled,
}) => {
  const [activeMode, setActiveMode] = useState<'drill' | 'conversation'>('drill');

  // Drill State
  const [currentChallengeIndex, setCurrentChallengeIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [spokenTranscript, setSpokenTranscript] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evalResult, setEvalResult] = useState<PronunciationResult | null>(null);
  const [micSupported, setMicSupported] = useState(true);

  // Conversation State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `Hello! I'm Coach Goal, your English conversation partner. In this unit about "${unitTitle}", we're practicing ${grammarFocus}. Tell me, what activities do you do every day?`,
      timestamp: Date.now(),
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isChatSending, setIsChatSending] = useState(false);
  const [isChatRecording, setIsChatRecording] = useState(false);
  const [autoSpeakAI, setAutoSpeakAI] = useState(true);

  const recognizerRef = useRef<any>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  const currentChallenge = challenges[currentChallengeIndex] || challenges[0];

  useEffect(() => {
    // Check speech recognition support
    if (typeof window !== 'undefined') {
      const hasSpeech = 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
      setMicSupported(hasSpeech);
    }
  }, []);

  useEffect(() => {
    // Scroll chat to bottom
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages]);

  // Reset drill state when challenge changes
  const handleSelectChallenge = (index: number) => {
    setCurrentChallengeIndex(index);
    setSpokenTranscript('');
    setEvalResult(null);
    setIsRecording(false);
    if (recognizerRef.current) {
      try {
        recognizerRef.current.abort();
      } catch {}
    }
  };

  // Start speech recognition for pronunciation challenge
  const toggleRecordingDrill = () => {
    if (isRecording) {
      // Stop recording
      if (recognizerRef.current) {
        try {
          recognizerRef.current.stop();
        } catch {}
      }
      setIsRecording(false);
      return;
    }

    if (!micSupported) {
      alert('متصفحك لا يدعم التعرف على الصوت المباشر. يمكنك استخدام متصفح Chrome أو كتابة نطقك يدوياً للمحاكاة.');
      return;
    }

    stopSpeaking();
    setSpokenTranscript('');
    setEvalResult(null);
    setIsRecording(true);
    if (soundEnabled) soundEffects.playClick();

    const recognizer = createSpeechRecognizer(
      (transcript, isFinal) => {
        setSpokenTranscript(transcript);
        if (isFinal) {
          setIsRecording(false);
          runPronunciationEval(transcript);
        }
      },
      (error) => {
        console.warn('Speech error:', error);
        setIsRecording(false);
      },
      () => {
        setIsRecording(false);
      }
    );

    if (recognizer) {
      recognizerRef.current = recognizer;
      try {
        recognizer.start();
      } catch (err) {
        console.warn('Error starting speech recognizer:', err);
        setIsRecording(false);
      }
    }
  };

  // Run evaluation with server-side Gemini
  const runPronunciationEval = async (transcript: string) => {
    if (!transcript.trim()) return;
    setIsEvaluating(true);

    const result = await evaluatePronunciation(
      currentChallenge.targetSentence,
      transcript,
      unitTitle
    );

    setEvalResult(result);
    setIsEvaluating(false);

    if (result.score >= 70) {
      if (soundEnabled) soundEffects.playSuccess();
      confetti({
        particleCount: 35,
        spread: 60,
        origin: { y: 0.6 },
      });
      onReward(result.xpAwarded || 20, 'speaking');
    } else {
      if (soundEnabled) soundEffects.playError();
    }
  };

  // Chat message sending
  const handleSendMessage = async (textToSend?: string) => {
    const message = textToSend || inputMessage;
    if (!message.trim() || isChatSending) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: message.trim(),
      timestamp: Date.now(),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setIsChatSending(true);
    if (soundEnabled) soundEffects.playClick();

    const history = chatMessages.map((m) => ({ role: m.role, content: m.content }));
    const response = await sendChatMessage(message, history, unitTitle, grammarFocus);

    const assistantMsg: ChatMessage = {
      id: `assistant-${Date.now()}`,
      role: 'assistant',
      content: response.reply,
      corrections: response.corrections,
      followUp: response.followUp,
      timestamp: Date.now(),
    };

    setChatMessages((prev) => [...prev, assistantMsg]);
    setIsChatSending(false);

    if (autoSpeakAI) {
      speakEnglish(response.reply);
    }

    if (response.xpEarned) {
      onReward(response.xpEarned, 'speaking');
      if (soundEnabled) soundEffects.playSuccess();
    }
  };

  // Voice recording for chat
  const toggleRecordingChat = () => {
    if (isChatRecording) {
      if (recognizerRef.current) {
        try {
          recognizerRef.current.stop();
        } catch {}
      }
      setIsChatRecording(false);
      return;
    }

    if (!micSupported) {
      alert('الميكروفون غير مدعوم في هذا المتصفح. يرجى استخدام حقل الكتابة.');
      return;
    }

    stopSpeaking();
    setIsChatRecording(true);
    if (soundEnabled) soundEffects.playClick();

    const recognizer = createSpeechRecognizer(
      (transcript, isFinal) => {
        setInputMessage(transcript);
        if (isFinal) {
          setIsChatRecording(false);
          handleSendMessage(transcript);
        }
      },
      (err) => {
        console.warn('Chat mic error:', err);
        setIsChatRecording(false);
      },
      () => {
        setIsChatRecording(false);
      }
    );

    if (recognizer) {
      recognizerRef.current = recognizer;
      try {
        recognizer.start();
      } catch (err) {
        console.warn('Could not start recognizer:', err);
        setIsChatRecording(false);
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-teal-600 to-emerald-600 rounded-2xl p-6 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-bold backdrop-blur-xs">
              مختبر النطق والتحدث بالذكاء الاصطناعي
            </span>
            <span className="text-xs text-teal-100 font-medium">{unitTitle}</span>
          </div>
          <h2 className="text-2xl font-black tracking-tight">AI Speaking & Pronunciation Lab 🗣️</h2>
          <p className="text-teal-100 text-sm mt-1">
            تحدث بصوتك وقيم نطقك بالذكاء الاصطناعي، أو خض محادثة صوتية تفاعلية حية مع Coach Goal!
          </p>
        </div>

        {/* Sub-mode selector */}
        <div className="flex bg-teal-900/40 p-1 rounded-xl backdrop-blur-xs shrink-0">
          <button
            id="tab-drill"
            onClick={() => setActiveMode('drill')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeMode === 'drill'
                ? 'bg-white text-teal-900 shadow-xs'
                : 'text-teal-100 hover:text-white'
            }`}
          >
            تحدي تقييم النطق
          </button>
          <button
            id="tab-conversation"
            onClick={() => setActiveMode('conversation')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeMode === 'conversation'
                ? 'bg-white text-teal-900 shadow-xs'
                : 'text-teal-100 hover:text-white'
            }`}
          >
            المحادثة الذكية
          </button>
        </div>
      </div>

      {/* MODE 1: Pronunciation Drill */}
      {activeMode === 'drill' && (
        <div className="space-y-6">
          {/* Challenge Selector Pills */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {challenges.map((c, i) => (
              <button
                key={c.id}
                id={`drill-item-${i}`}
                onClick={() => handleSelectChallenge(i)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  currentChallengeIndex === i
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span>جملة #{i + 1}</span>
                <span className="opacity-70 text-[11px]">({c.targetSound})</span>
              </button>
            ))}
          </div>

          {/* Drill Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
            {/* Target Sentence Box */}
            <div className="p-6 rounded-2xl bg-gradient-to-b from-slate-50 to-teal-50/30 border border-teal-100 text-center space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-100 text-teal-800 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>التركيز الصوتي: {currentChallenge.phoneticFocus}</span>
              </div>

              <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight dir-ltr">
                "{currentChallenge.targetSentence}"
              </div>

              <div className="text-sm font-medium text-slate-600">
                المعنى: {currentChallenge.translationAr}
              </div>

              {/* Native Audio Preview Button */}
              <div className="pt-2">
                <button
                  id="listen-model-btn"
                  onClick={() => speakEnglish(currentChallenge.targetSentence)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-800 font-bold text-xs shadow-xs hover:border-teal-400 hover:bg-teal-50 transition-all cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-teal-600" />
                  <span>استمع إلى النطق النموذجي (Model Audio)</span>
                </button>
              </div>
            </div>

            {/* Phonetic Tip Box */}
            <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200 text-amber-900 text-xs flex items-start gap-3">
              <Lightbulb className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">إرشاد صوتي مهم: </span>
                <span>{currentChallenge.phoneticTipAr}</span>
              </div>
            </div>

            {/* Recording & Evaluation Section */}
            <div className="flex flex-col items-center justify-center p-6 space-y-4">
              <button
                id="record-pronounce-btn"
                onClick={toggleRecordingDrill}
                disabled={isEvaluating}
                className={`w-20 h-20 rounded-full flex items-center justify-center shadow-lg transition-all transform active:scale-95 cursor-pointer ${
                  isRecording
                    ? 'bg-rose-600 text-white animate-pulse ring-8 ring-rose-200'
                    : 'bg-gradient-to-tr from-teal-600 to-emerald-500 text-white hover:shadow-teal-500/25'
                }`}
                title={isRecording ? 'اضغط للإيقاف والتقييم' : 'اضغط للتحدث الآن'}
              >
                {isRecording ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
              </button>

              <div className="text-center space-y-1">
                <div className="text-sm font-bold text-slate-800">
                  {isRecording
                    ? 'جاري الاستماع لصوتك... تحدث الآن بالإنجليزية'
                    : isEvaluating
                    ? 'جاري تحليل وتقييم النطق عبر الذكاء الاصطناعي...'
                    : 'اضغط على الميكروفون وتحدث بالجملة أعلاه'}
                </div>
                <p className="text-xs text-slate-500">
                  {micSupported ? 'ميكروفون المتصفح جاهز ومُفعل' : 'تأكد من منح إذن الميكروفون للمتصفح'}
                </p>
              </div>

              {/* Transcription pill */}
              {spokenTranscript && (
                <div className="w-full max-w-md p-3 rounded-xl bg-slate-100 border border-slate-200 text-center">
                  <div className="text-[11px] text-slate-400 font-bold mb-1">ما سُمِع منك:</div>
                  <div className="text-base font-semibold text-slate-800 dir-ltr">
                    "{spokenTranscript}"
                  </div>
                </div>
              )}
            </div>

            {/* Evaluation Result Card */}
            {evalResult && (
              <div
                id="eval-result-card"
                className={`p-6 rounded-2xl border transition-all animate-in fade-in zoom-in-95 duration-200 ${
                  evalResult.score >= 70
                    ? 'bg-emerald-50/70 border-emerald-300'
                    : 'bg-amber-50/70 border-amber-300'
                }`}
              >
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-4">
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-16 h-16 rounded-2xl flex flex-col items-center justify-center font-black text-xl text-white shadow-sm ${
                        evalResult.score >= 85
                          ? 'bg-emerald-600'
                          : evalResult.score >= 70
                          ? 'bg-teal-600'
                          : 'bg-amber-600'
                      }`}
                    >
                      <span>{evalResult.score}%</span>
                      <span className="text-[9px] uppercase tracking-wider font-semibold opacity-90">الدقة</span>
                    </div>

                    <div>
                      <h4 className="text-lg font-black text-slate-900 flex items-center gap-1.5">
                        {evalResult.score >= 70 ? (
                          <>
                            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                            <span>نطق ممتاز ورائع! (+{evalResult.xpAwarded} XP)</span>
                          </>
                        ) : (
                          <>
                            <AlertCircle className="w-5 h-5 text-amber-600" />
                            <span>محاولة جيدة، بحاجة لمزيد من التدريب</span>
                          </>
                        )}
                      </h4>
                      <p className="text-xs text-slate-600 mt-1">{evalResult.feedback}</p>
                    </div>
                  </div>

                  <button
                    id="retry-drill-btn"
                    onClick={toggleRecordingDrill}
                    className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 flex items-center gap-1.5 shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>إعادة التسجيل</span>
                  </button>
                </div>

                {/* Phonetic Feedback Details */}
                {evalResult.phoneticTip && (
                  <div className="p-3 rounded-xl bg-white/80 border border-slate-200/80 text-xs text-slate-700 space-y-1">
                    <div className="font-bold text-teal-800 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>نصيحة المعلم الصوتي:</span>
                    </div>
                    <p>{evalResult.phoneticTip}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODE 2: AI Voice Conversation */}
      {activeMode === 'conversation' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col h-[560px] overflow-hidden">
          {/* Chat Header */}
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-teal-600 text-white font-bold flex items-center justify-center text-lg shadow-xs">
                CG
              </div>
              <div>
                <div className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                  <span>Coach Goal AI</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                </div>
                <div className="text-xs text-slate-500">محادثة حية حول: {unitTitle}</div>
              </div>
            </div>

            {/* Auto speak toggle */}
            <button
              id="toggle-auto-speak"
              onClick={() => setAutoSpeakAI(!autoSpeakAI)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors border ${
                autoSpeakAI
                  ? 'bg-teal-50 border-teal-200 text-teal-700'
                  : 'bg-slate-100 border-slate-200 text-slate-500'
              }`}
              title="قراءة ردود الذكاء الاصطناعي صوتياً"
            >
              {autoSpeakAI ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{autoSpeakAI ? 'النطق الصوتي مفعّل' : 'صامت'}</span>
            </button>
          </div>

          {/* Messages Feed */}
          <div ref={chatScrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
            {chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-[85%] ${
                  msg.role === 'user' ? 'ms-auto flex-row-reverse' : ''
                }`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-full bg-teal-600 text-white font-bold flex items-center justify-center text-xs shrink-0 mt-1">
                    AI
                  </div>
                )}

                <div className="space-y-1">
                  <div
                    className={`p-4 rounded-2xl text-sm shadow-xs ${
                      msg.role === 'user'
                        ? 'bg-teal-600 text-white rounded-tr-xs'
                        : 'bg-white border border-slate-200 text-slate-800 rounded-tl-xs'
                    }`}
                  >
                    <p className="dir-ltr text-left leading-relaxed">{msg.content}</p>

                    {/* Pronounce Assistant Message Button */}
                    {msg.role === 'assistant' && (
                      <button
                        onClick={() => speakEnglish(msg.content)}
                        className="mt-2 text-xs text-teal-600 hover:text-teal-700 font-semibold flex items-center gap-1 transition-colors"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>استمع للرد</span>
                      </button>
                    )}
                  </div>

                  {/* Corrections Note if available */}
                  {msg.corrections && (
                    <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                      <span className="font-bold">ملاحظة لغوية: </span>
                      <span>{msg.corrections}</span>
                    </div>
                  )}

                  {/* Follow-up suggestion */}
                  {msg.followUp && (
                    <div className="text-[11px] text-slate-500 flex items-center gap-1 px-1">
                      <Sparkles className="w-3 h-3 text-teal-600" />
                      <span>سؤال المتابعة: {msg.followUp}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isChatSending && (
              <div className="flex gap-3 max-w-[80%] items-center text-slate-500 text-xs p-2">
                <div className="w-6 h-6 rounded-full bg-teal-100 flex items-center justify-center text-teal-600 animate-spin">
                  ⏳
                </div>
                <span>Coach Goal يفكر في الرد المناسب...</span>
              </div>
            )}
          </div>

          {/* Chat Input Bar */}
          <div className="p-3 border-t border-slate-200 bg-white">
            <div className="flex items-center gap-2">
              <button
                id="chat-mic-btn"
                onClick={toggleRecordingChat}
                className={`p-3 rounded-xl transition-all cursor-pointer ${
                  isChatRecording
                    ? 'bg-rose-600 text-white animate-pulse'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
                title={isChatRecording ? 'إيقاف التسجيل' : 'تحدث بالصوت'}
              >
                <Mic className="w-5 h-5" />
              </button>

              <input
                id="chat-text-input"
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSendMessage();
                }}
                placeholder="اكتب ردك باللغة الإنجليزية أو اضغط الميكروفون للتحدث..."
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-hidden focus:border-teal-600 text-sm dir-ltr text-left"
              />

              <button
                id="chat-send-btn"
                onClick={() => handleSendMessage()}
                disabled={!inputMessage.trim() || isChatSending}
                className={`p-3 rounded-xl transition-all ${
                  inputMessage.trim() && !isChatSending
                    ? 'bg-teal-600 text-white hover:bg-teal-700 cursor-pointer'
                    : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
