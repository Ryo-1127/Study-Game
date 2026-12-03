import { SubjectInfo, SubjectId } from '../types';

export const SUBJECTS: Record<SubjectId, SubjectInfo> = {
  japanese: {
    id: 'japanese',
    name: '国語',
    englishName: 'JAPANESE',
    themeColor: '#e11d48', // red / rose
    glowColor: 'rgba(225, 29, 72, 0.6)',
    previewSlide: '/slide_hq_04.png',
    tagline: '古典・近代文学・ことばの深淵を解き明かせ',
    areaName: 'SHOUDO CAVE (書道洞窟)',
    iconName: 'scroll',
    coordinates: { x: 89, y: 88, width: 14, height: 12 }, // bottom-right node on map
  },
  math: {
    id: 'math',
    name: '数学',
    englishName: 'MATHEMATICS',
    themeColor: '#ea580c', // orange / flame
    glowColor: 'rgba(234, 88, 12, 0.6)',
    previewSlide: '/slide_hq_05.png',
    tagline: '幾何・数理・宇宙を織りなす究極の論理',
    areaName: 'MAGMA CRATER (幾何溶岩帯)',
    iconName: 'calculator',
    coordinates: { x: 89, y: 58, width: 14, height: 12 }, // mid-right node on map
  },
  english: {
    id: 'english',
    name: '英語',
    englishName: 'ENGLISH',
    themeColor: '#0284c7', // sky blue / frost
    glowColor: 'rgba(2, 132, 199, 0.6)',
    previewSlide: '/slide_hq_06.png',
    tagline: '世界の架け橋・文法と語彙のフロンティア',
    areaName: 'FROST LIBRARY (氷雪書架)',
    iconName: 'book-open',
    coordinates: { x: 89, y: 22, width: 14, height: 12 }, // top-right node on map
  },
  social: {
    id: 'social',
    name: '社会',
    englishName: 'SOCIAL STUDIES',
    themeColor: '#9333ea', // purple / nebula
    glowColor: 'rgba(147, 51, 234, 0.6)',
    previewSlide: '/slide_hq_07.png',
    tagline: '歴史・地理・人類が紡いだ文明の記憶',
    areaName: 'COSMO RUINS (星間遺跡)',
    iconName: 'globe',
    coordinates: { x: 11, y: 22, width: 14, height: 12 }, // top-left node on map
  },
  science: {
    id: 'science',
    name: '理科',
    englishName: 'SCIENCE',
    themeColor: '#16a34a', // green / emerald
    glowColor: 'rgba(22, 163, 74, 0.6)',
    previewSlide: '/slide_hq_08.png',
    tagline: '生命・物質・エネルギーの神秘を実験せよ',
    areaName: 'BIOSPHERE OUTPOST (生態実験区)',
    iconName: 'flask-conical',
    coordinates: { x: 11, y: 58, width: 14, height: 12 }, // mid-left node on map
  },
};

export const SUBJECT_ORDER: SubjectId[] = ['japanese', 'math', 'english', 'social', 'science'];
