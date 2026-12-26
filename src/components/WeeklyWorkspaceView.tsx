import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  BookOpenCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Circle,
  Clock,
  CopyPlus,
  ExternalLink,
  Eye,
  EyeOff,
  FileCheck2,
  HelpCircle,
  Lightbulb,
  ListChecks,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Star,
  Trash2,
  Wrench,
} from 'lucide-react';
import { CAPSTONE_PRESETS, COMPETENCY_META, PHASES, WEEKS } from '../data/curriculum';
import { WEEK_LESSONS } from '../data/lessons';
import type { TaskDefinition, TaskType, UserState } from '../types';
import { LessonReader } from './LessonReader';

export type WeekSubTab = 'learn' | 'practice' | 'interview';

interface WeeklyWorkspaceViewProps {
  weekNumber: number;
  initialSubTab?: WeekSubTab;
  state: UserState;
  onSelectWeek: (weekNumber: number) => void;
  onToggleLessonRead: (lessonId: string, forceRead?: boolean) => void;
  onToggleTask: (taskId: string, addEstimatedHours?: number) => void;
  onUpdateTaskReflection: (taskId: string, reflection: string) => void;
  onAddCustomTask: (weekNumber: number, task: Omit<TaskDefinition, 'id' | 'isCustom'>) => void;
  onDeleteCustomTask: (weekNumber: number, taskId: string) => void;
  onAdjustHours: (weekNumber: number, nextHours: number) => void;
  onUpdateNotes: (weekNumber: number, notes: string) => void;
  onToggleDeliverableCriterion: (weekNumber: number, index: number) => void;
  onUpdateDeliverable: (
    weekNumber: number,
    patch: Partial<{
      completed: boolean;
      artifactUrl: string;
      rating: number;
    }>
  ) => void;
  onJumpToDashboardCapstone: () => void;
  onNotify: (msg: string) => void;
}

const TASK_TYPE_META: Record<
  TaskType,
  { label: string; icon: React.ReactNode; badgeClass: string }
> = {
  study: {
    label: '理論輸入',
    icon: <BookOpen className="w-3 h-3" />,
    badgeClass: 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/20',
  },
  practice: {
    label: '動手實作',
    icon: <Wrench className="w-3 h-3" />,
    badgeClass: 'bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/20',
  },
  deliverable: {
    label: '核心產出',
    icon: <FileCheck2 className="w-3 h-3" />,
    badgeClass: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20',
  },
};

const NOTE_TEMPLATES = [
  {
    label: '+ Bad Case 歸因模板',
    content: `\n### Bad Case 歸因紀錄\n- **測試輸入**：\n- **預期結果**：\n- **實際翻車表現**：\n- **根因分類**：[ ] 檢索召回缺漏 / [ ] 文檔切分破表 / [ ] 上下文指令歧義 / [ ] 模型能力邊界\n- **修復動作與回歸驗證結果**：\n`,
  },
  {
    label: '+ 架構權衡 ADR 模板',
    content: `\n### 產品架構權衡決策（ADR）\n- **面對的取捨問題**：\n- **備選方案對比**：方案 A vs 方案 B\n- **最終採用與理由（成本 / 延遲 / 穩定性 / 權限）**：\n- **已知代價與兜底機制**：\n`,
  },
  {
    label: '+ STAR 面試素材模板',
    content: `\n### 面試深挖素材（STAR）\n- **S（B 端背景與痛點）**：\n- **T（關鍵目標與約束）**：\n- **A（我主導的技術/產品關鍵動作）**：\n- **R（量化評測或業務指標改善）**：\n`,
  },
];

type TimerMode = 'pomodoro25' | 'deep45' | 'stopwatch';

