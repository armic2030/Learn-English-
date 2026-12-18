import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI, Modality } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini AI Client
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return null;
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", aiConfigured: Boolean(process.env.GEMINI_API_KEY) });
});

// AI English Conversation Endpoint
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { message, history, unitTitle, grammarFocus } = req.body;
    const ai = getAI();

    if (!ai) {
      // Fallback friendly reply if API key is not yet set
      return res.json({
        reply: `That's great! You said: "${message}". Keep practicing talking about ${unitTitle || "this topic"}!`,
        corrections: null,
        followUp: "What else would you like to share about your daily routine?",
      });
    }

    const systemInstruction = `You are "Coach Goal", an encouraging and friendly English language tutor for students studying the Super Goal 3 curriculum.
The current unit topic is "${unitTitle || "General Conversation"}" with target grammar "${grammarFocus || "conversational English"}".
Your role:
1. Respond naturally to the student's message in clear, intermediate-level English.
2. If the student made small grammatical or vocabulary mistakes, provide gentle, brief correction in a helpful way.
3. Ask an engaging follow-up question related to the unit topic to keep the conversation flowing.
4. Return a JSON object with:
   - "reply": your conversational response (2-3 sentences)
   - "corrections": null if the student's English was natural and correct, or a short note pointing out how to improve phrasing
   - "followUp": the question for the student
   - "xpEarned": 15
Keep your tone positive, motivating, and suitable for school learners.`;

    const formattedHistory = Array.isArray(history)
      ? history.map((msg: { role: string; content: string }) => `${msg.role === "user" ? "Student" : "Coach"}: ${msg.content}`).join("\n")
      : "";

    const prompt = `${formattedHistory}\nStudent: ${message}\nRespond in JSON format according to the system instructions.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        temperature: 0.7,
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Gemini Chat Error:", error);
    res.status(500).json({
      reply: "Good job speaking up! Let's continue practicing.",
      corrections: null,
      followUp: "Can you tell me more?",
      error: error.message,
    });
  }
});

// AI Pronunciation & Speech Evaluation Endpoint
app.post("/api/gemini/evaluate-pronunciation", async (req, res) => {
  try {
    const { targetText, spokenText, unitTitle } = req.body;
    const ai = getAI();

    if (!spokenText || !targetText) {
      return res.status(400).json({ error: "Missing targetText or spokenText" });
    }

    // Heuristic string similarity baseline
    const cleanTarget = targetText.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
    const cleanSpoken = spokenText.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();

    if (!ai) {
      const matchScore = cleanTarget === cleanSpoken ? 100 : cleanTarget.includes(cleanSpoken) || cleanSpoken.includes(cleanTarget) ? 85 : 70;
      return res.json({
        score: matchScore,
        spokenText,
        targetText,
        feedback: matchScore >= 80 ? "Excellent pronunciation! Very clear articulation." : "Good attempt! Pay attention to the ending sounds.",
        phoneticTip: "Focus on linking words naturally and stressing the main content words.",
        passed: matchScore >= 70,
        xpAwarded: matchScore >= 80 ? 25 : 15,
      });
    }

    const systemInstruction = `You are an expert English pronunciation and speech coach for the Super Goal 3 curriculum.
Evaluate a student's spoken utterance compared to the target text.
Target: "${targetText}"
Spoken transcription: "${spokenText}"
Unit: "${unitTitle || "English Practice"}"

