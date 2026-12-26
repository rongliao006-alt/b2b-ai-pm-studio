import React, { useMemo, useState } from 'react';
import {
  Compass,
  ExternalLink,
  Plus,
  Search,
  Trash2,
  Wallet,
} from 'lucide-react';
import {
  DEFAULT_RESOURCES,
  RESOURCE_CATEGORY_META,
  RESOURCE_COST_META,
} from '../data/resources';
import type { ResourceCategory, ResourceCost, ResourceItem, UserState } from '../types';

interface ResourcesViewProps {
  state: UserState;
  onAddResource: (item: Omit<ResourceItem, 'id' | 'isCustom'>) => void;
  onDeleteCustomResource: (id: string) => void;
  onJumpToWeek: (weekNumber: number) => void;
  onNotify: (msg: string) => void;
}

export const ResourcesView: React.FC<ResourcesViewProps> = ({
  state,
  onAddResource,
  onDeleteCustomResource,
  onJumpToWeek,
  onNotify,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ResourceCategory | 'all'>('all');
  const [costFilter, setCostFilter] = useState<ResourceCost | 'all'>('all');
  const [weekFilter, setWeekFilter] = useState<number | 'all'>('all');

  // 新增自訂資源狀態
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState<ResourceCategory>('model_api');
  const [cost, setCost] = useState<ResourceCost>('free');
  const [costDetail, setCostDetail] = useState('免費使用');
  const [weeksInput, setWeeksInput] = useState('1, 2');
  const [description, setDescription] = useState('');
  const [b2bUseCase, setB2bUseCase] = useState('');

  const allResources = useMemo(
    () => [
      ...state.customResources,
      ...DEFAULT_RESOURCES.filter((r) => !state.hiddenResourceIds.includes(r.id)),
    ],
    [state.customResources, state.hiddenResourceIds]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allResources.filter((r) => {
      if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
      if (costFilter !== 'all' && r.cost !== costFilter) return false;
      if (weekFilter !== 'all' && !r.weeks.includes(weekFilter)) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.b2bUseCase.toLowerCase().includes(q)
      );
    });
  }, [allResources, categoryFilter, costFilter, weekFilter, search]);

  const handleSubmitNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !url.trim()) return;
    const parsedWeeks = weeksInput
      .split(/[,，\s]+/)
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isInteger(n) && n >= 1 && n <= 16);

    const normalizedUrl = /^https?:\/\//i.test(url.trim())
      ? url.trim()
      : `https://${url.trim()}`;

    onAddResource({
      name: name.trim(),
      url: normalizedUrl,
      category,
      cost,
      costDetail: costDetail.trim() || RESOURCE_COST_META[cost].label,
      weeks: parsedWeeks.length > 0 ? Array.from(new Set(parsedWeeks)).sort((a, b) => a - b) : [1],
      description: description.trim() || '個人收藏的外部學習資源。',
      b2bUseCase: b2bUseCase.trim() || '輔助 B 端 AI 產品學習與實戰。',
    });

    setName('');
    setUrl('');
    setDescription('');
    setB2bUseCase('');
    setShowAddForm(false);
    onNotify('已新增個人外部資源至工具箱');
  };

  return (
    <div className="space-y-5 pb-12">
      {/* 標頭與預算摘要 */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Compass className="w-5 h-5 text-indigo-500" />
            B 端實戰外部資源與工具箱
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            涵蓋 16 週所需的大模型 API、RAG/Agent 平台、自動 Evals、私有化工具與免費企業測試語料。
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          新增個人收藏資源
        </button>
      </div>

      {/* 預算提示卡片 */}
      <div className="p-4 rounded-2xl bg-sky-50/70 dark:bg-sky-500/10 border border-sky-200/70 dark:border-sky-500/20 flex items-start gap-3">
        <Wallet className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
        <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
          <strong className="text-slate-900 dark:text-white">16 週極低成本配置建議：</strong>
          絕大多數工具（Dify Cloud、Langfuse、Promptfoo、Google AI Studio、Ollama、Docker、Excalidraw）皆有免費層或完全開源。全課程僅建議在{' '}
          <strong>OpenRouter / DeepSeek 儲值約 $10–$20 美元 API 測試額度</strong>
          ，即可跑完多模型橫評、50 題 RAG 調優與 LLM-as-a-Judge 評測。
        </div>
      </div>

      {/* 新增資源表單 */}
      {showAddForm && (
        <form
          onSubmit={handleSubmitNew}
          className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-indigo-300 dark:border-indigo-500/40 shadow-sm space-y-3"
        >
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            新增個人收藏工具／文章／語料連結
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="資源名稱（例如：Anthropic Building Effective Agents）"
              className="px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700"
            />
            <input
              type="text"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="網址（https://...）"
              className="px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ResourceCategory)}
              className="px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700"
            >
              {(Object.keys(RESOURCE_CATEGORY_META) as ResourceCategory[]).map((k) => (
                <option key={k} value={k}>
                  {RESOURCE_CATEGORY_META[k].label}
                </option>
              ))}
            </select>
            <select
              value={cost}
              onChange={(e) => setCost(e.target.value as ResourceCost)}
              className="px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700"
            >
              <option value="free">完全免費</option>
              <option value="freemium">有免費額度</option>
              <option value="paid_low">按量低成本</option>
            </select>
            <input
              type="text"
              value={costDetail}
              onChange={(e) => setCostDetail(e.target.value)}
              placeholder="費用補充說明"
              className="px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700"
            />
            <input
              type="text"
              value={weeksInput}
              onChange={(e) => setWeeksInput(e.target.value)}
              placeholder="適用週次（例：6, 9, 10）"
              className="px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="簡介與核心特點"
              className="px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700"
            />
            <input
              type="text"
              value={b2bUseCase}
              onChange={(e) => setB2bUseCase(e.target.value)}
              placeholder="B 端實戰用途備註"
              className="px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3.5 py-1.5 rounded-lg text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
            >
              儲存資源
            </button>
          </div>
        </form>
      )}

      {/* 搜尋與多維度篩選 */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜尋工具名稱、評測、RAG、MCP、語料..."
            className="w-full pl-9 pr-3 py-2 rounded-xl text-sm bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as ResourceCategory | 'all')}
          className="md:col-span-3 px-3 py-2 rounded-xl text-xs font-medium bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800"
        >
          <option value="all">全部分類</option>
          {(Object.keys(RESOURCE_CATEGORY_META) as ResourceCategory[]).map((k) => (
            <option key={k} value={k}>
              {RESOURCE_CATEGORY_META[k].label}
            </option>
          ))}
        </select>
        <select
          value={costFilter}
          onChange={(e) => setCostFilter(e.target.value as ResourceCost | 'all')}
          className="md:col-span-2 px-3 py-2 rounded-xl text-xs font-medium bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800"
        >
          <option value="all">全部費用層級</option>
          <option value="free">完全免費</option>
          <option value="freemium">有免費額度</option>
          <option value="paid_low">按量低成本</option>
        </select>
        <select
          value={weekFilter}
          onChange={(e) =>
            setWeekFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
          }
          className="md:col-span-2 px-3 py-2 rounded-xl text-xs font-medium bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800"
        >
          <option value="all">全部週次</option>
          {Array.from({ length: 16 }, (_, i) => i + 1).map((w) => (
            <option key={w} value={w}>
              第 {w} 週適用
            </option>
          ))}
        </select>
      </div>

      {/* 資源卡片網格 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((res) => {
          const catMeta = RESOURCE_CATEGORY_META[res.category];
          const costMeta = RESOURCE_COST_META[res.cost];

          return (
            <div
              key={res.id}
              className="p-5 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/40 transition-all flex flex-col justify-between gap-3.5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${catMeta.badgeClass}`}
                    >
                      {catMeta.label}
                    </span>
                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${costMeta.badgeClass}`}>
                      {costMeta.label}
                    </span>
                    {res.isCustom && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-500">
                        個人收藏
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {res.isCustom && (
                      <button
                        type="button"
                        onClick={() => onDeleteCustomResource(res.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 cursor-pointer"
                        title="刪除收藏"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/25"
                    >
                      開啟
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-2.5">
                  {res.name}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  {res.description}
                </p>

                <div className="mt-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800 text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    B 端實戰用途：
                  </span>
                  <span className="text-slate-600 dark:text-slate-400">{res.b2bUseCase}</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex-wrap">
                <span className="text-[11px] text-slate-400">{res.costDetail}</span>
                <div className="flex items-center gap-1 flex-wrap">
                  {res.weeks.map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => onJumpToWeek(w)}
                      className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-600 hover:text-white transition-colors cursor-pointer"
                      title={`前往第 ${w} 週`}
                    >
                      W{w}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="p-10 text-center rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-sm text-slate-500">
          找不到符合條件的外部資源，請嘗試調整篩選條件或點擊右上角新增個人收藏。
        </div>
      )}
    </div>
  );
};
