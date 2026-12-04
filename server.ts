import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { GoogleGenAI } from '@google/genai';
import {
  buildSystemInstruction,
  buildLessonUserPrompt,
  buildCorrectionUserPrompt,
  stripMarkdownCodeFence,
  validateLessonMarkdown,
  type GenerateLessonRequest,
} from './src/services/lessonPlanPromptEngine';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '5mb' }));

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

interface GeminiCallResult {
  text: string;
  modelUsed: string;
}

async function callGeminiMarkdown(
  ai: GoogleGenAI,
  systemInstruction: string,
  userPrompt: string
): Promise<GeminiCallResult> {
  // Ưu tiên model hỗ trợ trực tiếp temperature: 0.3; chỉ dự phòng gemini-4-hydrogen (không truyền temperature) nếu quá tải/404.
  const candidates: Array<{ model: string; supportsTemperature: boolean }> = [
    { model: 'gemini-2.5-flash', supportsTemperature: true },
    { model: 'gemini-3.1-flash-lite', supportsTemperature: true },
    { model: 'gemini-4-hydrogen', supportsTemperature: false },
  ];

  let lastError: any = null;

  for (const candidate of candidates) {
    try {
      const config: Record<string, any> = {
        systemInstruction,
      };
      if (candidate.supportsTemperature) {
        config.temperature = 0.3;
      }

      const response = await ai.models.generateContent({
        model: candidate.model,
        contents: userPrompt,
        config,
      });

      const text = stripMarkdownCodeFence(response.text || '');
      if (text) {
        return { text, modelUsed: candidate.model };
      }
    } catch (err: any) {
      lastError = err;
      const status = err?.status || err?.code || err?.error?.code;
      const msg = String(err?.message || err);

      // Nếu lỗi API key không hợp lệ hoặc không có quyền -> dừng ngay để báo rõ người dùng
      if (
        status === 401 ||
        status === 403 ||
        msg.includes('API_KEY_INVALID') ||
        msg.includes('PERMISSION_DENIED')
      ) {
        throw err;
      }

      console.warn(
        `[Gemini] Model ${candidate.model} gặp lỗi (${status || 'unknown'}): ${msg}. Thử model dự phòng...`
      );
      continue;
    }
  }

  throw lastError || new Error('Không nhận được phản hồi từ Gemini API.');
}

app.post('/api/generate-lesson', async (req, res) => {
  try {
    const body = req.body as Partial<GenerateLessonRequest>;

    if (!body?.lessonName || !body.lessonName.trim()) {
      return res.status(400).json({
        error: 'Vui lòng nhập Tên bài trước khi soạn giáo án.',
      });
    }

    const ai = createGeminiClient();
    if (!ai) {
      return res.status(500).json({
        error:
          'Chưa cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra khóa API trong phần Settings > Secrets.',
      });
    }

    const payload: GenerateLessonRequest = {
      ageId: (body.ageId as any) || '4-5-tuoi',
      fieldId: (body.fieldId as any) || 'ngon-ngu',
      activityId: body.activityId || '',
      lessonName: body.lessonName.trim(),
      theme: (body.theme || '').trim(),
      duration: (body.duration || '').trim(),
      workContent: (body.workContent || '').trim(),
      targetYccd: (body.targetYccd || '').trim(),
    };

    const systemInstruction = buildSystemInstruction();
    const { prompt, age, field, activity } = buildLessonUserPrompt(payload);

    // Lần gọi 1
    const firstCall = await callGeminiMarkdown(ai, systemInstruction, prompt);
    let finalMarkdown = firstCall.text;
    let finalValidation = validateLessonMarkdown(finalMarkdown, activity, payload);
    let retried = false;

    // Kiểm tra sau khi sinh: nếu thiếu đề mục hoặc dính từ cấm -> tự động gọi lại đúng 1 lần với yêu cầu sửa
    if (!finalValidation.valid) {
      retried = true;
      console.log(
        `[Validation] Lần 1 còn ${finalValidation.errors.length} lỗi -> Tự gọi lại Gemini để sửa:`,
        finalValidation.errors
      );
      try {
        const correctionPrompt = buildCorrectionUserPrompt(
          finalMarkdown,
          finalValidation.errors,
          activity
        );
        const secondCall = await callGeminiMarkdown(
          ai,
          systemInstruction,
          correctionPrompt
        );
        const secondValidation = validateLessonMarkdown(
          secondCall.text,
          activity,
          payload
        );

        // Giữ bản tốt hơn (ít lỗi hơn hoặc đạt chuẩn hoàn toàn)
        if (
          secondValidation.valid ||
          secondValidation.errors.length <= finalValidation.errors.length
        ) {
          finalMarkdown = secondCall.text;
          finalValidation = secondValidation;
        }
      } catch (retryErr: any) {
        console.warn('[Validation] Lần gọi sửa tự động thất bại:', retryErr?.message || retryErr);
      }
    }

    return res.json({
      markdown: finalMarkdown,
      validation: finalValidation,
      retried,
      meta: {
        ageId: age.id,
        ageLabel: age.label,
        fieldId: field.id,
        fieldLabel: field.label,
        activityId: activity.id,
        activityLabel: activity.label,
        lessonName: payload.lessonName,
        theme: payload.theme,
        duration: payload.duration || age.defaultDuration,
        expectedSteps: activity.steps.length,
        createdAt: new Date().toISOString(),
      },
    });
  } catch (err: any) {
    const status = err?.status || err?.code || err?.error?.code;
    const msg = String(err?.message || err);

    if (
      status === 401 ||
      status === 403 ||
      msg.includes('API_KEY_INVALID') ||
      msg.includes('PERMISSION_DENIED')
    ) {
      return res.status(403).json({
        error:
          'Khóa Gemini API chưa hợp lệ hoặc bị từ chối quyền truy cập. Vui lòng kiểm tra lại trong Settings > Secrets.',
      });
    }

    if (status === 429 || msg.includes('RESOURCE_EXHAUSTED')) {
      return res.status(429).json({
        error:
          'Hệ thống AI đang hết hạn mức hoặc quá tải tạm thời. Vui lòng đợi vài giây rồi thử lại.',
      });
    }

    console.error('[Server] Lỗi /api/generate-lesson:', err);
    return res.status(500).json({
      error: 'Không thể soạn giáo án lúc này. Vui lòng thử lại sau ít giây.',
    });
  }
});

async function startServer() {
  const isRunningFromDist =
    typeof __dirname !== 'undefined' && fs.existsSync(path.join(__dirname, 'index.html'));
  const isProduction = process.env.NODE_ENV === 'production' || isRunningFromDist;
  const distPath = isRunningFromDist ? __dirname : path.join(process.cwd(), 'dist');

  if (isProduction && fs.existsSync(path.join(distPath, 'index.html'))) {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      if (req.method !== 'GET') return next();
      const url = req.originalUrl;
      try {
        const indexPath = path.resolve(process.cwd(), 'index.html');
        if (fs.existsSync(indexPath)) {
          let template = fs.readFileSync(indexPath, 'utf-8');
          template = await vite.transformIndexHtml(url, template);
          res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
        } else {
          next();
        }
      } catch (e) {
        next(e);
      }
    });
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