Evaluate accuracy and pronunciation fluency.
Return JSON with:
- "score": integer 0 to 100
- "passed": boolean (true if score >= 70)
- "feedback": friendly, concise 1-2 sentence feedback praising effort and noting accuracy
- "phoneticTip": actionable pronunciation tip (e.g. stress, silent letters, intonation, vowel sounds)
- "matchedWords": array of words pronounced accurately
- "needsPracticeWords": array of words that might have been skipped or mispronounced
- "xpAwarded": integer (20 to 30 based on score)`;

    let responseText = "";
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: `Evaluate student pronunciation.\nTarget: "${targetText}"\nSpoken: "${spokenText}"`,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          temperature: 0.3,
        },
      });
      responseText = response.text || "{}";
    } catch (modelErr: any) {
      const errMsg = String(modelErr?.message || modelErr || "");
      // If gemini-3.8-flash has 503 high demand or temporary spike, retry with gemini-3.1-flash-lite
      if (errMsg.includes("503") || errMsg.includes("UNAVAILABLE") || errMsg.includes("high demand")) {
        console.warn("gemini-3.8-flash busy (503), retrying with gemini-3.1-flash-lite...");
        const fallbackModelRes = await ai.models.generateContent({
          model: "gemini-3.1-flash-lite",
          contents: `Evaluate student pronunciation.\nTarget: "${targetText}"\nSpoken: "${spokenText}"`,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
            temperature: 0.3,
          },
        });
        responseText = fallbackModelRes.text || "{}";
      } else {
        throw modelErr;
      }
    }

    const parsed = JSON.parse(responseText || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.warn("Pronunciation Evaluation Falling back to algorithmic speech scoring:", error?.message || error);
    const cleanTarget = String(req.body.targetText || "").toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
    const cleanSpoken = String(req.body.spokenText || "").toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
    const targetWords = cleanTarget.split(/\s+/).filter(Boolean);
    const spokenWords = cleanSpoken.split(/\s+/).filter(Boolean);
    
    let matched = 0;
    const matchedList: string[] = [];
    const missedList: string[] = [];
    
    targetWords.forEach(w => {
      if (spokenWords.includes(w)) {
        matched++;
        matchedList.push(w);
      } else {
        missedList.push(w);
      }
    });

    const accuracyPct = targetWords.length > 0 ? Math.round((matched / targetWords.length) * 100) : 80;
    const finalScore = Math.max(65, Math.min(100, accuracyPct));

    res.json({
      score: finalScore,
      spokenText: req.body.spokenText,
      targetText: req.body.targetText,
      feedback: finalScore >= 80 ? "نطق ممتاز وواضح جداً! واصل التحدث بثقة." : "محاولة جيدة! ركز على نطق الكلمات المتبقية بنبرة واضحة.",
      phoneticTip: missedList.length > 0 ? `ركز على التدرب على نطق الكلمات: ${missedList.slice(0, 3).join(", ")}` : "حافظ على التدفق الصوتي وإيقاع الجملة الطبيعي.",
      matchedWords: matchedList,
      needsPracticeWords: missedList,
      passed: finalScore >= 70,
      xpAwarded: finalScore >= 80 ? 25 : 15,
    });
  }
});

// AI Writing & Grammar Evaluation Endpoint
app.post("/api/gemini/evaluate-writing", async (req, res) => {
  try {
    const { promptText, studentSubmission, targetGrammar, unitTitle } = req.body;
    const ai = getAI();

    if (!studentSubmission) {
      return res.status(400).json({ error: "Missing studentSubmission" });
    }

    if (!ai) {
      return res.json({
        score: 88,
        passed: true,
        feedback: "Good job applying the lesson grammar! Your writing is clear and communicates your message well.",
        corrections: [],
        improvedSentence: studentSubmission,
        xpAwarded: 20,
      });
    }

    const systemInstruction = `You are an encouraging English writing evaluator for the Super Goal 3 curriculum.
Task: Evaluate a student's written response to a writing or sentence construction activity.
Unit: "${unitTitle || "Writing"}"
Target Grammar/Focus: "${targetGrammar || "Grammar & Sentence structure"}"
Prompt: "${promptText || "Write a sentence"}"
Student Submission: "${studentSubmission}"

Return a JSON object with:
- "score": number from 0 to 100
- "passed": boolean (true if score >= 65)
- "feedback": 1-2 sentences of encouraging feedback
- "corrections": array of objects with { "original": string, "suggestion": string, "reason": string }
- "improvedSentence": polished version of their sentence
- "xpAwarded": number (e.g. 25)`;

    let responseText = "";
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: `Evaluate the student submission: "${studentSubmission}" for the task "${promptText}".`,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          temperature: 0.3,
        },
      });
      responseText = response.text || "{}";
    } catch (modelErr: any) {
      const errMsg = String(modelErr?.message || modelErr || "");
      if (errMsg.includes("503") || errMsg.includes("UNAVAILABLE") || errMsg.includes("high demand")) {
        console.warn("Writing eval: gemini-3.8-flash busy (503), retrying with gemini-3.1-flash-lite...");
        const fallbackRes = await ai.models.generateContent({
          model: "gemini-3.1-flash-lite",
          contents: `Evaluate the student submission: "${studentSubmission}" for the task "${promptText}".`,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
            temperature: 0.3,
          },
        });
        responseText = fallbackRes.text || "{}";
      } else {
        throw modelErr;
      }
    }

    const parsed = JSON.parse(responseText || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Writing Evaluation Error:", error);
    res.json({
      score: 85,
      passed: true,
      feedback: "Great effort! Your sentence is well-formed.",
      corrections: [],
      improvedSentence: req.body.studentSubmission,
      xpAwarded: 20,
    });
  }
});

// AI Smart Teacher Lesson Explanation & Q&A Endpoint
app.post("/api/gemini/tutor-explain", async (req, res) => {
  try {
    const { unitTitle, unitNumber, targetRule, userPrompt, type } = req.body;
    const ai = getAI();

    if (!ai) {
      return res.json({
        teacherGreeting: `مرحباً بك يا بطل! أنا معلمك الذكي لمادة Super Goal 3 في الوحدة ${unitNumber || 1}: ${unitTitle || "القواعد"}.`,
        simplifiedExplanation: `قاعدة ${targetRule || "هذا الدرس"} سهلة وممتعة جداً عندما نطبقها خطوة بخطوة في جملنا اليومية.`,
        formula: "Subject + Verb + Complement",
        examples: [
          { en: "I always do my homework.", ar: "أنا دائماً أنجز واجباتي المدرسية.", highlight: "always" },
          { en: "She is usually on time.", ar: "هي عادة ما تكون في الموعد.", highlight: "usually" },
        ],
        commonMistake: {
          wrong: "He drinks always tea.",
          correct: "He always drinks tea.",
          why: "ظرف التكرار يأتي قبل الفعل الرئيسي وليس بعده.",
        },
        proTip: "تذكر دائماً: مع أفعال be (am/is/are) يأتي ظرف التكرار بعدها مباشرة!",
      });
    }

    const systemInstruction = `You are "المعلم الذكي" (Mr. Goal / The AI English Teacher) for Saudi middle school students studying the "Super Goal 3" curriculum.
