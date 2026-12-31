import { useEffect, useRef, useState } from 'react';
import { Bot, Loader2, Send, ShieldCheck, Sparkles, X } from 'lucide-react';
import { POLLUTANT_MAP } from '../data/pollutants.js';
import { STANDARDS } from '../utils/aqi.js';

const MAX_QUESTION_CHARS = 160;

const QUICK_PROMPTS = [
  'Is it safe to run outside?',
  'Do I need an N95 mask?',
  'Okay for kids to play?',
  'Keep windows open?',
];

export default function AskAiBar({ city, data, aqiResult, standard }) {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState(null);
  const abortRef = useRef(null);

  // Cancel any in-flight request & clear outdated city response when active location changes
  useEffect(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setLoading(false);
    setResponse(null);
    setQuestion('');
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
        abortRef.current = null;
      }
    };
  }, [city?.id]);

  const ask = async (customText) => {
    const q = (customText ?? question).trim().slice(0, MAX_QUESTION_CHARS);
    if (q.length < 2 || loading) return;

    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 10000);

    setQuestion(q);
    setLoading(true);

    const dominant = POLLUTANT_MAP[aqiResult.dominantKey]?.symbol || 'PM2.5';
    const stdLabel = (STANDARDS[standard] || STANDARDS.us).shortLabel;

    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          cityName: city.name,
          region: [city.region, city.country].filter(Boolean).join(', '),
          aqi: aqiResult.value,
          standard: stdLabel,
          category: aqiResult.category.label,
          dominant,
          pm25: data?.current?.pm2_5 ?? null,
          pm10: data?.current?.pm10 ?? null,
          temp: data?.weather?.temperature_2m ?? null,
          humidity: data?.weather?.relative_humidity_2m ?? null,
          wind: data?.weather?.wind_speed_10m ?? null,
          question: q,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.status === 429) {
        setResponse({
          question: q,
          answer: json.answer || 'Too many requests — wait a minute and ask again.',
          source: 'rate_limit',
        });
      } else if (!res.ok) {
        setResponse({
          question: q,
          answer: `${city.name}: AQI ${aqiResult.value} (${aqiResult.category.label}). ${aqiResult.category.action}`,
          source: 'local',
        });
      } else {
        setResponse({
          question: q,
          answer: json.answer || 'Check the live advisories above and stay safe.',
          source: json.source || 'local',
        });
      }
    } catch (err) {
      if (err?.name !== 'AbortError') {
        setResponse({
          question: q,
          answer: `${city.name}: AQI ${aqiResult.value} (${aqiResult.category.label}). ${aqiResult.category.action}`,
          source: 'local',
        });
      }
    } finally {
      window.clearTimeout(timeoutId);
      if (abortRef.current === controller) {
        abortRef.current = null;
        setLoading(false);
      }
    }
  };

  return (
    <section className="mx-auto w-full max-w-[1160px] px-3 sm:px-6">
      <div className="overflow-hidden rounded-3xl border border-cyan-500/30 bg-gradient-to-r from-[#072033]/95 via-[#0a253a]/95 to-[#0d1f33]/95 p-4 shadow-[0_12px_40px_-14px_rgba(34,211,238,0.22)] backdrop-blur-xl sm:px-6 sm:py-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask();
          }}
          className="flex flex-col gap-3 md:flex-row md:items-center"
        >
          <div className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-fuchsia-500 text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.35)]">
              <Bot className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-1.5 text-sm font-extrabold text-white">
                <span>Ask AeroPulse AI</span>
                <Sparkles className="h-3.5 w-3.5 text-yellow-300" />
              </div>
              <div className="text-[10px] font-medium text-cyan-200/75">
                Instant safety help for {city.name}
              </div>
            </div>
          </div>

          <div className="flex flex-1 items-center gap-2 rounded-full border border-cyan-400/35 bg-black/35 px-4 py-2 focus-within:border-cyan-300">
            <input
              type="text"
              maxLength={MAX_QUESTION_CHARS}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={`Ask about masks, kids, exercise or purifiers in ${city.name}...`}
              aria-label="Ask AI about air quality and safety"
              onKeyDown={(e) => {
                if (e.key === 'Escape' && response) setResponse(null);
              }}
              className="w-full bg-transparent text-base text-white placeholder:text-cyan-200/45 focus:outline-none sm:text-sm"
            />
            <span className="hidden font-mono text-[10px] text-cyan-200/45 sm:inline">
              {question.length}/{MAX_QUESTION_CHARS}
            </span>
            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 px-3.5 text-xs font-extrabold text-slate-950 transition hover:brightness-110 disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">Ask</span>
            </button>
          </div>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => ask(prompt)}
              className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold text-cyan-100 transition hover:border-cyan-400/50 hover:bg-cyan-400/15"
            >
              {prompt}
            </button>
          ))}
          <span className="ml-auto hidden items-center gap-1 font-mono text-[10px] text-emerald-300/80 md:inline-flex">
            <ShieldCheck className="h-3 w-3" />
            Air-quality &amp; safety questions only
          </span>
        </div>

        {response && (
          <div className="mt-3 flex items-start justify-between gap-3 rounded-2xl border border-cyan-400/25 bg-black/30 p-3.5">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                <span>
                  {response.source === 'gemini'
                    ? '✨ AI Safety Advisor'
                    : response.source === 'guard'
                    ? 'Off-Topic Guard'
                    : response.source === 'rate_limit'
                    ? 'Please Wait'
                    : 'Local Safety Note'}
                </span>
                <span className="text-white/30">•</span>
                <span className="truncate font-normal normal-case text-slate-300">
                  “{response.question}”
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-white sm:text-sm">
                {response.answer}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setResponse(null)}
              aria-label="Clear AI answer"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
