// B2B AI PM Studio 核心資料型別定義

export type CompetencyKey =
  | 'b2b_product'
  | 'llm_context'
  | 'rag_data'
  | 'agent_workflow'
  | 'evals_security'
  | 'business_career';

export type TaskType = 'study' | 'practice' | 'deliverable';

export type CapstonePresetId = 'sales_agent' | 'contract_agent' | 'ticket_agent' | 'custom';

export interface PhaseDefinition {
  id: string;
  order: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  targetHours: number;
  weeks: number[];
  accentColor: string;
}

export interface TaskDefinition {
  id: string;
  title: string;
  type: TaskType;
  estimatedHours: number;
  guide: string;
  isCustom?: boolean;
}

export interface DeliverableDefinition {
  title: string;
  description: string;
  acceptanceCriteria: string[];
  isFlagship?: boolean;
}

export interface WeekDefinition {
  weekNumber: number;
  phaseId: string;
  title: string;
  subtitle: string;
  targetHours: number;
  competencies: CompetencyKey[];
  b2bInsight: string;
  interviewQuestions: string[];
  deliverable: DeliverableDefinition;
  tasks: TaskDefinition[];
}

export interface CapstonePreset {
  id: CapstonePresetId;
  name: string;
  tagline: string;
  targetRole: string;
  workflowSummary: string;
  mcpTools: string[];
  hitlCheckpoint: string;
  evalMetrics: string[];
}

export type ResourceCategory =
  | 'model_api'
  | 'rag_workflow'
  | 'prototyping'
  | 'evals_ops'
  | 'local_private'
  | 'b2b_datasets';

export type ResourceCost = 'free' | 'freemium' | 'paid_low';

export interface ResourceItem {
  id: string;
  name: string;
  url: string;
  category: ResourceCategory;
  cost: ResourceCost;
  costDetail: string;
  weeks: number[];
  description: string;
  b2bUseCase: string;
  isCustom?: boolean;
}

// 使用者持久化狀態（存於 data/progress.json）
export interface TaskProgress {
  completed: boolean;
  completedAt?: string;
  reflection?: string;
}

export interface DeliverableProgress {
  completed: boolean;
  artifactUrl: string;
  rating: number; // 0-5
  checkedCriteria: boolean[];
  updatedAt?: string;
}

export interface WeekUserProgress {
  loggedHours: number;
  notes: string;
  deliverable: DeliverableProgress;
  customTasks: TaskDefinition[];
}

export interface LessonTable {
  headers: string[];
  rows: string[][];
}

export interface LessonTemplate {
  title: string;
  language?: string;
  content: string;
}

export interface LessonConcept {
  term: string;
  definition: string;
  example: string;
}

export interface LessonCaseStudy {
  title: string;
  scenario: string;
  solution: string;
  outcome: string;
}

export interface LessonQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonChapter {
  id: string;
  title: string;
  readMinutes: number;
  summary: string;
  concepts: LessonConcept[];
  keyPoints: Array<{
    heading: string;
    body: string;
  }>;
  caseStudy: LessonCaseStudy;
  table?: LessonTable;
  template?: LessonTemplate;
  b2bPitfall: string;
  quiz: LessonQuiz;
}

export interface InterviewGuide {
  question: string;
  keyDimensions: string[];
  answerFramework: string;
}

export interface WeekLearningContent {
  weekNumber: number;
  learningGoals: string[];
  chapters: LessonChapter[];
  interviewGuides: InterviewGuide[];
}

export interface UserState {
  version: number;
  theme: 'light' | 'dark';
  selectedWeek: number;
  capstonePreset: CapstonePresetId;
  customCapstoneTitle: string;
  customCapstoneDesc: string;
  tasks: Record<string, TaskProgress>;
  weeks: Record<number, WeekUserProgress>;
  readLessonIds: string[];
  checkinDates: string[]; // YYYY-MM-DD 去重陣列，用於計算 Streak 與熱力圖
  customResources: ResourceItem[];
  hiddenResourceIds: string[];
  updatedAt: string;
}