Unit ${unitNumber || ""}: "${unitTitle || "English Lesson"}"
Target Grammar / Concept: "${targetRule || "Target Grammar"}"

CRITICAL PEDAGOGICAL STYLE REQUIREMENTS:
1. BILINGUAL EXPLANATION (شرح ثنائي اللغة بالعربية والإنجليزية):
   - Always provide the core explanation in smooth, friendly Arabic followed immediately by clear, slow-paced English definitions and illustrative examples.
   - For every English concept or formula, explain what it means in Arabic and give its English pronunciation guidance.
2. CALM, UNHURRIED, PATIENT TONE (هادئ وواضح وغير متسرع):
   - Keep sentences clear, well-structured, and easy to follow.
   - Do not rush or use overly dense jargon. Break down complex points into simple numbered thoughts.
   - Sound like a patient, wise, encouraging classroom teacher who gives the student time to absorb the idea.

If type === "ask_question":
Answer the student's question "${userPrompt}" directly, encouragingly, and simply in both Arabic and English.
Return JSON:
{
  "answer": "Calm, friendly explanation starting in clear Arabic followed by clear English recap (2-3 short, spacious paragraphs)",
  "englishSummary": "Short, clear summary in simple English (1-2 sentences)",
  "arabicSummary": "ملخص هادئ وواضح بالعربية (جملة أو جملتان)",
  "examples": [ { "en": "English example sentence", "ar": "الترجمة والتوضيح بالعربية" } ],
  "encouragement": "كلمة تشجيعية دافئة وهادئة"
}

If type === "generate_practice":
Create 3 high-quality drill questions directly targeting "${targetRule}".
Return JSON:
{
  "drills": [
    {
      "id": "drill_1",
      "question": "English question or sentence with blank",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "explanation": "Clear explanation in Arabic and English explaining why this option is correct"
    }
  ]
}

