import React, { useState } from 'react';
import {
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Compass,
  Database,
  LayoutDashboard,
  Moon,
  Sun,
  Layers,
  Menu,
  X,
} from 'lucide-react';
import { PHASES, TOTAL_TARGET_HOURS, WEEKS } from '../data/curriculum';
import type { UserState } from '../types';

export type ActiveTab = 'dashboard' | 'workspace' | 'portfolio' | 'resources';

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  state: UserState;
  onSelectWeek: (weekNumber: number) => void;
  onToggleTheme: () => void;
  onOpenDataModal: () => void;
  syncStatus: 'synced' | 'saving' | 'browser';
  mobileOpen: boolean;
  onSetMobileOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  state,
  onSelectWeek,
  onToggleTheme,
  onOpenDataModal,
  syncStatus,
  mobileOpen,
  onSetMobileOpen,
}) => {
  const [expandedPhases, setExpandedPhases] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    for (const p of PHASES) {
      map[p.id] = true;
    }
    return map;
  });

  const allTasks = WEEKS.flatMap((w) => [
    ...w.tasks,
    ...(state.weeks[w.weekNumber]?.customTasks || []),
  ]);
  const completedCount = allTasks.filter((t) => state.tasks[t.id]?.completed).length;
  const overallPercent = Math.round((completedCount / Math.max(1, allTasks.length)) * 100);
  const totalLoggedHours = WEEKS.reduce(
    (sum, w) => sum + (state.weeks[w.weekNumber]?.loggedHours || 0),
    0
  );

  const togglePhase = (phaseId: string) => {
    setExpandedPhases((prev) => ({ ...prev, [phaseId]: !prev[phaseId] }));
  };

  const navItems: Array<{
    id: ActiveTab;
    label: string;
    icon: React.ReactNode;
    badge?: string;
  }> = [
    {
      id: 'dashboard',
      label: '總覽儀表板',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      id: 'workspace',
      label: '16 週教材與實作',
      icon: <BookOpen className="w-4 h-4" />,
      badge: `W${state.selectedWeek}`,
    },
    {
      id: 'portfolio',
      label: '作品集與產出物',
      icon: <Briefcase className="w-4 h-4" />,
      badge: `${
        WEEKS.filter((w) => state.weeks[w.weekNumber]?.deliverable.completed).length
      }/16`,
    },
    {
      id: 'resources',
      label: '外部資源工具箱',
      icon: <Compass className="w-4 h-4" />,
    },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-[#0f1523] border-r border-slate-200/80 dark:border-slate-800/80">
      {/* Brand Header */}
      <div className="p-4 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-sm shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-bold tracking-tight text-slate-900 dark:text-white truncate">
                B2B AI PM Studio
              </h1>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    syncStatus === 'synced'
                      ? 'bg-emerald-500'
                      : syncStatus === 'saving'
                        ? 'bg-amber-400 animate-pulse'
                        : 'bg-sky-500'
                  }`}
                />
                <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {syncStatus === 'synced'
                    ? '本機 JSON 已同步'
                    : syncStatus === 'saving'
                      ? '正在儲存進度...'
                      : '雲端版 · 瀏覽器自動存檔'}
                </span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSetMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="關閉側邊欄"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 總體進度迷你條 */}
        <div className="mt-3.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-medium text-slate-600 dark:text-slate-300">
              16 週總進度
            </span>
            <span className="font-semibold text-indigo-600 dark:text-indigo-400">
              {overallPercent}% · {totalLoggedHours.toFixed(1)}/{TOTAL_TARGET_HOURS}h
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-500"
              style={{ width: `${overallPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* 主導航 */}
      <nav className="p-2.5 space-y-1 border-b border-slate-200/80 dark:border-slate-800/80">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                onSetMobileOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <span className="flex items-center gap-2.5">
                {item.icon}
                {item.label}
              </span>
              {item.badge && (
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${
                    isActive
                      ? 'bg-indigo-600 text-white dark:bg-indigo-500'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* 5 階段 × 16 週快速跳轉樹 */}
      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-2">
        <div className="px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          B 端專屬 16 週路線圖
        </div>
        {PHASES.map((phase) => {
          const isOpen = expandedPhases[phase.id];
          const phaseWeeks = WEEKS.filter((w) => w.phaseId === phase.id);
          const phaseTasks = phaseWeeks.flatMap((w) => [
            ...w.tasks,
            ...(state.weeks[w.weekNumber]?.customTasks || []),
          ]);
          const phaseDone = phaseTasks.filter((t) => state.tasks[t.id]?.completed).length;

          return (
            <div key={phase.id} className="space-y-0.5">
              <button
                type="button"
                onClick={() => togglePhase(phase.id)}
                className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
              >
                <span className="flex items-center gap-1.5 truncate">
                  {isOpen ? (
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  )}
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: phase.accentColor }}
                  />
                  <span className="truncate">
                    {phase.order}. {phase.shortTitle}
                  </span>
                </span>
                <span className="text-[10px] text-slate-400 shrink-0 ml-1">
                  {phaseDone}/{phaseTasks.length}
                </span>
              </button>

              {isOpen && (
                <div className="pl-3 space-y-0.5">
                  {phaseWeeks.map((week) => {
                    const wp = state.weeks[week.weekNumber];
                    const weekTasks = [...week.tasks, ...(wp?.customTasks || [])];
                    const done = weekTasks.filter((t) => state.tasks[t.id]?.completed).length;
                    const isAllDone = weekTasks.length > 0 && done === weekTasks.length;
                    const isSelected =
                      activeTab === 'workspace' && state.selectedWeek === week.weekNumber;

                    return (
                      <button
                        key={week.weekNumber}
                        type="button"
                        onClick={() => {
                          onSelectWeek(week.weekNumber);
                          onSelectTab('workspace');
                          onSetMobileOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left text-xs transition-all ${
                          isSelected
                            ? 'bg-indigo-600 text-white font-medium shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          {isAllDone ? (
                            <CheckCircle2
                              className={`w-3.5 h-3.5 shrink-0 ${
                                isSelected ? 'text-emerald-200' : 'text-emerald-500'
                              }`}
                            />
                          ) : (
                            <span
                              className={`w-4 h-4 rounded text-[10px] font-bold flex items-center justify-center shrink-0 ${
                                isSelected
                                  ? 'bg-white/20 text-white'
                                  : done > 0
                                    ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              {week.weekNumber}
                            </span>
                          )}
                          <span className="truncate">
                            {week.title.replace(/^【.*?】/, '')}
                          </span>
                        </span>
                        <span
                          className={`text-[10px] ml-1.5 shrink-0 ${
                            isSelected ? 'text-indigo-100' : 'text-slate-400'
                          }`}
                        >
                          {done}/{weekTasks.length}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 底部工具列 */}
      <div className="p-3 border-t border-slate-200/80 dark:border-slate-800/80 flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleTheme}
          className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-slate-700/80 transition-colors"
        >
          {state.theme === 'dark' ? (
            <>
              <Sun className="w-3.5 h-3.5 text-amber-400" />
              淺色模式
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-indigo-500" />
              深色模式
            </>
          )}
        </button>
        <button
          type="button"
          onClick={onOpenDataModal}
          className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-medium bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-slate-700/80 transition-colors"
        >
          <Database className="w-3.5 h-3.5 text-emerald-500" />
          備份／設定
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* 行動端頂部開啟按鈕 */}
      <div className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-white/90 dark:bg-[#0f1523]/90 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSetMobileOpen(true)}
            className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="開啟選單"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-bold text-sm text-slate-900 dark:text-white">
            B2B AI PM Studio
          </span>
        </div>
        <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
          {overallPercent}% · {totalLoggedHours.toFixed(1)}h
        </span>
      </div>

      {/* 桌機固定側欄 */}
      <aside className="hidden lg:block w-72 shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* 行動端抽屜 */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => onSetMobileOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
