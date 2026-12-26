import type { WeekLearningContent } from '../../types';
import { PHASE1_LESSONS } from './phase1';
import { PHASE2_LESSONS } from './phase2';
import { PHASE3_LESSONS } from './phase3';
import { PHASE4_LESSONS } from './phase4';
import { PHASE5_LESSONS } from './phase5';

export const WEEK_LESSONS: Record<number, WeekLearningContent> = {
  ...PHASE1_LESSONS,
  ...PHASE2_LESSONS,
  ...PHASE3_LESSONS,
  ...PHASE4_LESSONS,
  ...PHASE5_LESSONS,
};

export const TOTAL_LESSON_CHAPTERS = Object.values(WEEK_LESSONS).reduce(
  (sum, w) => sum + w.chapters.length,
  0
);
