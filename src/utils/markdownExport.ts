import { CAPSTONE_PRESETS, PHASES, TOTAL_TARGET_HOURS, WEEKS } from '../data/curriculum';
import type { UserState } from '../types';

// 將個人 16 週學習進度、硬產出物與復盤筆記一鍵匯出為 Markdown 作品集骨架
export function generatePortfolioMarkdown(state: UserState): string {
  const lines: string[] = [];
  const today = new Date().toLocaleDateString('zh-TW', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });

  const allTasks = WEEKS.flatMap((w) => [
    ...w.tasks,
    ...(state.weeks[w.weekNumber]?.customTasks || []),
  ]);
  const completedTasks = allTasks.filter((t) => state.tasks[t.id]?.completed).length;
  const totalLoggedHours = WEEKS.reduce(
    (sum, w) => sum + (state.weeks[w.weekNumber]?.loggedHours || 0),
    0
  );
  const completedDeliverables = WEEKS.filter(
    (w) => state.weeks[w.weekNumber]?.deliverable.completed
  ).length;

  const activeCapstone =
    state.capstonePreset === 'custom'
      ? {
          name: state.customCapstoneTitle || '自訂 B 端業務閉環 Agent',
          summary: state.customCapstoneDesc || '尚未填寫專案說明',
        }
      : (() => {
          const found = CAPSTONE_PRESETS.find((p) => p.id === state.capstonePreset);
          return {
            name: found?.name || 'B2B 銷售線索資格審查與提案輔助 Agent',
            summary: found?.workflowSummary || '',
          };
        })();

  lines.push('# B 端企業級 AI 產品經理｜個人學習歷程與作品集彙整');
  lines.push('');
  lines.push(`> 匯出日期：${today} ｜ 來源：B2B AI PM Studio 本地學習工作台`);
  lines.push('');
  lines.push('## 一、學習進度總覽');
  lines.push('');
  lines.push(
    `- **任務完成度**：${completedTasks} / ${allTasks.length}（${Math.round(
      (completedTasks / Math.max(1, allTasks.length)) * 100
    )}%）`
  );
  lines.push(`- **累計實戰投入工時**：${totalLoggedHours.toFixed(1)}h / ${TOTAL_TARGET_HOURS}h`);
  lines.push(`- **已完成硬產出物**：${completedDeliverables} / ${WEEKS.length}`);
  lines.push(`- **累計打卡天數**：${state.checkinDates.length} 天`);
  lines.push(`- **王牌實戰專案題目**：${activeCapstone.name}`);
  if (activeCapstone.summary) {
    lines.push(`  - 專案閉環概述：${activeCapstone.summary}`);
  }
  lines.push('');
  lines.push('## 二、硬產出物與作品集索引');
  lines.push('');
  lines.push('| 週次 | 產出物名稱 | 狀態 | 自評 | 連結 / 檔案位置 |');
  lines.push('| :--- | :--- | :---: | :---: | :--- |');

  for (const w of WEEKS) {
    const wp = state.weeks[w.weekNumber];
    const status = wp?.deliverable.completed ? '✅ 已完成' : '⬜ 進行中';
    const stars = wp?.deliverable.rating ? `${'★'.repeat(wp.deliverable.rating)}` : '—';
    const url = wp?.deliverable.artifactUrl?.trim() || '（待補）';
    lines.push(`| W${w.weekNumber} | ${w.deliverable.title} | ${status} | ${stars} | ${url} |`);
  }

  lines.push('');
  lines.push('## 三、各階段實作紀錄與復盤筆記');
  lines.push('');

  for (const phase of PHASES) {
    lines.push(`### 階段 ${phase.order}：${phase.title}（${phase.targetHours}h）`);
    lines.push('');
    const phaseWeeks = WEEKS.filter((w) => w.phaseId === phase.id);
    for (const w of phaseWeeks) {
      const wp = state.weeks[w.weekNumber];
      const weekTasks = [...w.tasks, ...(wp?.customTasks || [])];
      const doneCount = weekTasks.filter((t) => state.tasks[t.id]?.completed).length;

      lines.push(
        `#### 第 ${w.weekNumber} 週：${w.title}（${(wp?.loggedHours || 0).toFixed(1)}h / ${
          w.targetHours
        }h｜任務 ${doneCount}/${weekTasks.length}）`
      );
      lines.push('');
      for (const task of weekTasks) {
        const tp = state.tasks[task.id];
        const box = tp?.completed ? '[x]' : '[ ]';
        const reflection = tp?.reflection?.trim() ? ` — *${tp.reflection.trim()}*` : '';
        lines.push(`- ${box} ${task.title}（${task.estimatedHours}h）${reflection}`);
      }
      if (wp?.notes?.trim()) {
        lines.push('');
        lines.push('**復盤與面試素材筆記：**');
        lines.push('');
        lines.push(wp.notes.trim());
      }
      lines.push('');
    }
  }

  return lines.join('\n');
}

export function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
