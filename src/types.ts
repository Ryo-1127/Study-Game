export type SubjectId = 'japanese' | 'math' | 'english' | 'social' | 'science';

export type CourseLevel = 1 | 2 | 3 | 4 | 5;

export interface SubjectInfo {
  id: SubjectId;
  name: string;
  englishName: string;
  themeColor: string;
  glowColor: string;
  previewSlide: string;
  tagline: string;
  areaName: string;
  iconName: string;
  coordinates: { x: number; y: number; width?: number; height?: number };
}

export interface Question {
  id: string;
  subjectId: SubjectId;
  level: CourseLevel;
  questionNumber: number;
  questionText: string;
  choices: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export type Rarity = 'R' | 'SR' | 'SSR' | 'UR';

export interface Collectible {
  id: string;
  name: string;
  nameEn: string;
  category: 'item' | 'work' | 'event' | 'person';
  categoryLabel: string;
  rarity: Rarity;
  subjectId: SubjectId;
  quote: string;
  description: string;
  avatarEmoji: string;
}

export type ScreenType =
  | 'title'
  | 'menu'
  | 'subject_select'
  | 'stage_preview'
  | 'quiz'
  | 'result'
  | 'gacha'
  | 'collection';

export interface SubjectProgress {
  completedCount: number;
  bestScore: number;
  unlockedLevel: CourseLevel; // 1 to 5, starts at 1
  bestScoresByLevel: Partial<Record<CourseLevel, number>>;
}

export interface UserProgress {
  points: number;
  tickets: number;
  clearedSubjects: Record<SubjectId, SubjectProgress>;
  inventory: Record<string, number>;
  rainbowCustomization?: Record<string, boolean>;
  soundEnabled: boolean;
}
