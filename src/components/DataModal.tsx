import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Download,
  FileText,
  FolderOpen,
  RotateCcw,
  Upload,
  X,
  CheckCircle2,
} from 'lucide-react';
import type { UserState } from '../types';
import { downloadTextFile, generatePortfolioMarkdown } from '../utils/markdownExport';
import { normalizeUserState } from '../utils/storage';

interface DataModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: UserState;
  dataFilePath?: string;
  lastSavedAt?: string;
  onImportState: (next: UserState) => void;
  onResetState: () => void;
  onNotify: (msg: string) => void;
}

export const DataModal: React.FC<DataModalProps> = ({
  isOpen,
  onClose,
  state,
  dataFilePath,
  lastSavedAt,
  onImportState,
  onResetState,
  onNotify,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [resetConfirmText, setResetConfirmText] = useState('');
  const [showResetBox, setShowResetBox] = useState(false);

  if (!isOpen) return null;

  const handleExportJson = () => {
    const dateTag = new Date().toISOString().slice(0, 10);
    downloadTextFile(
      `b2b-ai-pm-backup-${dateTag}.json`,
      JSON.stringify(state, null, 2),
      'application/json;charset=utf-8'
    );
    onNotify('已下載 JSON 完整進度備份檔');
  };

  const handleExportMarkdown = () => {
    const dateTag = new Date().toISOString().slice(0, 10);
    const md = generatePortfolioMarkdown(state);
    downloadTextFile(
      `b2b-ai-pm-portfolio-${dateTag}.md`,
      md,
      'text/markdown;charset=utf-8'
    );
    onNotify('已匯出 Markdown 作品集與學習歷程');
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<UserState>;
      const normalized = normalizeUserState(parsed);
      onImportState(normalized);
      onNotify('已成功還原 JSON 學習進度！');
      onClose();
    } catch {
      onNotify('匯入失敗：請確認選擇的是有效的 JSON 備份檔');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleOpenDataDir = async () => {
    try {
      const res = await fetch('/api/open-data-dir', { method: 'POST' });
      if (res.ok) {
        onNotify('已在 Finder 開啟本機存檔資料夾');
      }
    } catch {
      onNotify('僅在啟動本機伺服器時支援開啟資料夾');
    }
  };

  const handleConfirmReset = () => {
    if (resetConfirmText.trim().toUpperCase() !== 'RESET') return;
    onResetState();
    setResetConfirmText('');
    setShowResetBox(false);
    onNotify('已重置全部學習進度');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            本機存檔管理與資料備份
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 text-sm">
          {/* 存檔模式狀態 */}
          <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-500/20">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4" />
                {dataFilePath ? '本機 JSON 檔案持久化運作中' : '雲端網頁版 · 瀏覽器即時自動存檔'}
              </span>
              {dataFilePath && (
                <button
                  type="button"
                  onClick={handleOpenDataDir}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:underline cursor-pointer"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  在 Finder 開啟
                </button>
              )}
            </div>
            <p className="text-[11px] font-mono text-slate-600 dark:text-slate-400 mt-1.5 break-all">
              {dataFilePath ||
                '進度自動儲存在目前瀏覽器（localStorage）；跨電腦換機時請點下方「下載 JSON 備份」並於新電腦匯入還原。'}
            </p>
            {lastSavedAt && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                最後同步時間：{new Date(lastSavedAt).toLocaleString('zh-TW')}
              </p>
            )}
          </div>

          {/* 備份與匯出按鈕 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleExportJson}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium bg-indigo-600 text-white hover:bg-indigo-700 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              下載 JSON 備份
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              匯入還原 JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={handleImportJson}
            />
          </div>

          <button
            type="button"
            onClick={handleExportMarkdown}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100/70 dark:hover:bg-indigo-500/20 transition-colors cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            一鍵匯出 Markdown 學習歷程與作品集骨架（.md）
          </button>

          {/* 危險操作區 */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
            {!showResetBox ? (
              <button
                type="button"
                onClick={() => setShowResetBox(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                重置全部學習進度與筆記
              </button>
            ) : (
              <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 space-y-2.5">
                <p className="text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" />
                  此操作會清空所有打卡紀錄與筆記（建議先下載 JSON 備份）
                </p>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={resetConfirmText}
                    onChange={(e) => setResetConfirmText(e.target.value)}
                    placeholder="請輸入 RESET 以確認"
                    className="flex-1 px-3 py-1.5 rounded-lg text-xs bg-white dark:bg-slate-950 border border-rose-300 dark:border-rose-500/40 focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={resetConfirmText.trim().toUpperCase() !== 'RESET'}
                    onClick={handleConfirmReset}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 text-white disabled:opacity-40 cursor-pointer"
                  >
                    確認重置
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowResetBox(false);
                      setResetConfirmText('');
                    }}
                    className="px-2.5 py-1.5 rounded-lg text-xs text-slate-500 hover:bg-slate-200/60 dark:hover:bg-slate-800"
                  >
                    取消
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
