import React, { useMemo } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  Sparkles,
  Target,
  TrendingUp,
  Briefcase,
} from 'lucide-react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import {
  CAPSTONE_PRESETS,
  COMPETENCY_META,
  PHASES,
  TOTAL_TARGET_HOURS,
  WEEKS,
} from '../data/curriculum';
import { TOTAL_LESSON_CHAPTERS } from '../data/lessons';
import type { CapstonePresetId, CompetencyKey, UserState } from '../types';
import { calculateStreak } from '../utils/storage';

interface DashboardViewProps {
  state: UserState;
  onToggleTask: (taskId: string) => void;
  onJumpToWeek: (weekNumber: number) => void;
  onSelectCapstone: (preset: CapstonePresetId) => void;
  onUpdateCustomCapstone: (title: string, desc: string) => void;
}

const COMPETENCY_KEYS: CompetencyKey[] = [
  'b2b_product',
  'llm_context',
  'rag_data',
  'agent_workflow',
  'evals_security',
  'business_career',
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  state,
  onToggleTask,
  onJumpToWeek,
  onSelectCapstone,
  onUpdateCustomCapstone,
}) => {
  const stats = useMemo(() => {
    const allTasks = WEEKS.flatMap((w) => [
      ...w.tasks.map((t) => ({ ...t, weekNumber: w.weekNumber, weekTitle: w.title })),
      ...(state.weeks[w.weekNumber]?.customTasks || []).map((t) => ({
        ...t,
        weekNumber: w.weekNumber,
        weekTitle: w.title,
      })),
    ]);
    const completedTasks = allTasks.filter((t) => state.tasks[t.id]?.completed);
    const totalHours = WEEKS.reduce(
      (sum, w) => sum + (state.weeks[w.weekNumber]?.loggedHours || 0),
      0
    );
    const completedDeliverables = WEEKS.filter(
      (w) => state.weeks[w.weekNumber]?.deliverable.completed
    ).length;

    // 找出第一個尚未全部完成的週次作為「當前焦點週」
    const focusWeek =
      WEEKS.find((w) => {
        const wt = [...w.tasks, ...(state.weeks[w.weekNumber]?.customTasks || [])];
        return wt.some((t) => !state.tasks[t.id]?.completed);
      }) || WEEKS[WEEKS.length - 1];

    // 接下來的 4 個待辦任務
    const nextTasks = allTasks.filter((t) => !state.tasks[t.id]?.completed).slice(0, 4);

    // 六維度能力分數（0-100）
    const radarData = COMPETENCY_KEYS.map((key) => {
      const relatedWeeks = WEEKS.filter((w) => w.competencies.includes(key));
      const relatedTasks = relatedWeeks.flatMap((w) => [
        ...w.tasks,
        ...(state.weeks[w.weekNumber]?.customTasks || []),
      ]);
      const done = relatedTasks.filter((t) => state.tasks[t.id]?.completed).length;
      const deliverableDone = relatedWeeks.filter(
        (w) => state.weeks[w.weekNumber]?.deliverable.completed
      ).length;
      const taskScore = relatedTasks.length > 0 ? (done / relatedTasks.length) * 80 : 0;
      const delivScore = relatedWeeks.length > 0 ? (deliverableDone / relatedWeeks.length) * 20 : 0;
      const score = Math.round(taskScore + delivScore);
      return {
        key,
        subject: COMPETENCY_META[key].shortLabel,
        fullLabel: COMPETENCY_META[key].label,
        score,
        fullMark: 100,
      };
    });

    // 最近 28 天打卡熱力陣列
    const checkinSet = new Set(state.checkinDates);
    const heatmapDays: Array<{ date: string; active: boolean }> = [];
    const today = new Date();
    for (let i = 27; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
        d.getDate()
      ).padStart(2, '0')}`;
      heatmapDays.push({ date: key, active: checkinSet.has(key) });
    }

    return {
      totalTasks: allTasks.length,
      completedCount: completedTasks.length,
      percent: Math.round((completedTasks.length / Math.max(1, allTasks.length)) * 100),
      totalHours,
      completedDeliverables,
      streak: calculateStreak(state.checkinDates),
      focusWeek,
      nextTasks,
      radarData,
      heatmapDays,
    };
  }, [state]);

  const activePreset = CAPSTONE_PRESETS.find((p) => p.id === state.capstonePreset);
  const ringRadius = 24;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - stats.percent / 100);

  return (
    <div className="space-y-6 pb-10">
      {/* 頂部主視覺 Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-700 text-white p-6 sm:p-7 shadow-sm">
        <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Enterprise B2B AI PM · 48 章深度教材 + 64 項實作打卡
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              從 B 端需求定義到生產級 Agent 交付
            </h2>
            <p className="text-sm text-indigo-100 leading-relaxed">
              當前焦點：<span className="font-semibold text-white">第 {stats.focusWeek.weekNumber} 週 — {stats.focusWeek.title}</span>（已精讀{' '}
              <span className="font-semibold text-white">
                {state.readLessonIds.length} / {TOTAL_LESSON_CHAPTERS}
              </span>{' '}
              章深度教材）。點入週次即可直接精讀教材、複製實戰範本並完成實作打卡。
            </p>
          </div>
          <button
            type="button"
            onClick={() => onJumpToWeek(stats.focusWeek.weekNumber)}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-indigo-700 font-semibold text-sm shadow-sm hover:bg-indigo-50 transition-all shrink-0 cursor-pointer"
          >
            閱讀第 {stats.focusWeek.weekNumber} 週教材
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 4 張 Bento KPI 卡片 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* 任務總進度 */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 shadow-2xs flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              實作任務總進度
            </p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {stats.completedCount}{' '}
              <span className="text-sm font-normal text-slate-400">/ {stats.totalTasks}</span>
            </p>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 font-medium">
              已完成 {stats.percent}% 核心任務
            </p>
          </div>
          <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
            <svg className="w-16 h-16 -rotate-90" viewBox="0 0 60 60">
              <circle
                cx="30"
                cy="30"
                r={ringRadius}
                fill="none"
                strokeWidth="5"
                className="stroke-slate-100 dark:stroke-slate-800"
              />
              <circle
                cx="30"
                cy="30"
                r={ringRadius}
                fill="none"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                className="stroke-indigo-600 dark:stroke-indigo-400 transition-all duration-700"
              />
            </svg>
            <span className="absolute text-xs font-bold text-slate-800 dark:text-slate-100">
              {stats.percent}%
            </span>
          </div>
        </div>

        {/* 累計投入工時 */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              累計實戰投入工時
            </p>
            <div className="p-2 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1.5">
            {stats.totalHours.toFixed(1)}{' '}
            <span className="text-sm font-normal text-slate-400">/ {TOTAL_TARGET_HOURS}h</span>
          </p>
          <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 mt-3 overflow-hidden">
            <div
              className="h-full rounded-full bg-sky-500 transition-all duration-500"
              style={{
                width: `${Math.min(100, Math.round((stats.totalHours / TOTAL_TARGET_HOURS) * 100))}%`,
              }}
            />
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
            剩餘計畫時數：{Math.max(0, TOTAL_TARGET_HOURS - stats.totalHours).toFixed(1)} 小時
          </p>
        </div>

        {/* 連續打卡 Streak + 28天熱力格 */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              連續打卡 Streak
            </p>
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1.5">
            {stats.streak}{' '}
            <span className="text-sm font-normal text-slate-400">
              天（累計 {state.checkinDates.length} 天）
            </span>
          </p>
          <div className="grid grid-cols-14 gap-1 mt-3" title="最近 28 天打卡記錄">
            {stats.heatmapDays.map((day) => (
              <div
                key={day.date}
                title={`${day.date}：${day.active ? '已打卡' : '未打卡'}`}
                className={`h-2.5 rounded-xs transition-colors ${
                  day.active
                    ? 'bg-emerald-500 dark:bg-emerald-400'
                    : 'bg-slate-100 dark:bg-slate-800'
                }`}
              />
            ))}
          </div>
        </div>

        {/* 硬產出物 */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              作品集硬產出物
            </p>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1.5">
            {stats.completedDeliverables}{' '}
            <span className="text-sm font-normal text-slate-400">/ 16 份</span>
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
            每完成 1 份即自動收錄於「作品集牆」，W14 一鍵匯出面試骨架。
          </p>
        </div>
      </div>

      {/* 中段雙欄：六維能力雷達圖 + 下一步快捷打卡 */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* 六維度雷達圖 */}
        <div className="xl:col-span-6 p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-indigo-500" />B 端 AI PM 六維能力成長雷達
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                隨每週實作任務打卡與產出物驗收自動成長（滿分 100）
              </p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="74%" data={stats.radarData}>
                <PolarGrid stroke={state.theme === 'dark' ? '#334155' : '#e2e8f0'} />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{
                    fill: state.theme === 'dark' ? '#cbd5e1' : '#475569',
                    fontSize: 12,
                    fontWeight: 500,
                  }}
                />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar
                  name="能力進度"
                  dataKey="score"
                  stroke="#6366f1"
                  strokeWidth={2}
                  fill="#6366f1"
                  fillOpacity={0.28}
                />
                <Tooltip
                  formatter={(value: number) => [`${value} 分`, '當前掌握度']}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid rgba(148,163,184,0.25)',
                    backgroundColor: state.theme === 'dark' ? '#0f172a' : '#ffffff',
                    color: state.theme === 'dark' ? '#f8fafc' : '#0f172a',
                    fontSize: '12px',
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mt-2">
            {stats.radarData.map((item) => (
              <div
                key={item.key}
                className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-300 font-medium truncate">
                    {item.subject}
                  </span>
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">
                    {item.score}
                  </span>
                </div>
                <div className="w-full h-1 rounded-full bg-slate-200 dark:bg-slate-800 mt-1.5 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-indigo-500 transition-all duration-500"
                    style={{ width: `${item.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 下一步實作快捷打卡 */}
        <div className="xl:col-span-6 p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 shadow-2xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Target className="w-4 h-4 text-emerald-500" />
                下一步實作快捷打卡
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                可直接在此勾選完成，或點右側跳入該週檢視詳細步驟引導
              </p>
            </div>
            <button
              type="button"
              onClick={() => onJumpToWeek(stats.focusWeek.weekNumber)}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              前往 W{stats.focusWeek.weekNumber} →
            </button>
          </div>

          <div className="space-y-2.5 flex-1">
            {stats.nextTasks.length === 0 ? (
              <div className="h-full min-h-48 flex flex-col items-center justify-center text-center p-6 rounded-xl bg-emerald-50/60 dark:bg-emerald-500/10 border border-emerald-200/60 dark:border-emerald-500/20">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mb-2" />
                <p className="font-bold text-slate-900 dark:text-white">
                  恭喜！全部 16 週實作任務皆已打卡完成
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  建議前往「作品集與產出物」一鍵匯出 Markdown 作品集，開啟求職投遞。
                </p>
              </div>
            ) : (
              stats.nextTasks.map((task) => {
                const isDone = Boolean(state.tasks[task.id]?.completed);
                return (
                  <div
                    key={task.id}
                    className="group p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/40 transition-all flex items-start gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      className="mt-0.5 text-slate-400 hover:text-emerald-500 transition-colors shrink-0 cursor-pointer"
                      aria-label={`打卡：${task.title}`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-300">
                          W{task.weekNumber}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          預估 {task.estimatedHours}h
                        </span>
                      </div>
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-100 mt-1 leading-snug">
                        {task.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                        {task.guide}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onJumpToWeek(task.weekNumber)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors shrink-0"
                      title="跳轉至該週詳情"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* W10–W11 王牌實戰專案題目選擇器 */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-violet-500" />
              第 10–11 週「B 端王牌實戰專案」題目鎖定
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              避開爛大街題目！選擇或自訂你的業務閉環 Agent，第 10–11 週工作台將同步帶入該場景的工具鏈與評測指標
            </p>
          </div>
          <button
            type="button"
            onClick={() => onJumpToWeek(10)}
            className="text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline self-start sm:self-center"
          >
            檢視 W10 實戰細節 →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          {CAPSTONE_PRESETS.map((preset) => {
            const selected = state.capstonePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectCapstone(preset.id)}
                className={`p-4 rounded-xl text-left border transition-all cursor-pointer ${
                  selected
                    ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-500/15 ring-1 ring-indigo-500/30'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      selected
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {preset.id === 'sales_agent'
                      ? '方向 A（推薦）'
                      : preset.id === 'contract_agent'
                        ? '方向 B'
                        : '方向 C'}
                  </span>
                  {selected && <CheckCircle2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />}
                </div>
                <p className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                  {preset.name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2">
                  {preset.tagline}
                </p>
              </button>
            );
          })}

          {/* 自訂選項 */}
          <button
            type="button"
            onClick={() => onSelectCapstone('custom')}
            className={`p-4 rounded-xl text-left border transition-all cursor-pointer ${
              state.capstonePreset === 'custom'
                ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-500/15 ring-1 ring-indigo-500/30'
                : 'border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/30 dark:bg-slate-900/30 hover:border-indigo-400'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                  state.capstonePreset === 'custom'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                自訂題目
              </span>
              {state.capstonePreset === 'custom' && (
                <CheckCircle2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              )}
            </div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              {state.customCapstoneTitle.trim() || '結合我自身產業的 B 端 Agent'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
              點擊可自訂你的垂直領域業務場景與閉環說明
            </p>
          </button>
        </div>

        {/* 選定方案的重點摘要或自訂編輯 */}
        {state.capstonePreset === 'custom' ? (
          <div className="mt-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                自訂王牌專案名稱
              </label>
              <input
                type="text"
                value={state.customCapstoneTitle}
                onChange={(e) => onUpdateCustomCapstone(e.target.value, state.customCapstoneDesc)}
                placeholder="例如：製造業供應鏈異常預警與採購協同 Agent"
                className="w-full px-3 py-2 rounded-lg text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                核心業務閉環與人工審批點
              </label>
              <input
                type="text"
                value={state.customCapstoneDesc}
                onChange={(e) => onUpdateCustomCapstone(state.customCapstoneTitle, e.target.value)}
                placeholder="例如：讀取 ERP 庫存 → 評估斷料風險 → 採購確認後發送補貨單"
                className="w-full px-3 py-2 rounded-lg text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        ) : (
          activePreset && (
            <div className="mt-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
              <div>
                <p className="font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  業務閉環流程（對象：{activePreset.targetRole}）
                </p>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {activePreset.workflowSummary}
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  核心工具鏈 & HITL 審批節點
                </p>
                <ul className="space-y-1 text-slate-600 dark:text-slate-400">
                  {activePreset.mcpTools.map((tool) => (
                    <li key={tool} className="font-mono text-[11px]">
                      • {tool}
                    </li>
                  ))}
                </ul>
                <p className="mt-1.5 text-amber-700 dark:text-amber-300 font-medium">
                  審批紅線：{activePreset.hitlCheckpoint}
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  面試亮點量化目標（Evals）
                </p>
                <ul className="space-y-1 text-emerald-700 dark:text-emerald-400">
                  {activePreset.evalMetrics.map((m) => (
                    <li key={m}>✓ {m}</li>
                  ))}
                </ul>
              </div>
            </div>
          )
        )}
      </div>

      {/* 5 大階段進度卡片 */}
      <div>
        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-3">
          五大階段進度全景
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3.5">
          {PHASES.map((phase) => {
            const phaseWeeks = WEEKS.filter((w) => w.phaseId === phase.id);
            const tasks = phaseWeeks.flatMap((w) => [
              ...w.tasks,
              ...(state.weeks[w.weekNumber]?.customTasks || []),
            ]);
            const done = tasks.filter((t) => state.tasks[t.id]?.completed).length;
            const pct = Math.round((done / Math.max(1, tasks.length)) * 100);
            const logged = phaseWeeks.reduce(
              (s, w) => s + (state.weeks[w.weekNumber]?.loggedHours || 0),
              0
            );
            const targetWeek =
              phaseWeeks.find((w) =>
                [...w.tasks, ...(state.weeks[w.weekNumber]?.customTasks || [])].some(
                  (t) => !state.tasks[t.id]?.completed
                )
              )?.weekNumber || phaseWeeks[0].weekNumber;

            return (
              <div
                key={phase.id}
                onClick={() => onJumpToWeek(targetWeek)}
                className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500/60 transition-all cursor-pointer flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-[11px] font-bold px-2 py-0.5 rounded-full text-white"
                      style={{ backgroundColor: phase.accentColor }}
                    >
                      階段 {phase.order}
                    </span>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      W{phase.weeks[0]}–W{phase.weeks[phase.weeks.length - 1]}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-2.5">
                    {phase.title}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                    {phase.subtitle}
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-slate-500 dark:text-slate-400">
                      {logged.toFixed(1)}/{phase.targetHours}h
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{pct}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: phase.accentColor }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
