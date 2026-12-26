import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Sparkles,
  Star,
} from 'lucide-react';
import { PHASES, WEEKS } from '../data/curriculum';
import type { UserState } from '../types';
import { downloadTextFile, generatePortfolioMarkdown } from '../utils/markdownExport';

interface PortfolioViewProps {
  state: UserState;
  onJumpToWeek: (weekNumber: number) => void;
  onNotify: (msg: string) => void;
}

type PortfolioFilter = 'all' | 'flagship' | 'completed' | 'pending';

export const PortfolioView: React.FC<PortfolioViewProps> = ({
  state,
  onJumpToWeek,
  onNotify,
}) => {
  const [filter, setFilter] = useState<PortfolioFilter>('all');

  const completedCount = WEEKS.filter(
    (w) => state.weeks[w.weekNumber]?.deliverable.completed
  ).length;

  const filteredWeeks = WEEKS.filter((w) => {
    const d = state.weeks[w.weekNumber]?.deliverable;
    if (filter === 'flagship') return Boolean(w.deliverable.isFlagship);
    if (filter === 'completed') return Boolean(d?.completed);
    if (filter === 'pending') return !d?.completed;
    return true;
  });

  const handleDownloadMd = () => {
    const md = generatePortfolioMarkdown(state);
    const dateTag = new Date().toISOString().slice(0, 10);
    downloadTextFile(`b2b-ai-pm-portfolio-${dateTag}.md`, md, 'text/markdown;charset=utf-8');
    onNotify('已下載完整 Markdown 作品集骨架');
  };

  const handleCopyMd = async () => {
    try {
      const md = generatePortfolioMarkdown(state);
      await navigator.clipboard.writeText(md);
      onNotify('已複製 Markdown 作品集到剪貼簿，可直接貼入 Notion / GitHub');
    } catch {
      onNotify('複製失敗，請改用「下載 .md」按鈕');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* 標頭與匯出列 */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-emerald-500" />
            B 端 AI PM 作品集與硬產出物牆
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            已完成 <strong className="text-emerald-600 dark:text-emerald-400">{completedCount} / 16</strong> 份硬產出物。每一週的實作交付都會匯聚於此，第 14 週可直接一鍵匯出為面試作品集骨架。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyMd}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            複製 Markdown
          </button>
          <button
            type="button"
            onClick={handleDownloadMd}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-xs cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            匯出作品集 (.md)
          </button>
        </div>
      </div>

      {/* 篩選膠囊 */}
      <div className="flex items-center gap-2 flex-wrap">
        {(
          [
            { id: 'all', label: `全部產出 (${WEEKS.length})` },
            { id: 'flagship', label: '王牌核心作品' },
            { id: 'completed', label: `已交付 (${completedCount})` },
            { id: 'pending', label: `待完成 (${WEEKS.length - completedCount})` },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              filter === item.id
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white dark:bg-[#111827] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-indigo-300'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* 卡片網格 */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredWeeks.map((week) => {
          const phase = PHASES.find((p) => p.id === week.phaseId);
          const deliv = state.weeks[week.weekNumber]?.deliverable;
          const criteriaDone = deliv?.checkedCriteria.filter(Boolean).length || 0;
          const criteriaTotal = week.deliverable.acceptanceCriteria.length;
          const hasValidUrl = /^https?:\/\//i.test(deliv?.artifactUrl?.trim() || '');

          return (
            <div
              key={week.weekNumber}
              className={`p-5 rounded-2xl border flex flex-col justify-between gap-4 transition-all ${
                deliv?.completed
                  ? 'bg-emerald-50/40 dark:bg-emerald-950/15 border-emerald-300/70 dark:border-emerald-500/30'
                  : week.deliverable.isFlagship
                    ? 'bg-white dark:bg-[#111827] border-amber-300/80 dark:border-amber-500/35'
                    : 'bg-white dark:bg-[#111827] border-slate-200/80 dark:border-slate-800'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="text-[11px] font-bold px-2 py-0.5 rounded-full text-white"
                      style={{ backgroundColor: phase?.accentColor || '#6366F1' }}
                    >
                      W{week.weekNumber}
                    </span>
                    {week.deliverable.isFlagship && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300">
                        <Sparkles className="w-3 h-3" />
                        履歷王牌
                      </span>
                    )}
                  </div>
                  {deliv?.completed ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" />
                      已交付
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400">待完成</span>
                  )}
                </div>

                <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-3 leading-snug">
                  {week.deliverable.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed line-clamp-3">
                  {week.deliverable.description}
                </p>
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-200/70 dark:border-slate-800">
                {/* 驗收標準與星級 */}
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400">
                    驗收檢核：<strong className="text-slate-800 dark:text-slate-200">{criteriaDone}/{criteriaTotal}</strong>
                  </span>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          (deliv?.rating || 0) >= s
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-200 dark:text-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* 連結與跳轉 */}
                <div className="flex items-center justify-between gap-2">
                  {deliv?.artifactUrl?.trim() ? (
                    hasValidUrl ? (
                      <a
                        href={deliv.artifactUrl.trim()}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline truncate"
                      >
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{deliv.artifactUrl.trim()}</span>
                      </a>
                    ) : (
                      <span className="text-xs font-mono text-slate-500 truncate">
                        {deliv.artifactUrl.trim()}
                      </span>
                    )
                  ) : (
                    <span className="text-xs text-slate-400">尚未填寫產出物連結</span>
                  )}

                  <button
                    type="button"
                    onClick={() => onJumpToWeek(week.weekNumber)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 shrink-0 cursor-pointer"
                  >
                    編輯
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
