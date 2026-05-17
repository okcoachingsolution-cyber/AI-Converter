/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  Users, 
  UserCircle2, 
  Building2, 
  Headphones, 
  AlertCircle, 
  CheckCircle2, 
  ArrowRightLeft,
  Copy,
  Printer,
  ChevronDown,
  Loader2,
  BrainCircuit,
  Thermometer
} from 'lucide-react';
import { Context, AnalysisResult, CONTEXT_LABELS } from './types.ts';

export default function App() {
  const [context, setContext] = useState<Context>('peer');
  const [statement, setStatement] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (statement.trim().length < 10) {
      setError("분석할 문장을 10자 이상 구체적으로 입력해 주세요.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ context, statement }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || '분석 중 오류가 발생했습니다.');
      }

      const data: AnalysisResult = await response.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!result) return;
    const text = `
[P2I 갈등 분석 리포트]
상황 맥락: ${CONTEXT_LABELS[context]}
입력 문장: ${statement}

1. 입장 (Position) 요약
"${result.positionSummary}"

2. 숨겨진 이해관계 (Interests)
- Needs: ${result.interests.needs}
- Fears: ${result.interests.fears}
- Desires: ${result.interests.desires}

3. 솔루션
- 공감적 경청: "${result.activeListening}"
- 전환 질문: "${result.reframedQuestion}"
    `.trim();
    navigator.clipboard.writeText(text);
    alert('클립보드에 복사되었습니다.');
  };

  const getEmotionColor = (level: string) => {
    switch (level) {
      case 'High': return 'text-red-500 bg-red-50 border-red-200';
      case 'Medium': return 'text-amber-500 bg-amber-50 border-amber-200';
      case 'Low': return 'text-emerald-500 bg-emerald-50 border-emerald-200';
      default: return 'text-slate-500 bg-slate-50 border-slate-200';
    }
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#F8FAFC] text-slate-900 font-sans">
      {/* Sidebar: Inputs */}
      <aside className="w-full md:w-80 md:h-screen md:sticky md:top-0 border-r border-slate-200 bg-white p-6 flex flex-col shadow-sm">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg ring-4 ring-slate-100">P2I</div>
          <h1 className="text-xl font-bold tracking-tight text-primary">Converter</h1>
        </div>

        <div className="flex-1 space-y-8 overflow-y-auto pr-1">
          <section>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Conflict Context</label>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(CONTEXT_LABELS) as Context[]).map((key) => (
                <button
                  key={key}
                  onClick={() => setContext(key)}
                  className={`px-3 py-2.5 text-xs font-semibold rounded-lg border-2 transition-all flex items-center gap-2 ${
                    context === key 
                      ? 'bg-primary border-primary text-white shadow-md' 
                      : 'bg-white border-slate-100 text-slate-500 hover:border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {key === 'peer' && <Users className="w-3.5 h-3.5" />}
                  {key === 'leader-sub' && <UserCircle2 className="w-3.5 h-3.5" />}
                  {key === 'cross-dept' && <Building2 className="w-3.5 h-3.5" />}
                  {key === 'customer' && <Headphones className="w-3.5 h-3.5" />}
                  <span className="truncate">{CONTEXT_LABELS[key].split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </section>

          <section>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">The Statement (Position)</label>
            <textarea
              value={statement}
              onChange={(e) => setStatement(e.target.value)}
              placeholder="예: '이 일정으로는 도저히 작업 못 합니다...'"
              className="w-full h-48 p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm resize-none focus:ring-2 focus:ring-accent focus:outline-none transition-all placeholder:text-slate-300"
            />
            {error && (
              <p className="text-red-500 text-[10px] mt-2 flex items-center gap-1 font-bold">
                <AlertCircle className="w-3 h-3" /> {error}
              </p>
            )}
          </section>

          <button
            onClick={handleAnalyze}
            disabled={isLoading}
            className="w-full py-4 bg-accent text-white font-bold rounded-xl shadow-lg shadow-emerald-100 hover:bg-emerald-600 active:scale-[0.97] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <BrainCircuit className="w-5 h-5" />
            )}
            Analyze Conflict
          </button>
        </div>

        <div className="pt-6 mt-6 border-t border-slate-100 text-[10px] text-slate-400 font-mono tracking-tighter">
          Harvard Negotiation Project Framework v2.4
        </div>
      </aside>

      {/* Main Content: Analysis Results */}
      <main className="flex-1 p-6 md:p-10 flex flex-col min-h-screen overflow-x-hidden">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-6">
          <div className="animate-in fade-in slide-in-from-left duration-700">
            <h2 className="text-4xl font-black text-primary tracking-tight mb-2">P2I Analysis Report</h2>
            <p className="text-slate-500 font-medium italic">Harvard Negotiation Strategy: Uncovering the 'Why' behind the 'What'</p>
          </div>
          
          <div className="flex items-center gap-6 self-end md:self-auto animate-in fade-in slide-in-from-right duration-700">
            {result && (
              <div className="text-right">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Emotional Climax</div>
                <div className="flex items-center gap-2">
                  <span className={`font-black text-xs uppercase tracking-wider ${
                    result.emotionLevel === 'High' ? 'text-rose-600' : 
                    result.emotionLevel === 'Medium' ? 'text-amber-500' : 'text-emerald-500'
                  }`}>
                    {result.emotionLevel === 'High' ? '🔴 HIGH' : 
                     result.emotionLevel === 'Medium' ? '🟡 MEDIUM' : '🟢 LOW'}
                  </span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div 
                        key={i} 
                        className={`w-1.5 h-5 rounded-full transition-all duration-500 ${
                          i <= (result.emotionLevel === 'High' ? 5 : result.emotionLevel === 'Medium' ? 3 : 1)
                            ? result.emotionLevel === 'High' ? 'bg-rose-500' : 
                              result.emotionLevel === 'Medium' ? 'bg-amber-500' : 'bg-emerald-500'
                            : 'bg-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div className="flex gap-2">
              <button onClick={copyToClipboard} className="p-3 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 transition-all shadow-sm hover:shadow-md active:scale-95">
                <Copy className="w-5 h-5 text-slate-600" />
              </button>
              <button onClick={() => window.print()} className="p-3 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 transition-all shadow-sm hover:shadow-md active:scale-95">
                <Printer className="w-5 h-5 text-slate-600" />
              </button>
            </div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col items-center justify-center text-slate-300"
            >
              <div className="loading-pulse w-40 h-40 rounded-[2.5rem] bg-white shadow-2xl shadow-slate-100 flex items-center justify-center border border-slate-100">
                <BrainCircuit className="w-16 h-16 text-accent" />
              </div>
              <p className="mt-10 font-bold text-slate-400 tracking-[0.4em] text-sm">DECODING CONFLICT INTERESTS...</p>
            </motion.div>
          ) : result ? (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex-1 w-full max-w-[1600px] mx-auto grid grid-cols-12 grid-rows-1 md:grid-rows-6 gap-5 h-full min-h-[600px]"
            >
              {/* Top Banner: Position (Wide) */}
              <div className="col-span-12 md:row-span-2 bg-primary text-white p-10 rounded-[2rem] relative overflow-hidden group shadow-2xl flex flex-col justify-center">
                <BrainCircuit className="absolute -right-10 -top-10 w-48 h-48 text-white/5 rotate-12 transition-transform duration-1000 group-hover:rotate-0" />
                <div className="relative z-10">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 block">1. Summarized Position (What they say)</label>
                  <p className="text-2xl md:text-3xl font-bold leading-tight text-white/95 max-w-4xl">
                    "{result.positionSummary}"
                  </p>
                </div>
              </div>

              {/* Middle Section: Interests Analysis (Horizontal Flow) */}
              <div className="col-span-12 md:col-span-7 md:row-span-4 bg-white border border-slate-200 p-8 rounded-[2rem] shadow-sm flex flex-col">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-8 block underline underline-offset-[12px] decoration-accent decoration-2">2. Deep Interests Analysis (The 'Why')</label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 flex-1">
                  <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 flex flex-col hover:bg-emerald-50/50 transition-colors">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      </div>
                      <span className="font-black text-xs text-slate-700 uppercase tracking-widest">Needs (필요)</span>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed font-semibold">{result.interests.needs}</p>
                  </div>

                  <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 flex flex-col hover:bg-rose-50/50 transition-colors">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-8 h-8 bg-rose-100 rounded-full flex items-center justify-center">
                        <AlertCircle className="w-5 h-5 text-rose-600" />
                      </div>
                      <span className="font-black text-xs text-slate-700 uppercase tracking-widest">Fears (두려움)</span>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed font-semibold">{result.interests.fears}</p>
                  </div>

                  <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 flex flex-col hover:bg-blue-50/50 transition-colors">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <ChevronDown className="w-5 h-5 text-blue-600" />
                      </div>
                      <span className="font-black text-xs text-slate-700 uppercase tracking-widest">Desires (바람)</span>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed font-semibold">{result.interests.desires}</p>
                  </div>
                </div>
                <div className="mt-8 flex items-center gap-5 p-6 bg-emerald-500/5 rounded-2xl border border-emerald-500/10">
                   <div className="bg-emerald-600 text-white text-[10px] font-black px-3 py-1 rounded-lg tracking-widest shadow-sm">INSIGHT</div>
                   <p className="text-sm text-emerald-800 leading-relaxed font-bold">
                     표면적인 공격성은 사실 <span className="underline decoration-emerald-500/30 underline-offset-4 decoration-2">실패에 대한 불안</span>과 <span className="underline decoration-emerald-500/30 underline-offset-4 decoration-2">인정받고 싶은 욕구</span>가 충돌하며 발생하는 방어 기제입니다.
                   </p>
                </div>
              </div>

              {/* Right Section: Solutions (Widescreen Cards) */}
              <div className="col-span-12 md:col-span-5 md:row-span-4 flex flex-col gap-5">
                <div className="flex-1 bg-white border border-slate-200 p-8 rounded-[2rem] flex flex-col shadow-sm relative overflow-hidden group">
                  <div className="flex justify-between items-center mb-6">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Step 1: Active Listening</label>
                    <span className="bg-blue-100 text-blue-700 text-[10px] font-black px-3 py-1 rounded-full uppercase">Empathy</span>
                  </div>
                  <blockquote className="flex-1 italic text-2xl text-slate-800 border-l-[6px] border-accent pl-8 py-2 my-auto leading-tight font-bold">
                     "{result.activeListening}"
                  </blockquote>
                  <div className="text-[11px] font-bold text-slate-400 mt-6 bg-slate-50 p-4 rounded-2xl">
                    💡 <span className="text-slate-600">Tip:</span> 상대의 감정을 인정해주어 방어적 태도를 완화합니다.
                  </div>
                </div>

                <div className="flex-1 bg-accent p-8 rounded-[2rem] flex flex-col text-white shadow-xl shadow-emerald-200 relative group">
                  <div className="flex justify-between items-center mb-6">
                    <label className="text-[11px] font-black text-white/50 uppercase tracking-widest">Step 2: Reframing Question</label>
                    <span className="bg-white/20 text-white text-[10px] font-black px-3 py-1 rounded-full backdrop-blur-sm uppercase tracking-widest">Focus Forward</span>
                  </div>
                  <blockquote className="flex-1 font-black text-2xl leading-tight my-auto group-hover:scale-[1.01] transition-transform duration-500">
                    "{result.reframedQuestion}"
                  </blockquote>
                  <div className="text-[11px] font-bold text-emerald-100 mt-6 bg-white/10 p-4 rounded-2xl backdrop-blur-sm">
                     💡 <span className="text-white">Tip:</span> 비난을 멈추고 공동의 목표를 향한 해결책을 유도합니다.
                  </div>
                </div>
              </div>

            </motion.div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 animate-pulse">
               <div className="w-24 h-24 rounded-[2rem] border-2 border-dashed border-slate-200 flex items-center justify-center mb-8 bg-white/50">
                 <BrainCircuit className="w-10 h-10 opacity-20" />
               </div>
               <p className="text-lg font-bold tracking-tight">왼쪽 입력창에서 대화를 시작하여 갈등의 실마리를 찾으세요.</p>
               <p className="text-sm mt-2 opacity-60">P2I Converter will guide you to a win-win negotiation.</p>
            </div>
          )}
        </AnimatePresence>
      </main>
      <footer className="px-6 py-8 border-t border-slate-100 text-center text-[10px] text-slate-400 font-mono tracking-widest uppercase">
        &copy; 2026 P2I Converter Engine • Harvard Negotiation Project Framework
      </footer>
    </div>
  );
}
