import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // Initialize Gemini AI client
  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY || '';

  let ai: GoogleGenAI | null = null;
  if (apiKey) {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }

  // API endpoint for AI Tutor
  app.post('/api/ai/chat', async (req, res) => {
    try {
      const { messages, context, prompt, model } = req.body;

      const currentKey = process.env.GEMINI_API_KEY || process.env.API_KEY || apiKey;
      if (!currentKey) {
        return res.status(500).json({
          error: 'Gemini API key is not configured. Please ensure GEMINI_API_KEY is available in your Secrets panel.',
        });
      }

      const client = new GoogleGenAI({
        apiKey: currentKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      // Construct history / conversation prompt
      let fullPrompt = '';
      if (context) {
        fullPrompt += `[ACTIVE DOCUMENT / PDF CONTEXT]:\n${context.slice(0, 15000)}\n\n`;
      }

      if (Array.isArray(messages) && messages.length > 0) {
        fullPrompt += 'CONVERSATION HISTORY:\n';
        messages.slice(-10).forEach((msg: { role: string; content: string }) => {
          fullPrompt += `${msg.role === 'user' ? 'Student' : 'Tutor'}: ${msg.content}\n`;
        });
      } else if (prompt) {
        fullPrompt += `Student Question: ${prompt}\n`;
      }

      const targetModel = (model && model !== 'gemini-2.5-flash') ? model : 'gemini-3.6-flash';

      const response = await client.models.generateContent({
        model: targetModel,
        contents: fullPrompt || 'Hello, please introduce yourself as StudyFlow AI Tutor.',
        config: {
          systemInstruction:
            'You are StudyFlow AI Tutor, an encouraging, concise, and articulate academic assistant for students. Help explain complex concepts simply, create flashcards, practice quizzes, summarize study notes, and clarify questions. Format output with clean markdown formatting (bolding, bullet points, numbered lists, code blocks) for easy reading.',
        },
      });

      const text = response.text || 'I apologize, but I could not generate an answer at this time.';
      res.json({ text });
    } catch (error: any) {
      console.error('Gemini API Server Error:', error);
      res.status(500).json({ error: error?.message || 'Error processing request with AI Tutor.' });
    }
  });

  // Vite middleware for development vs production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`StudyFlow server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
