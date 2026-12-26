import { WEEKS } from '../data/curriculum';
import type { UserState, WeekUserProgress } from '../types';

const LOCAL_STORAGE_KEY = 'b2b-ai-pm-studio:v1';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createInitialUserState(): UserState {
  const weeks: Record<number, WeekUserProgress> = {};
  for (const w of WEEKS) {
    weeks[w.weekNumber] = {
      loggedHours: 0,
      notes: '',
      deliverable: {
        completed: false,
        artifactUrl: '',
        rating: 0,
        checkedCriteria: w.deliverable.acceptanceCriteria.map(() => false),
      },
      customTasks: [],
    };
  }

  return {
    version: 1,
    theme: 'light',
    selectedWeek: 1,
    capstonePreset: 'sales_agent',
    customCapstoneTitle: '',
    customCapstoneDesc: '',
    tasks: {},
    weeks,
    readLessonIds: [],
    checkinDates: [],
    customResources: [],
    hiddenResourceIds: [],
    updatedAt: new Date().toISOString(),
  };
}

// 合併舊版或不完整資料，確保新增週次或欄位時不崩潰
export function normalizeUserState(raw: Partial<UserState> | null | undefined): UserState {
  const base = createInitialUserState();
  if (!raw || typeof raw !== 'object') return base;

  const mergedWeeks: Record<number, WeekUserProgress> = { ...base.weeks };
  if (raw.weeks && typeof raw.weeks === 'object') {
    for (const w of WEEKS) {
      const existing = raw.weeks[w.weekNumber];
      if (existing) {
        const expectedLen = w.deliverable.acceptanceCriteria.length;
        const incomingChecks = Array.isArray(existing.deliverable?.checkedCriteria)
          ? existing.deliverable.checkedCriteria
          : [];
        const checkedCriteria = Array.from({ length: expectedLen }, (_, i) =>
          Boolean(incomingChecks[i])
        );

        mergedWeeks[w.weekNumber] = {
          loggedHours:
            typeof existing.loggedHours === 'number' && !Number.isNaN(existing.loggedHours)
              ? Math.max(0, existing.loggedHours)
              : 0,
          notes: typeof existing.notes === 'string' ? existing.notes : '',
          deliverable: {
            completed: Boolean(existing.deliverable?.completed),
            artifactUrl:
              typeof existing.deliverable?.artifactUrl === 'string'
                ? existing.deliverable.artifactUrl
                : '',
            rating:
              typeof existing.deliverable?.rating === 'number'
                ? Math.min(5, Math.max(0, existing.deliverable.rating))
                : 0,
            checkedCriteria,
            updatedAt: existing.deliverable?.updatedAt,
          },
          customTasks: Array.isArray(existing.customTasks) ? existing.customTasks : [],
        };
      }
    }
  }

  return {
    ...base,
    theme: raw.theme === 'dark' ? 'dark' : 'light',
    selectedWeek:
      typeof raw.selectedWeek === 'number' && raw.selectedWeek >= 1 && raw.selectedWeek <= 16
        ? raw.selectedWeek
        : 1,
    capstonePreset:
      raw.capstonePreset === 'sales_agent' ||
      raw.capstonePreset === 'contract_agent' ||
      raw.capstonePreset === 'ticket_agent' ||
      raw.capstonePreset === 'custom'
        ? raw.capstonePreset
        : 'sales_agent',
    customCapstoneTitle:
      typeof raw.customCapstoneTitle === 'string' ? raw.customCapstoneTitle : '',
    customCapstoneDesc:
      typeof raw.customCapstoneDesc === 'string' ? raw.customCapstoneDesc : '',
    tasks: raw.tasks && typeof raw.tasks === 'object' ? raw.tasks : {},
    weeks: mergedWeeks,
    readLessonIds: Array.isArray(raw.readLessonIds)
      ? Array.from(new Set(raw.readLessonIds.filter((id) => typeof id === 'string')))
      : [],
    checkinDates: Array.isArray(raw.checkinDates)
      ? Array.from(new Set(raw.checkinDates.filter((d) => typeof d === 'string'))).sort()
      : [],
    customResources: Array.isArray(raw.customResources) ? raw.customResources : [],
    hiddenResourceIds: Array.isArray(raw.hiddenResourceIds) ? raw.hiddenResourceIds : [],
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
  };
}

// 僅於本機伺服器環境（localhost / 127.0.0.1）嘗試讀寫 /api/state，避免純靜態公網部署出現 404
function isLocalServerHost(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return host === '127.0.0.1' || host === 'localhost';
}

export interface LoadStateResult {
  state: UserState;
  source: 'server' | 'localStorage' | 'initial';
  dataFile?: string;
}

export async function loadUserState(): Promise<LoadStateResult> {
  // 1. 若處於本機伺服器環境，優先讀取 data/progress.json
  if (isLocalServerHost()) {
    try {
      const res = await fetch('/api/state', { cache: 'no-store' });
      if (res.ok) {
        const json = (await res.json()) as {
          exists: boolean;
          state: Partial<UserState> | null;
          dataFile?: string;
        };
        if (json.exists && json.state) {
          const normalized = normalizeUserState(json.state);
          try {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(normalized));
          } catch {
            // 忽略瀏覽器儲存限制
          }
          return { state: normalized, source: 'server', dataFile: json.dataFile };
        }

        // 伺服器檔案尚不存在，嘗試把瀏覽器既有快取遷移過去
        const cached = readLocalStorage();
        if (cached) {
          await saveUserStateToServer(cached);
          return { state: cached, source: 'localStorage', dataFile: json.dataFile };
        }

        const initial = createInitialUserState();
        await saveUserStateToServer(initial);
        return { state: initial, source: 'initial', dataFile: json.dataFile };
      }
    } catch {
      // 伺服器離線時平滑降級至 localStorage
    }
  }

  const cached = readLocalStorage();
  if (cached) {
    return { state: cached, source: 'localStorage' };
  }
  return { state: createInitialUserState(), source: 'initial' };
}

function readLocalStorage(): UserState | null {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return null;
    return normalizeUserState(JSON.parse(raw) as Partial<UserState>);
  } catch {
    return null;
  }
}

export async function saveUserStateToServer(
  state: UserState
): Promise<{ ok: boolean; mode: 'server' | 'browser'; savedAt?: string; dataFile?: string }> {
  const savedAt = new Date().toISOString();
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // 忽略瀏覽器儲存錯誤
  }

  if (!isLocalServerHost()) {
    return { ok: true, mode: 'browser', savedAt };
  }

  try {
    const res = await fetch('/api/state', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state),
    });
    if (res.ok) {
      const json = (await res.json()) as {
        saved: boolean;
        savedAt?: string;
        dataFile?: string;
      };
      return { ok: true, mode: 'server', savedAt: json.savedAt || savedAt, dataFile: json.dataFile };
    }
  } catch {
    // 離線狀態
  }
  return { ok: false, mode: 'browser', savedAt };
}

// 計算連續打卡天數（Streak）
export function calculateStreak(checkinDates: string[]): number {
  if (checkinDates.length === 0) return 0;
  const set = new Set(checkinDates);
  const today = new Date();
  const formatDate = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;

  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  // 若今天還沒打卡，從昨天往回算仍保留進行中的連續紀錄
  if (!set.has(formatDate(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!set.has(formatDate(cursor))) return 0;
  }

  let streak = 0;
  while (set.has(formatDate(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
