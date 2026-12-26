import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookMarked,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileCode2,
  HelpCircle,
  Sparkles,
  Target,
  XCircle,
} from 'lucide-react';
import type { LessonChapter, WeekLearningContent } from '../types';

interface LessonReaderProps {
  content: WeekLearningContent;
  readLessonIds: string[];
  onToggleLessonRead: (lessonId: string, forceRead?: boolean) => void;
  onGoToPractice: () => void;
  onNotify: (msg: string) => void;
}

// 輕量行內格式渲染：支援 **粗體**、`行內代碼` 與換行
function renderRichText(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\n)/g);
  return parts.map((part, idx) => {
    if (part === '\n') {
      return <br key={idx} />;
    }
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-slate-900 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-slate-100 dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 font-mono text-[12px]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const LessonReader: React.FC<LessonReaderProps> = ({
  content,
  readLessonIds,
  onToggleLessonRead,
  onGoToPractice,
  onNotify,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [quizSelections, setQuizSelections] = useState<Record<string, number>>({});

  // 切換週次時，自動定位到第一個尚未閱讀的章節（若全讀完則停在第一章）
  useEffect(() => {
    const firstUnreadIdx = content.chapters.findIndex((c) => !readLessonIds.includes(c.id));
    setActiveIndex(firstUnreadIdx >= 0 ? firstUnreadIdx : 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content.weekNumber]);

  const chapter: LessonChapter = content.chapters[activeIndex] || content.chapters[0];
  const isChapterRead = readLessonIds.includes(chapter.id);
  const readCount = content.chapters.filter((c) => readLessonIds.includes(c.id)).length;
  const totalMinutes = content.chapters.reduce((s, c) => s + c.readMinutes, 0);
  const selectedQuizOpt = quizSelections[chapter.id];
  const hasAnsweredQuiz = selectedQuizOpt !== undefined;
  const isQuizCorrect = hasAnsweredQuiz && selectedQuizOpt === chapter.quiz.correctIndex;

  const handleCopyTemplate = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      onNotify('已複製實戰範本至剪貼簿');
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      onNotify('複製失敗，請手動選取文字複製');
    }
  };

  const handleCompleteAndNext = () => {
    if (!isChapterRead) {
      onToggleLessonRead(chapter.id, true);
    }
    if (activeIndex < content.chapters.length - 1) {
      setActiveIndex(activeIndex + 1);
      window.scrollTo({ top: 180, behavior: 'smooth' });
    } else {
      onGoToPractice();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="space-y-5">
      {/* 本週核心學習目標 */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Target className="w-4 h-4 text-indigo-500" />
            本週核心學習目標（精讀完這 {content.chapters.length} 章你將掌握）
          </h3>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            全章精讀約 {totalMinutes} 分鐘 · 已讀 {readCount}/{content.chapters.length} 章
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {content.learningGoals.map((goal, idx) => (
            <div
              key={idx}
              className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-200 leading-relaxed flex items-start gap-2"
            >
              <span className="w-5 h-5 rounded-full bg-indigo-600/10 text-indigo-600 dark:text-indigo-300 font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <span>{goal}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 章節目錄導覽列 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {content.chapters.map((ch, idx) => {
          const active = idx === activeIndex;
          const read = readLessonIds.includes(ch.id);
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`p-4 rounded-2xl text-left border transition-all cursor-pointer ${
                active
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : read
                    ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200/80 dark:border-emerald-500/30 hover:border-indigo-300'
                    : 'bg-white dark:bg-[#111827] border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/40'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                    active
                      ? 'bg-white/20 text-white'
                      : read
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  第 {idx + 1} 章 · {ch.readMinutes} min
                </span>
                {read && (
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 ${
                      active ? 'text-emerald-200' : 'text-emerald-500'
                    }`}
                  />
                )}
              </div>
              <p
                className={`text-sm font-bold leading-snug line-clamp-2 ${
                  active ? 'text-white' : 'text-slate-900 dark:text-white'
                }`}
              >
                {ch.title}
              </p>
            </button>
          );
        })}
      </div>

      {/* 當前精讀章節主體卡片 */}
      <article className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-7">
        {/* 章節標題與已讀切換 */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200/80 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-1.5">
              <BookOpen className="w-4 h-4" />
              <span>
                第 {content.weekNumber} 週深度教材 · 第 {activeIndex + 1} / {content.chapters.length} 章
              </span>
              <span className="text-slate-400">· 約 {chapter.readMinutes} 分鐘精讀</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              {chapter.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onToggleLessonRead(chapter.id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer ${
              isChapterRead
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-indigo-500/15 hover:text-indigo-600'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {isChapterRead ? '已讀完本章' : '標記本章已讀'}
          </button>
        </div>

        {/* 一句話核心結論 */}
        <div className="p-4 rounded-xl bg-indigo-50/70 dark:bg-indigo-500/10 border-l-4 border-indigo-500 flex items-start gap-3">
          <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
          <p className="text-sm font-medium text-slate-800 dark:text-slate-100 leading-relaxed">
            {renderRichText(chapter.summary)}
          </p>
        </div>

        {/* 核心必懂名詞與白話原理卡 */}
        {chapter.concepts.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BookMarked className="w-4 h-4 text-violet-500" />
              本章核心概念速覽（先搞懂這些關鍵詞與實務含義）
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {chapter.concepts.map((c, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-slate-50/90 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 space-y-1.5"
                >
                  <p className="text-sm font-bold text-indigo-700 dark:text-indigo-300">
                    {c.term}
                  </p>
                  <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                    {renderRichText(c.definition)}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed pt-1 border-t border-slate-200/60 dark:border-slate-800">
                    <span className="font-semibold text-slate-600 dark:text-slate-300">實務舉例：</span>
                    {renderRichText(c.example)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 核心知識深度精講分段 */}
        <div className="space-y-6">
          {chapter.keyPoints.map((point, idx) => (
            <section key={idx} className="space-y-2.5">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-bold flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                {point.heading}
              </h3>
              <div className="text-sm text-slate-700 dark:text-slate-300 leading-7 pl-8.5">
                {renderRichText(point.body)}
              </div>
            </section>
          ))}
        </div>

        {/* 結構化對比表格（若有） */}
        {chapter.table && (
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800">
                  {chapter.table.headers.map((h, i) => (
                    <th
                      key={i}
                      className="px-4 py-3 font-bold text-slate-700 dark:text-slate-200"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
                {chapter.table.rows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40 transition-colors"
                  >
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-4 py-3 leading-relaxed ${
                          cIdx === 0
                            ? 'font-semibold text-slate-900 dark:text-white min-w-[120px]'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 真實感 B 端企業實戰案例拆解 */}
        <div className="p-5 rounded-2xl bg-sky-50/60 dark:bg-sky-950/25 border border-sky-200/80 dark:border-sky-500/25 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
            <Building2 className="w-4 h-4" />
            <span>B 端企業實戰案例拆解</span>
          </div>
          <h4 className="text-base font-bold text-slate-900 dark:text-white">
            {chapter.caseStudy.title}
          </h4>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 text-xs leading-relaxed">
            <div className="p-3.5 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-sky-200/50 dark:border-slate-800">
              <p className="font-bold text-slate-800 dark:text-slate-100 mb-1">1. 業務情境與痛點</p>
              <p className="text-slate-600 dark:text-slate-300">{renderRichText(chapter.caseStudy.scenario)}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-sky-200/50 dark:border-slate-800">
              <p className="font-bold text-indigo-700 dark:text-indigo-300 mb-1">2. 產品／技術落地解法</p>
              <p className="text-slate-600 dark:text-slate-300">{renderRichText(chapter.caseStudy.solution)}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-emerald-200/60 dark:border-emerald-500/25">
              <p className="font-bold text-emerald-700 dark:text-emerald-300 mb-1">3. 量化成效與關鍵啟示</p>
              <p className="text-slate-600 dark:text-slate-300">{renderRichText(chapter.caseStudy.outcome)}</p>
            </div>
          </div>
        </div>

        {/* 可直接複製的實戰範本 / Prompt / Schema（若有） */}
        {chapter.template && (
          <div className="rounded-xl overflow-hidden border border-slate-800 bg-[#0d1321] text-slate-100">
            <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-slate-900/90 border-b border-slate-800">
              <span className="text-xs font-semibold text-indigo-300 flex items-center gap-1.5">
                <FileCode2 className="w-4 h-4" />
                {chapter.template.title}
              </span>
              <button
                type="button"
                onClick={() => handleCopyTemplate(chapter.id, chapter.template!.content)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white/10 hover:bg-white/20 text-slate-100 transition-colors cursor-pointer"
              >
                {copiedId === chapter.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    已複製
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    一鍵複製範本
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 text-xs sm:text-[13px] leading-relaxed font-mono overflow-x-auto text-slate-200 whitespace-pre-wrap">
              {chapter.template.content}
            </pre>
          </div>
        )}

        {/* B 端實戰避坑警報條 */}
        <div className="p-4 rounded-xl bg-rose-50/70 dark:bg-rose-500/10 border border-rose-200/80 dark:border-rose-500/25 flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm leading-relaxed">
            <span className="font-bold text-rose-700 dark:text-rose-300 mr-1.5">
              B 端實戰避坑紅線：
            </span>
            <span className="text-slate-700 dark:text-slate-200">{chapter.b2bPitfall}</span>
          </div>
        </div>

        {/* 本章互動隨堂情境自測 */}
        <div className="p-5 rounded-2xl bg-slate-50/90 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-amber-500" />
              本章隨堂情境自測（立即檢驗是否真的學會）
            </h4>
            {hasAnsweredQuiz && (
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                  isQuizCorrect
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                }`}
              >
                {isQuizCorrect ? '回答正確！' : '觀念偏差，請看解析'}
              </span>
            )}
          </div>

          <p className="text-sm font-medium text-slate-800 dark:text-slate-100 leading-relaxed">
            {chapter.quiz.question}
          </p>

          <div className="space-y-2">
            {chapter.quiz.options.map((opt, oIdx) => {
              const isPicked = selectedQuizOpt === oIdx;
              const isCorrectOpt = oIdx === chapter.quiz.correctIndex;
              let optionStyle =
                'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-indigo-400';

              if (hasAnsweredQuiz) {
                if (isCorrectOpt) {
                  optionStyle =
                    'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-500 text-emerald-900 dark:text-emerald-100 font-medium';
                } else if (isPicked) {
                  optionStyle =
                    'bg-rose-50 dark:bg-rose-500/15 border-rose-400 text-rose-900 dark:text-rose-100';
                } else {
                  optionStyle =
                    'bg-white/50 dark:bg-slate-950/40 border-slate-200/60 dark:border-slate-800/60 text-slate-400';
                }
              }

              return (
                <button
                  key={oIdx}
                  type="button"
                  onClick={() =>
                    setQuizSelections((prev) => ({
                      ...prev,
                      [chapter.id]: oIdx,
                    }))
                  }
                  className={`w-full text-left px-4 py-3 rounded-xl border text-xs sm:text-sm transition-all flex items-start justify-between gap-3 cursor-pointer ${optionStyle}`}
                >
                  <span className="leading-relaxed">
                    <strong className="mr-2">{String.fromCharCode(65 + oIdx)}.</strong>
                    {opt}
                  </span>
                  {hasAnsweredQuiz && isCorrectOpt && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  )}
                  {hasAnsweredQuiz && isPicked && !isCorrectOpt && (
                    <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>

          {hasAnsweredQuiz && (
            <div className="p-3.5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              <strong className="text-indigo-600 dark:text-indigo-400 mr-1.5">深度解析：</strong>
              {renderRichText(chapter.quiz.explanation)}
            </div>
          )}
        </div>

        {/* 底部章節流轉動作列 */}
        <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {activeIndex > 0 && (
              <button
                type="button"
                onClick={() => {
                  setActiveIndex(activeIndex - 1);
                  window.scrollTo({ top: 180, behavior: 'smooth' });
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                ← 上一章
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleCompleteAndNext}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs transition-all cursor-pointer"
          >
            {activeIndex < content.chapters.length - 1 ? (
              <>
                {isChapterRead ? '閱讀下一章' : '標記已讀並進入下一章'}
                <ArrowRight className="w-4 h-4" />
              </>
            ) : (
              <>
                完成本週教材，前往實作打卡
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </article>
    </div>
  );
};
