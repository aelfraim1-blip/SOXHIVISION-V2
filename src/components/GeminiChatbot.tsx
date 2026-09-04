import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  X,
  Bot,
  User,
  Loader2,
  Minimize2,
  Maximize2,
  RefreshCw,
  HelpCircle,
  TrendingUp,
  ShieldAlert,
  MessageSquare,
} from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

interface GeminiChatbotProps {
  metrics?: { mape: number; rmse: number; r2: number };
  selectedMunicipality?: string;
  selectedProvince?: string;
}

const PRESET_QUESTIONS = [
  'Why is Prophet model weight active at 72.3% in layman terms?',
  'Explain the 1998-2025 surveillance baseline trend.',
  'Which municipalities in Region XII have the highest forecast risk?',
  'What interventions are recommended for MSM and youth transmission?',
];

const renderFormattedText = (text: string, isUser: boolean) => {
  if (!text) return null;

  const lines = text.split('\n');

  return (
    <div className="space-y-1 font-sans text-[12px] leading-relaxed">
      {lines.map((line, lIdx) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={lIdx} className="h-1" />;
        }

        const isBullet = trimmed.startsWith('- ') || trimmed.startsWith('* ');
        const isNumbered = /^\d+\.\s/.test(trimmed);

        let lineContent = trimmed;
        if (isBullet) {
          lineContent = trimmed.substring(2);
        } else if (isNumbered) {
          lineContent = trimmed.replace(/^\d+\.\s/, '');
        }

        // Parse **bold text** and `code`
        const parts = lineContent.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);

        const parsedContent = parts.map((part, pIdx) => {
          if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
            const boldText = part.slice(2, -2);
            return (
              <strong
                key={pIdx}
                className={isUser ? 'font-bold text-amber-200' : 'font-bold text-teal-300'}
              >
                {boldText}
              </strong>
            );
          }
          if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
            const codeText = part.slice(1, -1);
            return (
              <code
                key={pIdx}
                className="bg-slate-950/70 text-amber-300 font-mono text-[11px] px-1.5 py-0.5 rounded border border-slate-700/50"
              >
                {codeText}
              </code>
            );
          }
          return part;
        });

        if (isBullet) {
          return (
            <div key={lIdx} className="flex items-start gap-2 pl-1.5 my-0.5">
              <span className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${isUser ? 'bg-amber-300' : 'bg-teal-400'}`} />
              <div className="flex-1">{parsedContent}</div>
            </div>
          );
        }

        if (isNumbered) {
          const numMatch = trimmed.match(/^(\d+)\./);
          const num = numMatch ? numMatch[1] : '•';
          return (
            <div key={lIdx} className="flex items-start gap-2 pl-1.5 my-0.5">
              <span className={`font-bold text-[11px] shrink-0 ${isUser ? 'text-amber-300' : 'text-teal-400'}`}>
                {num}.
              </span>
              <div className="flex-1">{parsedContent}</div>
            </div>
          );
        }

        return (
          <p key={lIdx} className="my-0.5">
            {parsedContent}
          </p>
        );
      })}
    </div>
  );
};

export const GeminiChatbot: React.FC<GeminiChatbotProps> = ({
  metrics,
  selectedMunicipality,
  selectedProvince,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      role: 'assistant',
      text: 'Hello! I am **HIVIsBot AI**, your Gemini-powered AI Epidemiological Assistant. Ask me anything about Region XII surveillance trends (1998–2025), Prophet/SARIMA/XGBoost hybrid models, or public health interventions!',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || inputMessage;
    if (!query.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: query.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputMessage('');
    setIsLoading(true);

    try {
      const chatHistory = [...messages, userMsg].map((m) => ({
        role: m.role,
        text: m.text,
      }));

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: chatHistory,
          dashboardContext: {
            metrics,
            selectedMunicipality: selectedMunicipality || 'All Municipalities',
            selectedProvince: selectedProvince || 'All Provinces',
            timeHorizon: '1998-2025 Historical Baseline + 12-Month Forecast',
          },
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(`API returned non-JSON response (${res.status} ${res.statusText}). When deploying on Vercel, ensure serverless API routes are enabled and GEMINI_API_KEY is configured in Vercel settings.`);
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to communicate with AI model.');
      }

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        role: 'assistant',
        text: data.reply || 'I apologize, but I could not compute an answer.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err: any) {
      console.error('Gemini chat error:', err);
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        text: `⚠️ **Connection Note**: ${err.message || 'Could not reach Gemini server.'}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const clearHistory = () => {
    setMessages([
      {
        id: 'welcome-reset',
        role: 'assistant',
        text: 'Chat history cleared. How can I assist you with disease surveillance and modeling today?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  return (
    <>
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-indigo-600 to-teal-500 hover:from-indigo-500 hover:to-teal-400 text-white font-semibold rounded-full shadow-2xl shadow-indigo-900/50 border border-white/20 transition-all transform hover:scale-105 active:scale-95 group"
          id="gemini-chatbot-trigger"
        >
          <div className="relative flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-400 rounded-full ring-2 ring-indigo-950" />
          </div>
          <span className="text-sm font-bold tracking-wide">HIVIsBot AI Assistant</span>
          <span className="bg-white/20 text-[10px] px-2 py-0.5 rounded-full font-mono font-bold">
            Gemini
          </span>
        </button>
      )}

      {/* Floating Chat Drawer Window */}
      {isOpen && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex flex-col bg-[#0F172A] border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden transition-all duration-300 backdrop-blur-xl ${
            isExpanded
              ? 'w-[calc(100vw-3rem)] max-w-4xl h-[calc(100vh-5rem)]'
              : 'w-[90vw] sm:w-[420px] h-[580px] max-h-[85vh]'
          }`}
          id="gemini-chatbot-window"
        >
          {/* Header */}
          <div className="px-4 py-3 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border-b border-slate-800 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-gradient-to-tr from-indigo-600 to-teal-500 rounded-xl shadow-inner">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-white tracking-wide">HIVIsBot AI Chatbot</h3>
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded-md border border-emerald-500/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Gemini 3.6
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Epidemiological & Biostatistical Advisor
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 text-slate-400">
              <button
                onClick={clearHistory}
                title="Clear Chat History"
                className="p-1.5 hover:bg-slate-800 rounded-lg transition-colors hover:text-white"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                title={isExpanded ? 'Minimize Window' : 'Expand Window'}
                className="p-1.5 hover:bg-slate-800 rounded-lg transition-colors hover:text-white hidden sm:block"
              >
                {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title="Close AI Chat"
                className="p-1.5 hover:bg-rose-500/20 hover:text-rose-400 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs scrollbar-thin scrollbar-thumb-slate-700">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-indigo-500 to-teal-600 flex items-center justify-center shrink-0 shadow-md">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                )}

                <div className={`max-w-[82%] space-y-1`}>
                  <div
                    className={`p-3.5 rounded-2xl leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-br-none shadow-md'
                        : 'bg-slate-800/90 text-slate-200 border border-slate-700/60 rounded-bl-none shadow-sm'
                    }`}
                  >
                    {renderFormattedText(msg.text, msg.role === 'user')}
                  </div>
                  <span className="text-[10px] text-slate-500 block px-1">
                    {msg.timestamp}
                  </span>
                </div>

                {msg.role === 'user' && (
                  <div className="w-7 h-7 rounded-xl bg-slate-700 flex items-center justify-center shrink-0">
                    <User className="w-4 h-4 text-slate-300" />
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex gap-3 items-center text-slate-400 text-xs">
                <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-indigo-500 to-teal-600 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-white animate-spin" />
                </div>
                <div className="flex items-center gap-2 bg-slate-800/80 px-3.5 py-2.5 rounded-2xl border border-slate-700/60">
                  <Loader2 className="w-3.5 h-3.5 text-teal-400 animate-spin" />
                  <span>HIVIsBot AI is reasoning...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Preset Prompts */}
          <div className="px-3 py-2 bg-slate-900/80 border-t border-slate-800 shrink-0">
            <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
              <HelpCircle className="w-3 h-3 text-indigo-400" /> Suggested Questions:
            </p>
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {PRESET_QUESTIONS.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(q)}
                  disabled={isLoading}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-indigo-300 hover:text-white border border-slate-700 rounded-full text-[11px] whitespace-nowrap transition-all disabled:opacity-50 shrink-0"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Input Footer */}
          <div className="p-3 bg-slate-950 border-t border-slate-800 shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <textarea
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask HIVIsBot AI about models, 1998-2025 data, or forecasts..."
                rows={1}
                className="flex-1 bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none font-sans"
              />
              <button
                type="submit"
                disabled={!inputMessage.trim() || isLoading}
                className="p-2.5 bg-gradient-to-r from-indigo-600 to-teal-500 hover:from-indigo-500 hover:to-teal-400 disabled:opacity-40 text-white rounded-xl shadow-lg transition-all shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