export const WeeklyWorkspaceView: React.FC<WeeklyWorkspaceViewProps> = ({
  weekNumber,
  initialSubTab = 'learn',
  state,
  onSelectWeek,
  onToggleLessonRead,
  onToggleTask,
  onUpdateTaskReflection,
  onAddCustomTask,
  onDeleteCustomTask,
  onAdjustHours,
  onUpdateNotes,
  onToggleDeliverableCriterion,
  onUpdateDeliverable,
  onJumpToDashboardCapstone,
  onNotify,
}) => {
  const week = WEEKS.find((w) => w.weekNumber === weekNumber) || WEEKS[0];
  const phase = PHASES.find((p) => p.id === week.phaseId) || PHASES[0];
  const learningContent = WEEK_LESSONS[week.weekNumber];
  const weekProgress = state.weeks[week.weekNumber];
  const allWeekTasks = [...week.tasks, ...(weekProgress?.customTasks || [])];
  const doneCount = allWeekTasks.filter((t) => state.tasks[t.id]?.completed).length;
  const weekPercent = Math.round((doneCount / Math.max(1, allWeekTasks.length)) * 100);

  const readChaptersCount = learningContent
    ? learningContent.chapters.filter((c) => state.readLessonIds.includes(c.id)).length
    : 0;
  const totalChaptersCount = learningContent ? learningContent.chapters.length : 0;

  // 週內三大頁籤：1. 深度教材精講（預設）｜2. 實作打卡與計時｜3. 面試高頻考點精解
  const [subTab, setSubTab] = useState<WeekSubTab>(initialSubTab);

  // 面試高分參考思路展開狀態
  const [revealedAnswers, setRevealedAnswers] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  // 任務展開狀態（預設展開第一個尚未完成的任務）
  const [expandedTaskIds, setExpandedTaskIds] = useState<Record<string, boolean>>({});
  useEffect(() => {
    const firstUndone = allWeekTasks.find((t) => !state.tasks[t.id]?.completed);
    setExpandedTaskIds(firstUndone ? { [firstUndone.id]: true } : {});
    setRevealedAnswers({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekNumber]);

  // 新增自訂任務表單
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskType, setNewTaskType] = useState<TaskType>('practice');
  const [newTaskHours, setNewTaskHours] = useState('1.5');
  const [newTaskGuide, setNewTaskGuide] = useState('');

  // 內建學習計時器
  const [timerMode, setTimerMode] = useState<TimerMode>('pomodoro25');
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const targetSeconds =
    timerMode === 'pomodoro25' ? 25 * 60 : timerMode === 'deep45' ? 45 * 60 : 0;

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;
        if (targetSeconds > 0 && next >= targetSeconds) {
          setTimerRunning(false);
          onNotify('計時階段完成！可點擊「寫入本週工時」累積實戰時數');
          return targetSeconds;
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, targetSeconds, onNotify]);

  const displayedSeconds =
    targetSeconds > 0 ? Math.max(0, targetSeconds - elapsedSeconds) : elapsedSeconds;
  const formatTime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (h > 0) {
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(
        2,
        '0'
      )}`;
    }
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleCommitTimerHours = () => {
    if (elapsedSeconds < 60) {
      onNotify('計時未滿 1 分鐘，或可直接使用下方 ±0.5h 快速登記');
      return;
    }
    const addedHours = Math.max(0.1, Number((elapsedSeconds / 3600).toFixed(2)));
    const nextHours = Number(((weekProgress?.loggedHours || 0) + addedHours).toFixed(2));
    onAdjustHours(week.weekNumber, nextHours);
    setTimerRunning(false);
    setElapsedSeconds(0);
    onNotify(`已將 ${addedHours}h 計入第 ${week.weekNumber} 週實投工時`);
  };

  const handleCreateCustomTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const parsedHours = Math.max(0.5, Number(newTaskHours) || 1);
    onAddCustomTask(week.weekNumber, {
      title: newTaskTitle.trim(),
      type: newTaskType,
      estimatedHours: parsedHours,
      guide: newTaskGuide.trim() || '個人自訂實作任務。',
    });
    setNewTaskTitle('');
    setNewTaskGuide('');
    setNewTaskHours('1.5');
    setShowAddTask(false);
    onNotify('已新增個人實作任務');
  };

  const appendTemplateToNotes = (snippet: string, switchToPractice = false) => {
    const existing = weekProgress?.notes || '';
    const next = existing.trim() ? `${existing.trimEnd()}\n${snippet}` : snippet.trimStart();
    onUpdateNotes(week.weekNumber, next);
    if (switchToPractice) {
      setSubTab('practice');
    }
    onNotify('已帶入本週復盤筆記區');
  };

  const activePreset = CAPSTONE_PRESETS.find((p) => p.id === state.capstonePreset);
  const isCapstoneWeek = week.weekNumber === 10 || week.weekNumber === 11;
  const criteriaCount = weekProgress?.deliverable.checkedCriteria.filter(Boolean).length || 0;
  const totalCriteria = week.deliverable.acceptanceCriteria.length;

  return (
    <div className="space-y-5 pb-12">
      {/* 頂部週次控制標頭 */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="text-xs font-bold px-2.5 py-1 rounded-full text-white"
              style={{ backgroundColor: phase.accentColor }}
            >
              階段 {phase.order} · {phase.shortTitle}
            </span>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              第 {week.weekNumber} 週 / 共 16 週
            </span>
            {week.competencies.map((c) => (
              <span
                key={c}
                className="text-[11px] px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 font-medium"
              >
                {COMPETENCY_META[c].shortLabel}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={week.weekNumber <= 1}
              onClick={() => onSelectWeek(week.weekNumber - 1)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              上一週
            </button>
            <button
              type="button"
              disabled={week.weekNumber >= 16}
              onClick={() => onSelectWeek(week.weekNumber + 1)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
            >
              下一週
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="mt-3.5 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              {week.title}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{week.subtitle}</p>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <div className="text-right">
              <p className="text-[11px] text-slate-400">本週投入 / 目標工時</p>
              <p className="text-base font-bold text-slate-900 dark:text-white">
                {(weekProgress?.loggedHours || 0).toFixed(1)}h{' '}
                <span className="text-xs font-normal text-slate-400">/ {week.targetHours}h</span>
              </p>
            </div>
            <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />
            <div className="text-right">
              <p className="text-[11px] text-slate-400">實作打卡進度</p>
              <p className="text-base font-bold text-indigo-600 dark:text-indigo-400">
                {doneCount}/{allWeekTasks.length}（{weekPercent}%）
              </p>
            </div>
          </div>
        </div>

        {/* 本週進度條 */}
        <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 mt-4 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${weekPercent}%`,
              backgroundColor: weekPercent === 100 ? '#10B981' : phase.accentColor,
            }}
          />
        </div>

        {/* 週內三段式學習流程切換列 */}
        <div className="mt-5 pt-4 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab('learn')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              subTab === 'learn'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-indigo-500/15 hover:text-indigo-600'
            }`}
          >
            <BookOpenCheck className="w-4 h-4" />
            1. 深度教材精講
            <span
              className={`text-[11px] px-2 py-0.5 rounded-full ${
                subTab === 'learn'
                  ? 'bg-white/20 text-white'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
              }`}
            >
              {readChaptersCount}/{totalChaptersCount} 章
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('practice')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              subTab === 'practice'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-indigo-500/15 hover:text-indigo-600'
            }`}
          >
            <ListChecks className="w-4 h-4" />
            2. 實作打卡與計時
            <span
              className={`text-[11px] px-2 py-0.5 rounded-full ${
                subTab === 'practice'
                  ? 'bg-white/20 text-white'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
              }`}
            >
              {doneCount}/{allWeekTasks.length} 項
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('interview')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              subTab === 'interview'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-indigo-500/15 hover:text-indigo-600'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            3. 面試高頻考點精解
            <span
              className={`text-[11px] px-2 py-0.5 rounded-full ${
                subTab === 'interview'
                  ? 'bg-white/20 text-white'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
              }`}
            >
              {learningContent?.interviewGuides.length || week.interviewQuestions.length} 題
            </span>
          </button>
        </div>
      </div>

      {/* W10–W11 王牌專案動態簡報（跨頁籤皆可見，提醒當前實戰題目） */}
      {isCapstoneWeek && (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/40 border border-emerald-200 dark:border-emerald-500/30">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                當前鎖定王牌實戰題目：
              </span>
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                {state.capstonePreset === 'custom'
                  ? state.customCapstoneTitle || '自訂 B 端業務閉環 Agent'
                  : activePreset?.name}
              </span>
            </div>
            <button
              type="button"
              onClick={onJumpToDashboardCapstone}
              className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:underline cursor-pointer"
            >
              切換／自訂王牌題目 →
            </button>
          </div>
          {state.capstonePreset === 'custom' ? (
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-2">
              {state.customCapstoneDesc || '可在總覽儀表板填寫你的自訂業務閉環說明。'}
            </p>
          ) : (
            activePreset && (
              <div className="mt-2.5 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-700 dark:text-slate-300">
                <div>
                  <span className="font-semibold text-slate-900 dark:text-white">閉環流程：</span>
                  {activePreset.workflowSummary}
                </div>
                <div>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    關鍵審批與目標指標：
                  </span>
                  {activePreset.hitlCheckpoint}（目標：{activePreset.evalMetrics.join('、')}）
                </div>
              </div>
            )
          )}
        </div>
      )}

      {/* ==================== 頁籤 1：深度教材精講 ==================== */}
      {subTab === 'learn' && learningContent && (
        <LessonReader
          content={learningContent}
          readLessonIds={state.readLessonIds}
          onToggleLessonRead={onToggleLessonRead}
          onGoToPractice={() => setSubTab('practice')}
          onNotify={onNotify}
        />
      )}

      {/* ==================== 頁籤 2：實作打卡、計時、產出物與復盤 ==================== */}
      {subTab === 'practice' && (
        <div className="space-y-5">
          {/* B 端視角精華提醒 */}
          <div className="p-4 sm:p-5 rounded-2xl bg-indigo-50/60 dark:bg-indigo-500/10 border border-indigo-200/60 dark:border-indigo-500/20 flex items-start gap-3">
            <Lightbulb className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                實作前心法｜B 端企業級關鍵視角
              </h3>
              <p className="text-sm text-slate-700 dark:text-slate-200 mt-1 leading-relaxed">
                {week.b2bInsight}
              </p>
            </div>
          </div>

          {/* 主操作區：左 8 欄（任務打卡 + 筆記） / 右 4 欄（計時器 + 硬產出物驗收） */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* 左側 8 欄 */}
            <div className="xl:col-span-8 space-y-5">
              {/* 實作任務打卡列表 */}
              <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 shadow-2xs">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      本週具體實作打卡清單
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      勾選即自動記錄打卡日期（累積連續天數）；點開每項可檢視具體實操步驟與寫下心得
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddTask((v) => !v)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 transition-colors cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    新增任務
                  </button>
                </div>

                {/* 新增自訂任務表單 */}
                {showAddTask && (
                  <form
                    onSubmit={handleCreateCustomTask}
                    className="mb-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-indigo-200 dark:border-indigo-500/30 space-y-3"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                      <input
                        type="text"
                        required
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        placeholder="輸入自訂實作任務名稱..."
                        className="sm:col-span-7 px-3 py-2 rounded-lg text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <select
                        value={newTaskType}
                        onChange={(e) => setNewTaskType(e.target.value as TaskType)}
                        className="sm:col-span-3 px-2.5 py-2 rounded-lg text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700"
                      >
                        <option value="study">理論輸入</option>
                        <option value="practice">動手實作</option>
                        <option value="deliverable">核心產出</option>
                      </select>
                      <input
                        type="number"
                        step="0.5"
                        min="0.5"
                        max="20"
                        value={newTaskHours}
                        onChange={(e) => setNewTaskHours(e.target.value)}
                        placeholder="小時"
                        className="sm:col-span-2 px-2.5 py-2 rounded-lg text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700"
                      />
                    </div>
                    <input
                      type="text"
                      value={newTaskGuide}
                      onChange={(e) => setNewTaskGuide(e.target.value)}
                      placeholder="補充操作步驟或驗收要點（選填）"
                      className="w-full px-3 py-2 rounded-lg text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowAddTask(false)}
                        className="px-3 py-1.5 rounded-lg text-xs text-slate-500 hover:bg-slate-200/70 dark:hover:bg-slate-800"
                      >
                        取消
                      </button>
                      <button
                        type="submit"
                        className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
                      >
                        儲存任務
                      </button>
                    </div>
                  </form>
                )}

                {/* 任務卡片清單 */}
                <div className="space-y-3">
                  {allWeekTasks.map((task) => {
                    const progress = state.tasks[task.id];
                    const isDone = Boolean(progress?.completed);
                    const isExpanded = Boolean(expandedTaskIds[task.id]);
                    const typeMeta = TASK_TYPE_META[task.type];

                    return (
                      <div
                        key={task.id}
                        className={`rounded-xl border transition-all ${
                          isDone
                            ? 'bg-emerald-50/40 dark:bg-emerald-500/5 border-emerald-200/80 dark:border-emerald-500/25'
                            : 'bg-slate-50/50 dark:bg-slate-900/50 border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/40'
                        }`}
                      >
                        <div className="p-3.5 sm:p-4 flex items-start gap-3">
                          <button
                            type="button"
                            onClick={() => onToggleTask(task.id)}
                            className="mt-0.5 shrink-0 cursor-pointer transition-transform active:scale-95"
                            aria-label={`切換完成狀態：${task.title}`}
                          >
                            {isDone ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                            ) : (
                              <Circle className="w-5 h-5 text-slate-300 dark:text-slate-600 hover:text-indigo-500" />
                            )}
                          </button>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span
                                className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border ${typeMeta.badgeClass}`}
                              >
                                {typeMeta.icon}
                                {typeMeta.label}
                              </span>
                              <span className="text-[11px] font-medium text-slate-400">
                                建議 {task.estimatedHours}h
                              </span>
                              {task.isCustom && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-500">
                                  自訂
                                </span>
                              )}
                              {isDone && progress?.completedAt && (
                                <span className="text-[11px] text-emerald-600 dark:text-emerald-400">
                                  已於 {progress.completedAt.slice(0, 10)} 打卡
                                </span>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                setExpandedTaskIds((prev) => ({
                                  ...prev,
                                  [task.id]: !prev[task.id],
                                }))
                              }
                              className="w-full text-left mt-1.5 cursor-pointer"
                            >
                              <p
                                className={`text-sm font-semibold leading-snug ${
                                  isDone
                                    ? 'line-through text-slate-500 dark:text-slate-400'
                                    : 'text-slate-900 dark:text-white'
                                }`}
                              >
                                {task.title}
                              </p>
                            </button>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            {!isDone && (
                              <button
                                type="button"
                                onClick={() => onToggleTask(task.id, task.estimatedHours)}
                                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 transition-colors cursor-pointer"
                                title={`完成打卡並自動將 +${task.estimatedHours}h 計入本週工時`}
                              >
                                <Check className="w-3 h-3" />
                                打卡 +{task.estimatedHours}h
                              </button>
                            )}
                            {task.isCustom && (
                              <button
                                type="button"
                                onClick={() => onDeleteCustomTask(week.weekNumber, task.id)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 cursor-pointer"
                                title="刪除自訂任務"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedTaskIds((prev) => ({
                                  ...prev,
                                  [task.id]: !prev[task.id],
                                }))
                              }
                              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800 cursor-pointer"
                              aria-label="展開步驟引導"
                            >
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4" />
                              ) : (
                                <ChevronDown className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="px-4 pb-4 pt-1 ml-8 space-y-3 border-t border-slate-200/60 dark:border-slate-800/70">
                            <div className="pt-2.5">
                              <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                                具體實作步驟與檢核指引
                              </p>
                              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                                {task.guide}
                              </p>
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                                單項實作心得／踩坑備註（自動存檔）
                              </label>
                              <input
                                type="text"
                                value={progress?.reflection || ''}
                                onChange={(e) => onUpdateTaskReflection(task.id, e.target.value)}
                                placeholder="記下這項任務的關鍵結論、實測數據或靈感..."
                                className="w-full px-3 py-1.5 rounded-lg text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 本週學習筆記與復盤區 */}
              <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      本週復盤筆記與面試素材沉澱
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      支援 Markdown 格式，停止輸入後自動寫入本機 JSON，匯出作品集時將一併收錄
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {NOTE_TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.label}
                        type="button"
                        onClick={() => appendTemplateToNotes(tpl.content)}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-500/15 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors cursor-pointer"
                      >
                        {tpl.label}
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  rows={9}
                  value={weekProgress?.notes || ''}
                  onChange={(e) => onUpdateNotes(week.weekNumber, e.target.value)}
                  placeholder={`記錄第 ${week.weekNumber} 週的實作數據、Bad Case 原因、架構權衡或面試回答草稿...`}
                  className="w-full p-4 rounded-xl text-sm leading-relaxed font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
                />
              </div>
            </div>

            {/* 右側 4 欄：計時器與工時登記 + 硬產出物驗收 */}
            <div className="xl:col-span-4 space-y-5">
              {/* 實作計時器與工時打卡卡 */}
              <div className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-sky-500" />
                    實作計時與工時登記
                  </h3>
                  <span className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                    本週 {(weekProgress?.loggedHours || 0).toFixed(1)}h
                  </span>
                </div>

                {/* 模式切換 */}
                <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900">
                  {(
                    [
                      { id: 'pomodoro25', label: '番茄 25m' },
                      { id: 'deep45', label: '深度 45m' },
                      { id: 'stopwatch', label: '正計時' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setTimerRunning(false);
                        setElapsedSeconds(0);
                        setTimerMode(m.id);
                      }}
                      className={`py-1.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                        timerMode === m.id
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                          : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {/* 時間數字與控制按鈕 */}
                <div className="text-center py-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800">
                  <div className="text-3xl font-bold font-mono tracking-wider text-slate-900 dark:text-white">
                    {formatTime(displayedSeconds)}
                  </div>
                  <div className="flex items-center justify-center gap-2 mt-3">
                    <button
                      type="button"
                      onClick={() => setTimerRunning((r) => !r)}
                      className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold text-white transition-colors cursor-pointer ${
                        timerRunning
                          ? 'bg-amber-500 hover:bg-amber-600'
                          : 'bg-indigo-600 hover:bg-indigo-700'
                      }`}
                    >
                      {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      {timerRunning ? '暫停' : '開始計時'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTimerRunning(false);
                        setElapsedSeconds(0);
                      }}
                      className="p-1.5 rounded-lg bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300/70 dark:hover:bg-slate-700 cursor-pointer"
                      title="重置計時器"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                    {elapsedSeconds >= 60 && (
                      <button
                        type="button"
                        onClick={handleCommitTimerHours}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        寫入工時
                      </button>
                    )}
                  </div>
                </div>

                {/* 快速手動增減工時 */}
                <div>
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-2">
                    快速手動調整本週已投入時數
                  </p>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[-0.5, 0.5, 1, 2].map((delta) => (
                      <button
                        key={delta}
                        type="button"
                        onClick={() => {
                          const next = Math.max(
                            0,
                            Number(((weekProgress?.loggedHours || 0) + delta).toFixed(2))
                          );
                          onAdjustHours(week.weekNumber, next);
                        }}
                        className="py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors cursor-pointer"
                      >
                        {delta > 0 ? `+${delta}h` : `${delta}h`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 本週硬產出物驗收卡 */}
              <div
                className={`p-5 rounded-2xl border shadow-2xs space-y-4 ${
                  weekProgress?.deliverable.completed
                    ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300/80 dark:border-emerald-500/35'
                    : 'bg-white dark:bg-[#111827] border-slate-200/80 dark:border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-emerald-500" />
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                        本週硬產出物驗收
                      </span>
                      {week.deliverable.isFlagship && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300">
                          王牌核心
                        </span>
                      )}
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-1.5">
                      {week.deliverable.title}
                    </h4>
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {week.deliverable.description}
                </p>

                {/* 驗收檢核點 */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    <span>達標驗收標準（Acceptance Criteria）</span>
                    <span>
                      {criteriaCount}/{totalCriteria}
                    </span>
                  </div>
                  {week.deliverable.acceptanceCriteria.map((criterion, idx) => {
                    const checked = Boolean(weekProgress?.deliverable.checkedCriteria[idx]);
                    return (
                      <label
                        key={idx}
                        className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50/90 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 cursor-pointer hover:border-emerald-400/60 transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => onToggleDeliverableCriterion(week.weekNumber, idx)}
                          className="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                        />
                        <span
                          className={`text-xs leading-relaxed ${
                            checked
                              ? 'line-through text-slate-400'
                              : 'text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {criterion}
                        </span>
                      </label>
                    );
                  })}
                </div>

                {/* 產出物連結 / 路徑 */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    產出物連結或本機檔案路徑（Notion / GitHub / Demo URL）
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={weekProgress?.deliverable.artifactUrl || ''}
                      onChange={(e) =>
                        onUpdateDeliverable(week.weekNumber, { artifactUrl: e.target.value })
                      }
                      placeholder="https://... 或本機路徑"
                      className="flex-1 px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    {/^https?:\/\//i.test(weekProgress?.deliverable.artifactUrl?.trim() || '') && (
                      <a
                        href={weekProgress?.deliverable.artifactUrl.trim()}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-indigo-600"
                        title="開啟連結"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                {/* 自評星級 */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    作品品質自評
                  </span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const active = (weekProgress?.deliverable.rating || 0) >= star;
                      return (
                        <button
                          key={star}
                          type="button"
                          onClick={() => onUpdateDeliverable(week.weekNumber, { rating: star })}
                          className="p-0.5 cursor-pointer transition-transform hover:scale-110"
                          aria-label={`${star} 顆星`}
                        >
                          <Star
                            className={`w-4 h-4 ${
                              active
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-300 dark:text-slate-700'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 完成交付按鈕 */}
                <button
                  type="button"
                  onClick={() =>
                    onUpdateDeliverable(week.weekNumber, {
                      completed: !weekProgress?.deliverable.completed,
                    })
                  }
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    weekProgress?.deliverable.completed
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs'
                      : 'bg-slate-900 dark:bg-indigo-600 text-white hover:bg-slate-800 dark:hover:bg-indigo-700'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {weekProgress?.deliverable.completed
                    ? '已交付收錄至作品集牆（點此取消）'
                    : '標記本週硬產出物已交付'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 頁籤 3：面試高頻考點與高分答題思路 ==================== */}
      {subTab === 'interview' && learningContent && (
        <div className="space-y-4">
          <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200/70 dark:border-amber-500/25 flex items-start gap-3">
            <HelpCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              <strong className="text-slate-900 dark:text-white">建議演練法：</strong>
              先自己開口用 90 秒構思結構化答案，再點擊「展開 B 端高分答題思路」核對關鍵維度是否漏掉；也可以一鍵將題目帶入本週復盤筆記，沉澱成自己的個人化口語回答！
            </div>
          </div>

          {learningContent.interviewGuides.map((guide, idx) => {
            const isRevealed = Boolean(revealedAnswers[idx]);
            return (
              <div
                key={idx}
                className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300">
                      W{week.weekNumber} 高頻面試題 Q{idx + 1}
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                      {guide.question}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      appendTemplateToNotes(
                        `\n### 面試演練｜Q${idx + 1}\n**題目**：${guide.question}\n**我的 90 秒結構化回答**：\n`,
                        true
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-indigo-500/15 hover:text-indigo-600 transition-colors shrink-0 cursor-pointer"
                  >
                    <CopyPlus className="w-3.5 h-3.5" />
                    帶入筆記練習
                  </button>
                </div>

                {/* 考官評分維度關鍵詞 */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] font-semibold text-slate-400 mr-1">
                    面試官評分維度：
                  </span>
                  {guide.keyDimensions.map((dim) => (
                    <span
                      key={dim}
                      className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300"
                    >
                      {dim}
                    </span>
                  ))}
                </div>

                {/* 展開 / 收合參考答題框架 */}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedAnswers((prev) => ({ ...prev, [idx]: !prev[idx] }))
                    }
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isRevealed
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700'
                    }`}
                  >
                    {isRevealed ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        隱藏高分答題思路
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        展開 B 端高分答題思路
                      </>
                    )}
                  </button>

                  {isRevealed && (
                    <div className="mt-4 p-4 sm:p-5 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-500/25">
                      <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300 mb-2">
                        參考高分回答架構：
                      </p>
                      <div className="text-sm text-slate-700 dark:text-slate-200 leading-7 whitespace-pre-line">
                        {guide.answerFramework}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
