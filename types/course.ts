export type ContentBlockType = 'text' | 'code' | 'image' | 'video' | 'quiz' | 'task';

export interface ContentBlock {
  type: ContentBlockType;
  content: string;
  language?: string;    // for code blocks
  caption?: string;     // for image/video
  question?: string;    // for quiz
  options?: string[];   // for quiz
  answer?: number;      // correct option index for quiz
  taskDescription?: string;
  starterCode?: string;
  solution?: string;
  testCases?: TestCase[];
}

export interface TestCase {
  input: string;
  expectedOutput: string;
  description: string;
}

export interface Lesson {
  id: string;
  title: string;
  subtitle: string;
  chapterId: string;
  order: number;
  xpReward: number;
  estimatedMinutes: number;
  concepts: string[];      // key concepts taught
  gameTask?: string;       // description of in-game task
  blocks: ContentBlock[];
  starterCode?: string;    // for coding tasks
  solution?: string;       // reference solution
}

export interface Chapter {
  id: string;
  title: string;
  subtitle: string;
  order: number;
  color: string;
  icon: string;           // emoji icon
  description: string;
  lessons: Lesson[];
  totalXP: number;
}

export interface Course {
  id: string;
  title: string;
  chapters: Chapter[];
}
