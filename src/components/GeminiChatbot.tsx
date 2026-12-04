import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  MessageSquare,
  X,
  Send,
  Bot,
  User,
  Loader2,
  Sparkles,
  RotateCcw,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import {
  JenksAnalysisResult,
  ModelMetrics,
  MunicipalityRiskProfile,
  RiskFactorWeights,
} from '../types';
import { SpatialMapLens } from './GeospatialMap';

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  isStreaming?: boolean;
}

interface GeminiChatbotProps {
  metrics?: ModelMetrics;
  selectedMunicipality?: string;
  selectedProvince?: string;
  activeLens?: SpatialMapLens;
  metricMode?: 'Forecasted' | 'Historical';
  riskWeights?: RiskFactorWeights;
  jenks?: JenksAnalysisResult;
  profiles?: MunicipalityRiskProfile[];
  underservedCount?: number;
  mitigatedHighCaseCount?: number;
  dominantTransmission?: string;
  dominantAgeGroup?: string;
}

const WELCOME_MESSAGE: Message = {
  id: 'welcome',
  role: 'model',
  text: 'Hello! I am the **HIVisionary Epidemiological Advisor**, powered by Gemini. Ask me about Jenks Natural Breaks hotspots, multi-factor risk scores vs. testing mitigation, hybrid forecasts, or Region XII DOH testing centers.',
};