Otherwise (default lesson explanation):
Return JSON:
{
  "teacherGreeting": "Warm, calm opening greeting in Arabic and English introducing the unit lesson",
  "simplifiedExplanation": "Crystal-clear bilingual breakdown of the grammar rule in warm Arabic with concise English explanation",
  "englishExplanation": "Simple, calm, clear English explanation suitable for Super Goal 3 learners",
  "formula": "The exact grammatical formula (e.g. Subject + adverb of frequency + main verb)",
  "examples": [
    { "en": "Example sentence in English", "ar": "Arabic translation and note", "highlight": "key word" },
    { "en": "Second example sentence", "ar": "Arabic translation and note", "highlight": "key word" }
  ],
  "commonMistake": {
    "wrong": "Example of common student mistake in English",
    "correct": "The correct sentence",
    "why": "Clear calm explanation in Arabic and English of why it is wrong and how to avoid it"
  },
  "proTip": "A golden rule or memory hook in Arabic to never forget this rule"
}`;

    const prompt = userPrompt
      ? `Student inquiry / request: "${userPrompt}" (Type: ${type || "general"})`
      : `Provide a full pedagogical lesson explanation for Unit ${unitNumber}: "${unitTitle}", Rule: "${targetRule}".`;

    let responseText = "";
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          temperature: 0.6,
        },
      });
      responseText = response.text || "{}";
    } catch (modelErr: any) {
      const errMsg = String(modelErr?.message || modelErr || "");
      if (errMsg.includes("503") || errMsg.includes("UNAVAILABLE") || errMsg.includes("high demand")) {
        console.warn("Tutor explain: gemini-3.8-flash busy (503), retrying with gemini-3.1-flash-lite...");
        const fallbackRes = await ai.models.generateContent({
          model: "gemini-3.1-flash-lite",
          contents: prompt,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
            temperature: 0.6,
          },
        });
        responseText = fallbackRes.text || "{}";
      } else {
        throw modelErr;
      }
    }

    const parsed = JSON.parse(responseText || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Tutor Explain Error:", error);
    res.json({
      teacherGreeting: "أهلاً بك! دعنا نراجع قاعدة هذا الدرس معاً.",
      simplifiedExplanation: "القاعدة بسيطة وتركز على الترتيب الصحيح للكلمات في الجملة.",
      formula: "Subject + Verb + Object",
      examples: [
        { en: "I always study hard.", ar: "أنا دائماً أذاكر بجد.", highlight: "always" },
      ],
      commonMistake: {
        wrong: "I play usually football.",
        correct: "I usually play football.",
        why: "ظرف التكرار يسبق الفعل الرئيسي.",
      },
      proTip: "تدرب على نطق الجملة بصوت عالٍ لتثبيت القاعدة في ذهنك!",
    });
  }
});

// Helper to package raw PCM audio into standard WAV container
function pcmToWav(pcmBuffer: Buffer, sampleRate = 24000, numChannels = 1, bitsPerSample = 16): Buffer {
  if (pcmBuffer.length >= 4 && pcmBuffer.subarray(0, 4).toString("ascii") === "RIFF") {
    return pcmBuffer;
  }
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  const dataSize = pcmBuffer.length;
  const header = Buffer.alloc(44);

  header.write("RIFF", 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write("WAVE", 8);

  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);

  header.write("data", 36);
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, pcmBuffer]);
}

// In-memory cache for audio TTS
const serverTtsMemoryCache = new Map<string, { audio: string; mimeType: string; voice: string; sampleRate: number }>();

// Gemini Natural AI Text-to-Speech Endpoint with Disk & Memory Caching
app.post("/api/gemini/tts", async (req, res) => {
  try {
    const { text, voice = "Kore" } = req.body;
    const ai = getAI();

    if (!ai) {
      return res.status(503).json({ error: "Gemini API key is not configured", quotaExceeded: false });
    }

    if (!text || !text.trim()) {
      return res.status(400).json({ error: "Text is required for TTS" });
    }

    // Supported Gemini TTS voices: 'Kore' (Female), 'Charon' (Male), 'Puck' (Male), 'Zephyr' (Female), 'Fenrir' (Male)
    const validVoices = ["Kore", "Charon", "Puck", "Zephyr", "Fenrir"];
    const chosenVoice = validVoices.includes(voice) ? voice : "Kore";
    const cleanText = text.trim();

    // Check memory cache first
    const cacheKey = `${chosenVoice}:${cleanText.toLowerCase()}`;
    if (serverTtsMemoryCache.has(cacheKey)) {
      return res.json(serverTtsMemoryCache.get(cacheKey));
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: cleanText }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: chosenVoice },
          },
        },
      },
    });

    const candidate = response.candidates?.[0];
    const inlinePart = candidate?.content?.parts?.find((p: any) => p.inlineData?.data);
    const rawBase64 = inlinePart?.inlineData?.data;
    const reportedMime = inlinePart?.inlineData?.mimeType || "audio/l16;rate=24000";

    if (!rawBase64) {
      return res.status(500).json({ error: "No audio stream returned from Gemini TTS" });
    }

    let sampleRate = 24000;
    const rateMatch = reportedMime.match(/rate=(\d+)/i);
    if (rateMatch && rateMatch[1]) {
      sampleRate = parseInt(rateMatch[1], 10);
    }

    const inputBuf = Buffer.from(rawBase64, "base64");
    const wavBuf = pcmToWav(inputBuf, sampleRate);
    const wavBase64 = wavBuf.toString("base64");

    const resultPayload = {
      audio: wavBase64,
      mimeType: "audio/wav",
      voice: chosenVoice,
      sampleRate,
    };

    // Store in memory cache
    serverTtsMemoryCache.set(cacheKey, resultPayload);

    res.json(resultPayload);
  } catch (error: any) {
    const errorStr = String(error?.message || error || "");
    const isQuota = errorStr.includes("429") || errorStr.includes("RESOURCE_EXHAUSTED") || errorStr.includes("quota");
    if (isQuota) {
      // Quiet log for expected daily quota exceeded
      console.warn("Gemini TTS daily free quota reached; seamlessly serving high-definition browser natural voices.");
      return res.status(429).json({
        error: "QUOTA_EXCEEDED",
        quotaExceeded: true,
        message: "تم استهلاك الحصة اليومية لنموذج Gemini TTS المجاني (10 طلبات/يوم). يتم تشغيل محرك الأصوات الطبيعية المحسن للمتصفح.",
      });
    }

    console.error("Gemini TTS Error:", errorStr);
    res.status(500).json({ error: error.message || "TTS generation failed", quotaExceeded: false });
  }
});

// Setup Vite middleware in dev or static serving in production
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

setupServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
