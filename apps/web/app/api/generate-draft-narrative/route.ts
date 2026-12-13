import { NextRequest, NextResponse } from 'next/server';
import { requireAuthenticatedUser } from '../../../lib/admin-auth';
import { checkRateLimit, getClientIp } from '../../../lib/rate-limiter';
import {
  ApplicationDraftState,
  GeneratedQuestionAnswer,
} from '../../../lib/application-draft-schema';
import {
  DraftNarrativeOutputLanguage,
  buildDraftNarrativePrompt,
  resolveNarrativeQuestions,
} from '../../../lib/draft-narrative-prompt';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const authCheck = await requireAuthenticatedUser();
    if (authCheck.response) {
      return NextResponse.json(
        { error: 'Yapay zeka ile başvuru anlatısı üretmek için lütfen hesabınıza giriş yapınız.' },
        { status: 401 },
      );
    }
    const rateCheck = checkRateLimit(`draft-ai:${authCheck.userId}:${getClientIp(req)}`, 12, 5 * 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: 'Kısa sürede çok fazla yapay zeka isteği gönderdiniz. Lütfen birkaç dakika bekleyip tekrar deneyiniz.' },
        { status: 429 },
      );
    }

    const body = await req.json();
    const { draft, schoolProfile, questionId, outputLanguage } = body as {
      draft: ApplicationDraftState;
      schoolProfile?: any;
      questionId?: string;
      outputLanguage?: DraftNarrativeOutputLanguage;
    };

    if (!draft) {
      return NextResponse.json(
        { error: 'Başvuru taslak verisi bulunamadı.' },
        { status: 400 },
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    const project = (process.env.VERTEX_AI_PROJECT || '').trim();
    const location = process.env.VERTEX_AI_LOCATION || 'us-central1';
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

    if (!apiKey) {
      return NextResponse.json(
        { error: 'Google Cloud Gemini API anahtarı (.env.local) bulunamadı.' },
        { status: 500 },
      );
    }

    const sectorCode =
      draft.formType === 'KA151' ||
      draft.formType === 'KA152' ||
      draft.formType === 'KA153' ||
      draft.formType === 'KA154'
        ? 'YOU'
        : draft.context?.sectorCode || 'VET';
    const resolvedOutputLanguage: DraftNarrativeOutputLanguage =
      outputLanguage === 'tr' || outputLanguage === 'en'
        ? outputLanguage
        : (sectorCode === 'SCH' || sectorCode === 'ADU' || sectorCode === 'YOU') &&
            draft.context?.applicationLanguage === 'tr'
          ? 'tr'
          : 'en';

    const questionsToProcess: GeneratedQuestionAnswer[] = resolveNarrativeQuestions(draft);

    const filteredQuestions = questionId
      ? questionsToProcess.filter((q) => q.id === questionId)
      : questionsToProcess;

    if (filteredQuestions.length === 0) {
      return NextResponse.json(
        { error: 'İşlenecek geçerli soru bulunamadı.' },
        { status: 400 },
      );
    }

    // Helper: Clean and parse JSON safely
    const cleanAndParseJson = (raw: string): Array<{ id: string; answer: string }> => {
      let s = raw.trim();
      if (s.startsWith('```json')) {
        s = s.replace(/^```json\s*/i, '').replace(/\s*```$/, '');
      } else if (s.startsWith('```')) {
        s = s.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }
      s = s.trim();

      const stripMarkdownStyles = (text: string): string => {
        if (!text) return '';
        return text
          .replace(/\*\*(.*?)\*\*/g, '$1')
          .replace(/\*(.*?)\*/g, '$1')
          .replace(/__(.*?)__/g, '$1')
          .replace(/^#{1,6}\s+/gm, '')
          .trim();
      };

      // 1. Direct parse
      try {
        const parsed = JSON.parse(s);
        if (Array.isArray(parsed)) {
          return parsed.map((p) => ({ ...p, answer: stripMarkdownStyles(p.answer) }));
        }
        if (parsed && typeof parsed === 'object' && parsed.id && parsed.answer) {
          return [{ id: parsed.id, answer: stripMarkdownStyles(parsed.answer) }];
        }
      } catch (e1) {
        // 2. Fix unescaped control characters (newlines/tabs inside strings)
        try {
          const sanitized = s.replace(/[\u0000-\u001F]+/g, (match) => {
            if (match === '\n') return '\\n';
            if (match === '\r') return '\\r';
            if (match === '\t') return '\\t';
            return '';
          });
          const parsed = JSON.parse(sanitized);
          if (Array.isArray(parsed)) {
            return parsed.map((p) => ({ ...p, answer: stripMarkdownStyles(p.answer) }));
          }
        } catch (e2) {
          // 3. Fallback: regex extraction of { id, answer } pairs
          const extracted: Array<{ id: string; answer: string }> = [];
          const objRegex = /\{\s*"id"\s*:\s*"([^"]+)"\s*,\s*"answer"\s*:\s*"([\s\S]*?)(?="\s*\}\s*(?:,|$|\]))/g;
          let m;
          while ((m = objRegex.exec(s)) !== null) {
            extracted.push({
              id: m[1],
              answer: stripMarkdownStyles(m[2].replace(/\\n/g, '\n').replace(/\\"/g, '"')),
            });
          }
          if (extracted.length > 0) return extracted;
          throw e1;
        }
      }
      return [];
    };

    // Helper to call Vertex AI for a specific batch of questions (max 3 at a time to prevent token overflow)
    const callVertexForBatch = async (batchQuestions: GeneratedQuestionAnswer[]): Promise<Array<{ id: string; answer: string }>> => {
      const promptSystem = buildDraftNarrativePrompt({
        draft,
        schoolProfile,
        batchQuestions,
        outputLanguage: resolvedOutputLanguage,
      });

      const isGoogleAiStudioKey = apiKey.startsWith('AIza') || apiKey.startsWith('AQ.');

      const requestPayload = {
        contents: [
          {
            role: 'user',
            parts: [{ text: promptSystem }],
          },
        ],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 8192,
          responseMimeType: 'application/json',
        },
      };

      let aiResponse: Response;

      if (isGoogleAiStudioKey || !project) {
        // Direct Google AI Studio call
        const aiStudioUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        aiResponse = await fetch(aiStudioUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestPayload),
        });

        // Fallback model if preview model name isn't found
        if (!aiResponse.ok && model !== 'gemini-2.0-flash') {
          const fallbackUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
          const fallbackRes = await fetch(fallbackUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestPayload),
          });
          if (fallbackRes.ok) {
            aiResponse = fallbackRes;
          }
        }
      } else {
        // Vertex AI endpoint (Google Cloud project)
        const vertexUrl = `https://${location}-aiplatform.googleapis.com/v1beta1/projects/${project}/locations/${location}/publishers/google/models/${model}:generateContent?key=${apiKey}`;
        aiResponse = await fetch(vertexUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestPayload),
        });
      }

      if (!aiResponse.ok) {
        const errBody = await aiResponse.text();
        console.error('Gemini API error response:', aiResponse.status, errBody);
        throw new Error(`Gemini API hatası (${aiResponse.status}): ${errBody.slice(0, 150)}`);
      }

      const vertexData = await aiResponse.json();
      const candidateText = vertexData?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      if (!candidateText) {
        throw new Error('Yapay zeka modelinden boş yanıt döndü.');
      }

      return cleanAndParseJson(candidateText);
    };

    // Process questions in batches of maximum 3 concurrently using Promise.all for fast completion
    const batchSize = 3;
    const batches: GeneratedQuestionAnswer[][] = [];
    for (let i = 0; i < filteredQuestions.length; i += batchSize) {
      batches.push(filteredQuestions.slice(i, i + batchSize));
    }

    const batchResultsArray = await Promise.all(
      batches.map(async (batch, idx) => {
        try {
          return await callVertexForBatch(batch);
        } catch (batchErr: any) {
          console.error(`Batch generation error for chunk ${idx}:`, batchErr);
          // If batch fails, fallback to individual questions in this batch
          const fallbackResults: Array<{ id: string; answer: string }> = [];
          for (const singleQ of batch) {
            try {
              const singleResult = await callVertexForBatch([singleQ]);
              fallbackResults.push(...singleResult);
            } catch (singleErr) {
              console.error(`Single question fallback error for ${singleQ.id}:`, singleErr);
            }
          }
          return fallbackResults;
        }
      }),
    );

    const allParsedResults = batchResultsArray.flat();

    if (allParsedResults.length === 0) {
      return NextResponse.json(
        { error: 'Yapay zeka yanıtı geçerli JSON formatına dönüştürülemedi.' },
        { status: 500 },
      );
    }

    // Merge answers into questions structure
    const updatedAnswers: GeneratedQuestionAnswer[] = questionsToProcess.map((item) => {
      const match = allParsedResults.find((p) => p.id === item.id);
      if (match && match.answer) {
        return {
          ...item,
          answer: match.answer.trim(),
          lastGeneratedAt: new Date().toISOString(),
        };
      }
      // If generating single question, preserve existing from draft if available
      const existing = draft.generatedAnswers?.find((ea) => ea.id === item.id);
      return existing || item;
    });

    return NextResponse.json({
      success: true,
      sectorCode,
      outputLanguage: resolvedOutputLanguage,
      answers: updatedAnswers,
      ...(questionId
        ? { narrative: updatedAnswers.find((a) => a.id === questionId)?.answer || '' }
        : {}),
    });
  } catch (error: any) {
    console.error('Error generating draft narrative:', error);
    return NextResponse.json(
      { error: error?.message || 'Bilinmeyen bir sunucu hatası oluştu.' },
      { status: 500 },
    );
  }
}
