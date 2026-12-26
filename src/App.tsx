import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Sidebar, type ActiveTab } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { WeeklyWorkspaceView, type WeekSubTab } from './components/WeeklyWorkspaceView';
import { PortfolioView } from './components/PortfolioView';
import { ResourcesView } from './components/ResourcesView';
import { DataModal } from './components/DataModal';
import type { CapstonePresetId, ResourceItem, TaskDefinition, UserState } from './types';
import {
  createInitialUserState,
  getTodayKey,
  loadUserState,
  saveUserStateToServer,
} from './utils/storage';

export function App() {
  const [state, setState] = useState<UserState | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [weekSubTab, setWeekSubTab] = useState<WeekSubTab>('learn');
  const [syncStatus, setSyncStatus] = useState<'synced' | 'saving' | 'browser'>('synced');
  const [dataFilePath, setDataFilePath] = useState<string | undefined>(undefined);
  const [lastSavedAt, setLastSavedAt] = useState<string | undefined>(undefined);
  const [dataModalOpen, setDataModalOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const isFirstLoadRef = useRef(true);
  const saveTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  // 啟動時從本機伺服器（data/progress.json）載入學習狀態
  useEffect(() => {
    let active = true;
    loadUserState().then((res) => {
      if (!active) return;
      setState(res.state);
      setDataFilePath(res.dataFile);
      setSyncStatus(res.dataFile ? 'synced' : 'browser');
      setLastSavedAt(res.state.updatedAt);
    });
    return () => {
      active = false;
    };
  }, []);

  // 同步 HTML 深色模式 class
  useEffect(() => {
    if (!state) return;
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state]);

  // 狀態變更時自動 debounce 400ms 持久化至本機 JSON
  useEffect(() => {
    if (!state) return;
    if (isFirstLoadRef.current) {
      isFirstLoadRef.current = false;
      return;
    }

    setSyncStatus('saving');
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(async () => {
      const result = await saveUserStateToServer(state);
      if (result.ok && result.mode === 'server') {
        setSyncStatus('synced');
        if (result.savedAt) setLastSavedAt(result.savedAt);
        if (result.dataFile) setDataFilePath(result.dataFile);
      } else {
        setSyncStatus('browser');
        if (result.savedAt) setLastSavedAt(result.savedAt);
      }
    }, 350);

    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [state]);

  const updateState = useCallback((updater: (prev: UserState) => UserState) => {
    setState((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      return {
        ...next,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const recordTodayCheckin = (dates: string[]): string[] => {
    const today = getTodayKey();
    if (dates.includes(today)) return dates;
    return [...dates, today].sort();
  };

  const handleToggleTask = useCallback(
    (taskId: string, addEstimatedHours?: number) => {
      updateState((prev) => {
        const current = prev.tasks[taskId];
        const nextCompleted = !current?.completed;
        const nextCheckinDates = nextCompleted
          ? recordTodayCheckin(prev.checkinDates)
          : prev.checkinDates;

        let nextWeeks = prev.weeks;
        if (nextCompleted && addEstimatedHours && addEstimatedHours > 0) {
          const weekNum = prev.selectedWeek;
          const wp = prev.weeks[weekNum];
          if (wp) {
            nextWeeks = {
              ...prev.weeks,
              [weekNum]: {
                ...wp,
                loggedHours: Number((wp.loggedHours + addEstimatedHours).toFixed(2)),
              },
            };
          }
        }

        return {
          ...prev,
          checkinDates: nextCheckinDates,
          weeks: nextWeeks,
          tasks: {
            ...prev.tasks,
            [taskId]: {
              ...current,
              completed: nextCompleted,
              completedAt: nextCompleted ? new Date().toISOString() : undefined,
            },
          },
        };
      });
      if (addEstimatedHours) {
        notify(`任務已打卡完成，並自動計入 +${addEstimatedHours}h 工時`);
      }
    },
    [updateState, notify]
  );

  const handleUpdateTaskReflection = useCallback(
    (taskId: string, reflection: string) => {
      updateState((prev) => ({
        ...prev,
        tasks: {
          ...prev.tasks,
          [taskId]: {
            completed: Boolean(prev.tasks[taskId]?.completed),
            completedAt: prev.tasks[taskId]?.completedAt,
            reflection,
          },
        },
      }));
    },
    [updateState]
  );

  const handleAddCustomTask = useCallback(
    (weekNumber: number, task: Omit<TaskDefinition, 'id' | 'isCustom'>) => {
      const id = `custom-w${weekNumber}-${Date.now()}`;
      updateState((prev) => ({
        ...prev,
        weeks: {
          ...prev.weeks,
          [weekNumber]: {
            ...prev.weeks[weekNumber],
            customTasks: [
              ...(prev.weeks[weekNumber]?.customTasks || []),
              { ...task, id, isCustom: true },
            ],
          },
        },
      }));
    },
    [updateState]
  );

  const handleDeleteCustomTask = useCallback(
    (weekNumber: number, taskId: string) => {
      updateState((prev) => {
        const nextTasks = { ...prev.tasks };
        delete nextTasks[taskId];
        return {
          ...prev,
          tasks: nextTasks,
          weeks: {
            ...prev.weeks,
            [weekNumber]: {
              ...prev.weeks[weekNumber],
              customTasks: (prev.weeks[weekNumber]?.customTasks || []).filter(
                (t) => t.id !== taskId
              ),
            },
          },
        };
      });
      notify('已刪除自訂任務');
    },
    [updateState, notify]
  );

  const handleAdjustHours = useCallback(
    (weekNumber: number, nextHours: number) => {
      updateState((prev) => ({
        ...prev,
        checkinDates:
          nextHours > (prev.weeks[weekNumber]?.loggedHours || 0)
            ? recordTodayCheckin(prev.checkinDates)
            : prev.checkinDates,
        weeks: {
          ...prev.weeks,
          [weekNumber]: {
            ...prev.weeks[weekNumber],
            loggedHours: nextHours,
          },
        },
      }));
    },
    [updateState]
  );

  const handleUpdateNotes = useCallback(
    (weekNumber: number, notes: string) => {
      updateState((prev) => ({
        ...prev,
        weeks: {
          ...prev.weeks,
          [weekNumber]: {
            ...prev.weeks[weekNumber],
            notes,
          },
        },
      }));
    },
    [updateState]
  );

  const handleToggleDeliverableCriterion = useCallback(
    (weekNumber: number, index: number) => {
      updateState((prev) => {
        const wp = prev.weeks[weekNumber];
        const nextCriteria = [...wp.deliverable.checkedCriteria];
        nextCriteria[index] = !nextCriteria[index];
        return {
          ...prev,
          checkinDates: nextCriteria[index]
            ? recordTodayCheckin(prev.checkinDates)
            : prev.checkinDates,
          weeks: {
            ...prev.weeks,
            [weekNumber]: {
              ...wp,
              deliverable: {
                ...wp.deliverable,
                checkedCriteria: nextCriteria,
                updatedAt: new Date().toISOString(),
              },
            },
          },
        };
      });
    },
    [updateState]
  );

  const handleUpdateDeliverable = useCallback(
    (
      weekNumber: number,
      patch: Partial<{ completed: boolean; artifactUrl: string; rating: number }>
    ) => {
      updateState((prev) => {
        const wp = prev.weeks[weekNumber];
        return {
          ...prev,
          checkinDates: patch.completed
            ? recordTodayCheckin(prev.checkinDates)
            : prev.checkinDates,
          weeks: {
            ...prev.weeks,
            [weekNumber]: {
              ...wp,
              deliverable: {
                ...wp.deliverable,
                ...patch,
                updatedAt: new Date().toISOString(),
              },
            },
          },
        };
      });
      if (patch.completed === true) {
        notify(`第 ${weekNumber} 週硬產出物已收錄至作品集牆！`);
      }
    },
    [updateState, notify]
  );

  const handleToggleLessonRead = useCallback(
    (lessonId: string, forceRead?: boolean) => {
      updateState((prev) => {
        const exists = prev.readLessonIds.includes(lessonId);
        const shouldBeRead = forceRead !== undefined ? forceRead : !exists;
        const nextIds = shouldBeRead
          ? exists
            ? prev.readLessonIds
            : [...prev.readLessonIds, lessonId]
          : prev.readLessonIds.filter((id) => id !== lessonId);
        return {
          ...prev,
          checkinDates: shouldBeRead ? recordTodayCheckin(prev.checkinDates) : prev.checkinDates,
          readLessonIds: nextIds,
        };
      });
    },
    [updateState]
  );

  const handleSelectWeek = useCallback(
    (weekNumber: number) => {
      updateState((prev) => ({ ...prev, selectedWeek: weekNumber }));
    },
    [updateState]
  );

  const handleJumpToWeek = useCallback(
    (weekNumber: number, subTab: WeekSubTab = 'learn') => {
      updateState((prev) => ({ ...prev, selectedWeek: weekNumber }));
      setWeekSubTab(subTab);
      setActiveTab('workspace');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [updateState]
  );

  const handleSelectCapstone = useCallback(
    (preset: CapstonePresetId) => {
      updateState((prev) => ({ ...prev, capstonePreset: preset }));
      notify('已更新第 10–11 週王牌實戰專案題目');
    },
    [updateState, notify]
  );

  const handleUpdateCustomCapstone = useCallback(
    (title: string, desc: string) => {
      updateState((prev) => ({
        ...prev,
        customCapstoneTitle: title,
        customCapstoneDesc: desc,
      }));
    },
    [updateState]
  );

  const handleAddResource = useCallback(
    (item: Omit<ResourceItem, 'id' | 'isCustom'>) => {
      const id = `custom-res-${Date.now()}`;
      updateState((prev) => ({
        ...prev,
        customResources: [{ ...item, id, isCustom: true }, ...prev.customResources],
      }));
    },
    [updateState]
  );

  const handleDeleteCustomResource = useCallback(
    (id: string) => {
      updateState((prev) => ({
        ...prev,
        customResources: prev.customResources.filter((r) => r.id !== id),
      }));
      notify('已移除個人收藏資源');
    },
    [updateState, notify]
  );

  const handleToggleTheme = useCallback(() => {
    updateState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, [updateState]);

  if (!state) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#090d16] text-slate-500 text-sm">
        正在載入 B2B AI PM Studio 本地學習工作台...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50 dark:bg-[#090d16]">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        state={state}
        onSelectWeek={handleSelectWeek}
        onToggleTheme={handleToggleTheme}
        onOpenDataModal={() => setDataModalOpen(true)}
        syncStatus={syncStatus}
        mobileOpen={mobileOpen}
        onSetMobileOpen={setMobileOpen}
      />

      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto w-full">
        {activeTab === 'dashboard' && (
          <DashboardView
            state={state}
            onToggleTask={(taskId) => handleToggleTask(taskId)}
            onJumpToWeek={handleJumpToWeek}
            onSelectCapstone={handleSelectCapstone}
            onUpdateCustomCapstone={handleUpdateCustomCapstone}
          />
        )}

        {activeTab === 'workspace' && (
          <WeeklyWorkspaceView
            weekNumber={state.selectedWeek}
            initialSubTab={weekSubTab}
            state={state}
            onSelectWeek={handleSelectWeek}
            onToggleLessonRead={handleToggleLessonRead}
            onToggleTask={handleToggleTask}
            onUpdateTaskReflection={handleUpdateTaskReflection}
            onAddCustomTask={handleAddCustomTask}
            onDeleteCustomTask={handleDeleteCustomTask}
            onAdjustHours={handleAdjustHours}
            onUpdateNotes={handleUpdateNotes}
            onToggleDeliverableCriterion={handleToggleDeliverableCriterion}
            onUpdateDeliverable={handleUpdateDeliverable}
            onJumpToDashboardCapstone={() => setActiveTab('dashboard')}
            onNotify={notify}
          />
        )}

        {activeTab === 'portfolio' && (
          <PortfolioView
            state={state}
            onJumpToWeek={handleJumpToWeek}
            onNotify={notify}
          />
        )}

        {activeTab === 'resources' && (
          <ResourcesView
            state={state}
            onAddResource={handleAddResource}
            onDeleteCustomResource={handleDeleteCustomResource}
            onJumpToWeek={handleJumpToWeek}
            onNotify={notify}
          />
        )}
      </main>

      <DataModal
        isOpen={dataModalOpen}
        onClose={() => setDataModalOpen(false)}
        state={state}
        dataFilePath={dataFilePath}
        lastSavedAt={lastSavedAt}
        onImportState={(next) => setState(next)}
        onResetState={() => setState(createInitialUserState())}
        onNotify={notify}
      />

      {/* 右下角浮動提示 Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-xs font-medium shadow-lg">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-200 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default App;