function renderInlineFormatting(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-900 dark:text-white">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      return (
        <code
          key={idx}
          className="px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[11px] font-mono text-rose-700 dark:text-rose-300"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

function FormattedMessage({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/);

  return (
    <div className="space-y-2">
      {blocks.map((block, blockIdx) => {
        const lines = block.split('\n').filter((line) => line.trim().length > 0);
        const isBulletList =
          lines.length > 0 && lines.every((line) => /^[-*•]\s+/.test(line.trim()));

        if (isBulletList) {
          return (
            <ul key={blockIdx} className="list-disc pl-4 space-y-1">
              {lines.map((line, lineIdx) => (
                <li key={lineIdx}>
                  {renderInlineFormatting(line.trim().replace(/^[-*•]\s+/, ''))}
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p key={blockIdx} className="whitespace-pre-wrap">
            {lines.map((line, lineIdx) => (
              <React.Fragment key={lineIdx}>
                {renderInlineFormatting(line)}
                {lineIdx < lines.length - 1 && <br />}
              </React.Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}

export const GeminiChatbot: React.FC<GeminiChatbotProps> = ({
  metrics,
  selectedMunicipality,
  selectedProvince,
  activeLens,
  metricMode,
  riskWeights,
  jenks,
  profiles,
  underservedCount,
  mitigatedHighCaseCount,
  dominantTransmission,
  dominantAgeGroup,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const selectedProfile = useMemo(() => {
    if (!profiles || !selectedMunicipality || selectedMunicipality === 'all') return undefined;
    return profiles.find(
      (p) => p.name.toLowerCase() === selectedMunicipality.toLowerCase()
    );
  }, [profiles, selectedMunicipality]);

  const dashboardContext = useMemo(() => {
    const topHotspots = profiles
      ? [...profiles]
          .sort((a, b) => b.activeCases - a.activeCases)
          .slice(0, 5)
          .map((p) => ({
            municipality: p.name,
            province: p.province,
            cases: Math.round(p.activeCases),
            jenksTier: p.jenksTier,
            netRiskScore: Math.round(p.netRiskScore),
            netRiskTier: p.netRiskTier,
            localTestingCenters: p.testingCoverage.localCenterCount,
            coverageStatus: p.testingCoverage.coverageStatus,
          }))
      : [];

    const topNetRisk = profiles
      ? [...profiles]
          .sort((a, b) => b.netRiskScore - a.netRiskScore)
          .slice(0, 5)
          .map((p) => ({
            municipality: p.name,
            province: p.province,
            cases: Math.round(p.activeCases),
            netRiskScore: Math.round(p.netRiskScore),
            netRiskTier: p.netRiskTier,
            mitigationScore: Math.round(p.mitigationScore),
            nearestCenterKm: Number(p.testingCoverage.nearestCenterDistanceKm.toFixed(1)),
            coverageStatus: p.testingCoverage.coverageStatus,
            divergence: p.divergenceType,
          }))
      : [];

    return {
      selectedProvince: selectedProvince || 'All of Region XII (SOCCSKSARGEN)',
      selectedMunicipality:
        !selectedMunicipality || selectedMunicipality === 'all'
          ? 'All Municipalities'
          : selectedMunicipality,
      selectedMunicipalityDetail: selectedProfile
        ? {
            name: selectedProfile.name,
            province: selectedProfile.province,
            activeCases: Math.round(selectedProfile.activeCases),
            jenksTier: selectedProfile.jenksTier,
            netRiskScore: Math.round(selectedProfile.netRiskScore),
            netRiskTier: selectedProfile.netRiskTier,
            burdenScore: Math.round(selectedProfile.burdenScore),
            mitigationScore: Math.round(selectedProfile.mitigationScore),
            incidencePer100k: Number(selectedProfile.factors.incidencePer100k.toFixed(1)),
            localCenterCount: selectedProfile.testingCoverage.localCenterCount,
            hasTreatmentHub: selectedProfile.testingCoverage.hasTreatmentHub,
            nearestCenterName: selectedProfile.testingCoverage.nearestCenterName,
            nearestCenterDistanceKm: Number(
              selectedProfile.testingCoverage.nearestCenterDistanceKm.toFixed(1)
            ),
            coverageStatus: selectedProfile.testingCoverage.coverageStatus,
            divergenceType: selectedProfile.divergenceType,
            rationale: selectedProfile.transparentRationale,
          }
        : null,
      activeMapLens: activeLens || 'hotspot',
      metricMode: metricMode || 'Forecasted',
      riskWeights: riskWeights || null,
      jenksSummary: jenks
        ? {
            gvf: Number(jenks.gvf.toFixed(3)),
            tiers: jenks.breaks.map((b) => ({
              tier: b.tier,
              range: `${Math.round(b.min)}-${Math.round(b.max)}`,
              municipalityCount: b.count,
            })),
          }
        : null,
      regionalStats: {
        totalMunicipalities: profiles?.length ?? 0,
        underservedMunicipalities: underservedCount ?? 0,
        mitigatedHighCaseMunicipalities: mitigatedHighCaseCount ?? 0,
        dominantTransmission: dominantTransmission || 'Male to Male (MSM)',
        dominantAgeGroup: dominantAgeGroup || '25-34',
      },
      modelPerformance: metrics
        ? {
            accuracyPct: Number((100 - metrics.mape).toFixed(1)),
            mape: metrics.mape,
            rmse: metrics.rmse,
            r2: metrics.r2,
            prophetMape: metrics.prophetMape,
            sarimaMape: metrics.sarimaMape,
            xgboostMape: metrics.xgboostMape,
          }
        : null,
      topHotspotsByCaseVolume: topHotspots,
      topPriorityByNetRisk: topNetRisk,
    };
  }, [
    profiles,
    selectedMunicipality,
    selectedProvince,
    selectedProfile,
    activeLens,
    metricMode,
    riskWeights,
    jenks,
    underservedCount,
    mitigatedHighCaseCount,
    dominantTransmission,
    dominantAgeGroup,
    metrics,
  ]);

  const suggestedPrompts = useMemo(() => {
    if (selectedProfile) {
      return [
        `Why is ${selectedProfile.name} rated ${selectedProfile.netRiskTier} net risk?`,
        `What testing centers serve ${selectedProfile.name}?`,
        'Compare top case hotspots vs. top net-risk areas',
        'How does the Prophet + SARIMA + XGBoost forecast work?',
      ];
    }
    return [
      'Why do some high-case cities have lower net risk?',
      'Which municipalities are most underserved for testing?',
      'Explain the 4-tier Jenks Natural Breaks clusters',
      'How do PrEP, PEP, and U=U prevent HIV transmission?',
    ];
  }, [selectedProfile]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen, errorMessage]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const sendMessage = async (rawText: string, retryMode = false) => {
    const userText = rawText.trim();
    if (!userText || isLoading) return;

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setErrorMessage(null);
    setLastFailedPrompt(null);

    const userMsgId = `user-${Date.now()}`;
    const assistantMsgId = `model-${Date.now() + 1}`;

    const baseHistory = retryMode
      ? messages.filter((m) => m.id !== assistantMsgId)
      : [...messages, { id: userMsgId, role: 'user' as const, text: userText }];

    if (!retryMode) {
      setInput('');
    }

    setMessages([
      ...baseHistory,
      { id: assistantMsgId, role: 'model', text: '', isStreaming: true },
    ]);
    setIsLoading(true);

    try {
      const payloadMessages = baseHistory
        .filter((m) => m.id !== 'welcome' && m.text.trim().length > 0)
        .map((m) => ({
          role: m.role,
          text: m.text,
        }));

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          messages: payloadMessages,
          dashboardContext,
          stream: true,
        }),
      });

      const contentType = res.headers.get('content-type') || '';

      if (!res.ok) {
        let serverError = `Request failed (${res.status})`;
        try {
          const errJson = await res.json();
          if (errJson?.error) serverError = errJson.error;
        } catch {
          // Ignore non-JSON error bodies
        }
        throw new Error(serverError);
      }

      if (contentType.includes('text/event-stream') && res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let accumulated = '';
        let streamError: string | null = null;

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split('\n\n');
          buffer = events.pop() || '';

          for (const rawEvent of events) {
            const dataLine = rawEvent
              .split('\n')
              .find((line) => line.startsWith('data:'));
            if (!dataLine) continue;

            const jsonStr = dataLine.slice(5).trim();
            if (!jsonStr) continue;

            try {
              const parsed = JSON.parse(jsonStr) as {
                delta?: string;
                done?: boolean;
                error?: string;
              };
              if (parsed.error) {
                streamError = parsed.error;
                break;
              }
              if (parsed.delta) {
                accumulated += parsed.delta;
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantMsgId ? { ...m, text: accumulated } : m
                  )
                );
              }
            } catch {
              // Ignore partial/malformed SSE frames
            }
          }

          if (streamError) break;
        }

        if (streamError) {
          throw new Error(streamError);
        }

        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? {
                  ...m,
                  text:
                    accumulated.trim() ||
                    'I could not generate a response for that query. Please try rephrasing.',
                  isStreaming: false,
                }
              : m
          )
        );
      } else {
        const data = await res.json();
        const replyText = (data.text || data.reply || '').trim();
        if (!replyText) {
          throw new Error('Gemini returned an empty response.');
        }
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? { ...m, text: replyText, isStreaming: false }
              : m
          )
        );
      }
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') {
        return;
      }
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to reach Gemini right now. Please try again.';
      // Remove empty streaming placeholder on failure
      setMessages((prev) =>
        prev.filter((m) => !(m.id === assistantMsgId && m.text.trim() === ''))
      );
      setErrorMessage(message);
      setLastFailedPrompt(userText);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetChat = () => {
    abortControllerRef.current?.abort();
    setIsLoading(false);
    setErrorMessage(null);
    setLastFailedPrompt(null);
    setMessages([WELCOME_MESSAGE]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const showSuggestions = messages.length === 1 && !isLoading;

  return (
    <>
      {/* Floating Action Button */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-20 lg:bottom-6 right-5 lg:right-6 z-40 px-4 py-3 rounded-2xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 shadow-xl hover:bg-slate-800 dark:hover:bg-white transition-all duration-200 flex items-center gap-2 border border-slate-700 dark:border-slate-300 ${
          isOpen ? 'scale-0 opacity-0 pointer-events-none' : 'scale-100 opacity-100'
        }`}
        title="Ask Gemini Epidemiological Advisor"
      >
        <MessageSquare className="w-4 h-4 text-rose-400 dark:text-rose-600" />
        <span className="font-bold text-xs hidden sm:inline">Epidemiological Advisor</span>
      </button>

      {/* Chat Window */}
      <div
        className={`fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[400px] bg-white dark:bg-[#111827] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col transition-all duration-200 origin-bottom-right ${
          isOpen
            ? 'scale-100 opacity-100 h-[540px] max-h-[82vh]'
            : 'scale-95 opacity-0 pointer-events-none h-0'
        }`}
      >
        {/* Header */}
        <div className="p-3.5 bg-[#FAF9F5] dark:bg-[#0D1320] border-b border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-t-2xl flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-rose-50 dark:bg-rose-950/50 rounded-xl border border-rose-200 dark:border-rose-800/70">
              <Sparkles className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            </div>
            <div>
              <h3 className="font-extrabold text-xs text-slate-900 dark:text-white">
                HIVisionary Risk Advisor
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Powered by Gemini · Live Region XII Context
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {messages.length > 1 && (
              <button
                type="button"
                onClick={handleResetChat}
                title="Reset conversation"
                className="p-1.5 hover:bg-slate-200/60 dark:hover:bg-slate-800 rounded-lg transition-colors text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              title="Close advisor"
              className="p-1.5 hover:bg-slate-200/60 dark:hover:bg-slate-800 rounded-lg transition-colors text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F8FAFC] dark:bg-[#090D16]">
          {messages.map((msg) => {
            const isEmptyStream = msg.isStreaming && msg.text.length === 0;
            return (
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
                  className={`max-w-[82%] p-3 rounded-xl text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-slate-900 dark:bg-rose-600 text-white rounded-tr-none whitespace-pre-wrap'
                      : 'bg-white dark:bg-[#111827] text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-tl-none shadow-2xs'
                  }`}
                >
                  {isEmptyStream ? (
                    <span className="inline-flex items-center gap-2 text-slate-500 dark:text-slate-400">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-rose-600 dark:text-rose-400" />
                      <span>Gemini is analyzing surveillance context...</span>
                    </span>
                  ) : msg.role === 'model' ? (
                    <FormattedMessage text={msg.text} />
                  ) : (
                    msg.text
                  )}
                </div>
              </div>
            );
          })}

          {showSuggestions && (
            <div className="pt-1 space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-1">
                Suggested Questions
              </p>
              <div className="flex flex-col gap-1.5">
                {suggestedPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="text-left text-xs px-3 py-2 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-rose-300 dark:hover:border-rose-700 hover:text-rose-700 dark:hover:text-rose-300 transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 text-xs text-rose-800 dark:text-rose-200 space-y-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                <p className="leading-relaxed">{errorMessage}</p>
              </div>
              {lastFailedPrompt && (
                <button
                  type="button"
                  onClick={() => sendMessage(lastFailedPrompt, true)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 font-bold text-[11px] hover:bg-rose-100/60 dark:hover:bg-rose-900/40 transition-colors"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Retry</span>
                </button>
              )}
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
              placeholder="Ask Gemini about risk scores, hotspots, or testing..."
              className="flex-1 px-3 py-2 text-xs bg-[#F8FAFC] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 rounded-xl focus:outline-none focus:border-slate-400 dark:focus:border-slate-500"
              disabled={isLoading}
            />
            <button
              type="button"
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || isLoading}
              className="p-2 bg-rose-600 text-white rounded-xl hover:bg-rose-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              title="Send message"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
