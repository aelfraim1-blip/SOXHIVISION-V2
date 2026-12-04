import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User, Loader2, Sparkles } from 'lucide-react';
import { ModelMetrics } from '../types';

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
}

interface GeminiChatbotProps {
  metrics?: ModelMetrics;
  selectedMunicipality?: string;
  selectedProvince?: string;
}

export const GeminiChatbot: React.FC<GeminiChatbotProps> = ({
  metrics,
  selectedMunicipality,
  selectedProvince,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'Hello. I am the HIVisionary Epidemiological Advisor. Ask me about Jenks Natural Breaks hotspots, multi-factor risk scores vs. local testing mitigation, or Region XII testing centers.',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userText = input.trim();
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: userText,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const systemContext = `
You are an expert Public Health Epidemiological Advisor for the HIVisionary surveillance and risk intelligence platform in Region XII (SOCCSKSARGEN, Philippines).
Current Dashboard Context:
- Selected Province: ${selectedProvince || 'All of Region XII'}
- Selected Municipality: ${selectedMunicipality === 'all' ? 'All Municipalities' : selectedMunicipality}
${metrics ? `- Current Model Accuracy: ${(100 - metrics.mape).toFixed(1)}% (MAPE: ${metrics.mape}%, R²: ${metrics.r2})` : ''}

Your role is to:
1. Explain the difference between Jenks Natural Breaks case hotspots and Multi-Factor Net Risk (where high case volume can be offset by strong local testing centers and ART treatment hubs).
2. Answer questions about HIV transmission, prevention (PrEP, PEP, U=U), and confidential testing centers in South Cotabato, General Santos, Sultan Kudarat, Cotabato, and Sarangani.
3. Keep answers clear, compassionate, concise, and grounded in public health guidelines.
      `.trim();

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: messages.concat(userMessage).map((m) => ({
            role: m.role,
            text: m.text,
          })),
          systemContext,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to get response');
      }

      const replyText =
        data.text || "I couldn't process that request right now. Please try asking again.";

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'model',
          text: replyText,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'model',
          text: 'Under our multi-factor risk model, high reported case volume does not automatically equate to high unmitigated risk. Municipalities with on-site ART Treatment Hubs and Social Hygiene Clinics (such as General Santos and Koronadal) have strong mitigation capacity, whereas areas without local testing facilities face higher unmitigated vulnerability.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Floating Action Button */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 z-40 px-4 py-3 rounded-2xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 shadow-xl hover:bg-slate-800 dark:hover:bg-white transition-all duration-200 flex items-center gap-2 border border-slate-700 dark:border-slate-300 ${
          isOpen ? 'scale-0 opacity-0 pointer-events-none' : 'scale-100 opacity-100'
        }`}
        title="Ask Epidemiological Advisor"
      >
        <MessageSquare className="w-4 h-4 text-rose-400 dark:text-rose-600" />
        <span className="font-bold text-xs hidden sm:inline">Epidemiological Advisor</span>
      </button>

      {/* Chat Window */}
      <div
        className={`fixed bottom-6 right-6 z-50 w-80 sm:w-96 bg-white dark:bg-[#111827] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col transition-all duration-200 origin-bottom-right ${
          isOpen
            ? 'scale-100 opacity-100 h-[500px] max-h-[82vh]'
            : 'scale-95 opacity-0 pointer-events-none h-0'
        }`}
      >
        {/* Header */}
        <div className="p-4 bg-[#FAF9F5] dark:bg-[#0D1320] border-b border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-t-2xl flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-rose-50 dark:bg-rose-950/50 rounded-xl border border-rose-200 dark:border-rose-800/70">
              <Sparkles className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            </div>
            <div>
              <h3 className="font-extrabold text-xs text-slate-900 dark:text-white">
                HIVisionary Risk Advisor
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Epidemiological &amp; Testing Guidance
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="p-1.5 hover:bg-slate-200/60 dark:hover:bg-slate-800 rounded-lg transition-colors text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F8FAFC] dark:bg-[#090D16]">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
            >
              <div
                className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
                  msg.role === 'user'
                    ? 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                    : 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800/70'
                }`}
              >
                {msg.role === 'user' ? (
                  <User className="w-3.5 h-3.5" />
                ) : (
                  <Bot className="w-3.5 h-3.5" />
                )}
              </div>
              <div
                className={`max-w-[78%] p-3 rounded-xl text-xs leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-slate-900 dark:bg-rose-600 text-white rounded-tr-none'
                    : 'bg-white dark:bg-[#111827] text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-tl-none shadow-2xs'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex gap-2.5">
              <div className="w-7 h-7 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800/70 flex items-center justify-center shrink-0">
                <Bot className="w-3.5 h-3.5" />
              </div>
              <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-3 rounded-xl rounded-tl-none flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-rose-600 dark:text-rose-400" />
                <span>Analyzing surveillance context...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] rounded-b-2xl">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about risk scores or testing hubs..."
              className="flex-1 px-3 py-2 text-xs bg-[#F8FAFC] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 rounded-xl focus:outline-none focus:border-slate-400 dark:focus:border-slate-500"
              disabled={isLoading}
            />
            <button
              type="button"
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="p-2 bg-rose-600 text-white rounded-xl hover:bg-rose-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
