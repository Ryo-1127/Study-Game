import { CourseLevel, Question, SubjectId } from '../types';
import { JAPANESE_QUESTIONS } from './questions/japanese';
import { MATH_QUESTIONS } from './questions/math';
import { ENGLISH_QUESTIONS } from './questions/english';
import { SOCIAL_QUESTIONS } from './questions/social';
import { SCIENCE_QUESTIONS } from './questions/science';

export const CLEAR_SCORE_THRESHOLD = 6; // 6問以上正解でコースクリア＆次レベル解放
export const MAX_COURSE_LEVEL: CourseLevel = 5;

export const LEVEL_METADATA: Record<
  CourseLevel,
  { label: string; badge: string; pointBonusMultiplier: number }
> = {
  1: { label: '初級', badge: 'LV.1', pointBonusMultiplier: 1.0 },
  2: { label: '標準', badge: 'LV.2', pointBonusMultiplier: 1.2 },
  3: { label: '中級', badge: 'LV.3', pointBonusMultiplier: 1.5 },
  4: { label: '上級', badge: 'LV.4', pointBonusMultiplier: 1.8 },
  5: { label: '達人', badge: 'LV.5', pointBonusMultiplier: 2.2 },
};

export const QUESTIONS: Record<SubjectId, Question[]> = {
  japanese: JAPANESE_QUESTIONS,
  math: MATH_QUESTIONS,
  english: ENGLISH_QUESTIONS,
  social: SOCIAL_QUESTIONS,
  science: SCIENCE_QUESTIONS,
};

export function getQuestionsForCourse(subjectId: SubjectId, level: CourseLevel): Question[] {
  return QUESTIONS[subjectId].filter((q) => q.level === level);
}
