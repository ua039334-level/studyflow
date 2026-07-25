import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, UploadedPdf } from '../types';
import {
  Sparkles,
  Send,
  FileText,
  Upload,
  Bot,
  User,
  Loader2,
  BookOpen,
  HelpCircle,
  FileSearch,
  Zap,
  X,
  ChevronDown,
} from 'lucide-react';

interface AITutorProps {
  uploadedPdfs: UploadedPdf[];
  activePdfId: string | null;
  onSelectActivePdf: (pdfId: string | null) => void;
  onOpenPdfUploader: () => void;
}

const STARTER_PROMPTS = [
  "Explain photosynthesis simply with an analogy",
  "Quiz me on key concepts from my active notes",
  "Summarize the main points of my uploaded document",
  "How can I memorize complex formulas faster?",
];

export const AITutor: React.FC<AITutorProps> = ({
  uploadedPdfs,
  activePdfId,
  onSelectActivePdf,
  onOpenPdfUploader,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      role: 'model',
      content:
        "Hello! I am your StudyFlow AI Tutor. Ask me any question, ask for concept explanations, or select an uploaded PDF document so I can answer questions directly from your study notes!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [inputPrompt, setInputPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activePdf = uploadedPdfs.find((p) => p.id === activePdfId);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async (customPrompt?: string) => {
    const textToSend = customPrompt || inputPrompt;
    if (!textToSend.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    if (!customPrompt) setInputPrompt('');
    setIsLoading(true);
    setErrorMessage(null);

    try {
      // API call to Express backend
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
          context: activePdf ? activePdf.extractedText : undefined,
          prompt: textToSend.trim(),
          model: 'gemini-3.6-flash',
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to communicate with AI Tutor.');
      }

      const botMessage: ChatMessage = {
        id: `bot-${Date.now()}`,
        role: 'model',
        content: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err: any) {
      console.error('AI Chat Error:', err);
      setErrorMessage(err.message || 'An error occurred while contacting AI Tutor.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickSummarizePdf = () => {
    if (!activePdf) return;
    handleSendMessage(`Please summarize the document "${activePdf.fileName}" highlighting key concepts and takeaways.`);
  };

  const handleQuickGenerateQuiz = () => {
    if (!activePdf) return;
    handleSendMessage(`Based on the document "${activePdf.fileName}", generate 5 multiple-choice quiz questions with answer explanations.`);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4 animate-in fade-in duration-200 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-3xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center shrink-0">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-100 flex items-center gap-2">
              AI Tutor & Note Assistant
            </h1>
            <p className="text-xs text-slate-400">Powered by Gemini AI • Real-time concept explanations</p>
          </div>
        </div>

        {/* PDF Context Selector Dropdown & Upload Button */}
        <div className="flex flex-wrap items-center gap-2">
          {uploadedPdfs.length > 0 ? (
            <select
              value={activePdfId || ''}
              onChange={(e) => onSelectActivePdf(e.target.value || null)}
              className="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold focus:outline-none focus:border-indigo-500 max-w-[200px] truncate"
            >
              <option value="">-- No PDF Context --</option>
              {uploadedPdfs.map((pdf) => (
                <option key={pdf.id} value={pdf.id}>
                  📄 {pdf.fileName}
                </option>
              ))}
            </select>
          ) : null}

          <button
            onClick={onOpenPdfUploader}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 font-bold text-xs border border-indigo-500/30 transition-all"
          >
            <Upload className="w-3.5 h-3.5" />
            Upload PDF
          </button>
        </div>
      </div>

      {/* Active Document Context Banner */}
      {activePdf && (
        <div className="bg-indigo-950/40 border border-indigo-500/30 rounded-2xl p-3.5 flex items-center justify-between gap-3 text-xs text-indigo-200 animate-in fade-in">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileText className="w-4 h-4 text-indigo-400 shrink-0" />
            <span className="truncate font-semibold">Active PDF Context: {activePdf.fileName}</span>
            <span className="text-[10px] bg-indigo-500/20 px-2 py-0.5 rounded-md border border-indigo-500/30 font-mono">
              {activePdf.pageCount} Pages
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleQuickSummarizePdf}
              className="px-2.5 py-1 rounded-lg bg-indigo-500 text-slate-950 font-extrabold text-[11px] hover:bg-indigo-400 transition-all flex items-center gap-1"
            >
              <Zap className="w-3 h-3" /> Summarize PDF
            </button>
            <button
              onClick={handleQuickGenerateQuiz}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-indigo-300 font-bold text-[11px] border border-indigo-500/30 transition-all flex items-center gap-1"
            >
              <HelpCircle className="w-3 h-3" /> Generate Quiz
            </button>
            <button
              onClick={() => onSelectActivePdf(null)}
              className="p-1 hover:bg-indigo-900/50 rounded-md text-indigo-300"
              title="Remove PDF Context"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Chat Box */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 md:p-6 shadow-2xl space-y-4 min-h-[420px] flex flex-col justify-between">
        {/* Messages Container */}
        <div className="space-y-4 overflow-y-auto max-h-[460px] pr-2 scrollbar-thin scrollbar-thumb-slate-800">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold ${
                  msg.role === 'user'
                    ? 'bg-sky-500 text-slate-950'
                    : 'bg-indigo-500 text-slate-950 shadow-md shadow-indigo-500/20'
                }`}
              >
                {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`max-w-[85%] rounded-2xl p-4 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-sky-500/15 border border-sky-500/30 text-slate-100 rounded-tr-none'
                    : 'bg-slate-800/80 border border-slate-700/80 text-slate-100 rounded-tl-none'
                }`}
              >
                <div className="whitespace-pre-wrap font-sans">{msg.content}</div>
                <div
                  className={`text-[10px] mt-2 font-mono ${
                    msg.role === 'user' ? 'text-sky-400 text-right' : 'text-slate-400'
                  }`}
                >
                  {msg.timestamp}
                </div>
              </div>
            </div>
          ))}

          {/* Loading State */}
          {isLoading && (
            <div className="flex items-center gap-3 text-indigo-400">
              <div className="w-8 h-8 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div className="p-3 bg-slate-800/80 rounded-2xl border border-slate-700/80 flex items-center gap-2 text-xs font-medium">
                <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
                StudyFlow AI Tutor is thinking...
              </div>
            </div>
          )}

          {/* Error Message Display */}
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium">
              ⚠️ {errorMessage}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick AI Study Modes */}
        <div className="pt-2 border-t border-slate-800/80">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Zap className="w-3 h-3 text-indigo-400" />
              Quick Study Tools:
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() =>
                handleSendMessage(
                  activePdf
                    ? `Create 5 Q&A Flashcards based on the document "${activePdf.fileName}".`
                    : 'Create 5 study flashcards (Question & Answer pairs) for my study review.'
                )
              }
              className="px-2.5 py-1 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 hover:bg-indigo-500/20 text-xs font-semibold transition-all flex items-center gap-1"
            >
              🃏 Flashcards
            </button>
            <button
              onClick={() =>
                handleSendMessage(
                  activePdf
                    ? `Generate a 5-question practice quiz with answer explanations from "${activePdf.fileName}".`
                    : 'Generate a 5-question multiple choice practice quiz with explanations.'
                )
              }
              className="px-2.5 py-1 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-300 hover:bg-sky-500/20 text-xs font-semibold transition-all flex items-center gap-1"
            >
              📝 Practice Quiz
            </button>
            <button
              onClick={() =>
                handleSendMessage('Explain the main concepts simply using real-world analogies.')
              }
              className="px-2.5 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 hover:bg-emerald-500/20 text-xs font-semibold transition-all flex items-center gap-1"
            >
              💡 Simple Analogy
            </button>
            <button
              onClick={() =>
                handleSendMessage('Generate a structured 3-day study schedule and review plan for my upcoming exam.')
              }
              className="px-2.5 py-1 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 hover:bg-amber-500/20 text-xs font-semibold transition-all flex items-center gap-1"
            >
              📅 Study Schedule
            </button>
          </div>
        </div>

        {/* Input Bar */}
        <div className="pt-3 border-t border-slate-800">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              placeholder={
                activePdf
                  ? `Ask a question about ${activePdf.fileName}...`
                  : 'Type your study question or topic...'
              }
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              disabled={isLoading}
              className="flex-1 px-4 py-3 rounded-2xl bg-slate-800 border border-slate-700 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 transition-colors disabled:opacity-50"
            />

            <button
              type="submit"
              disabled={!inputPrompt.trim() || isLoading}
              className="p-3 rounded-2xl bg-indigo-500 hover:bg-indigo-400 text-slate-950 font-bold shadow-lg shadow-indigo-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
