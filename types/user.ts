export interface Profile {
  id: string;
  username: string;
  avatar_url?: string;
  total_xp: number;
  level: number;
  created_at: string;
}

export interface UserProgress {
  id: string;
  user_id: string;
  lesson_id: string;
  completed: boolean;
  xp_earned: number;
  code_saved?: string;
  completed_at?: string;
}

export interface Achievement {
  id: string;
  user_id: string;
  badge_id: string;
  earned_at: string;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;       // emoji
  xpRequired?: number;
  lessonId?: string;  // awarded when lesson completed
  special?: boolean;
}

export const BADGES: Badge[] = [
  {
    id: 'first_code',
    title: '第一行代码',
    description: '完成了你的第一个编程任务！',
    icon: '👨‍💻',
    lessonId: 'ch1-l1',
  },
  {
    id: 'loop_master',
    title: '循环大师',
    description: '掌握了 for 循环！',
    icon: '🔁',
    lessonId: 'ch1-l3',
  },
  {
    id: 'logic_hero',
    title: '逻辑英雄',
    description: '学会了 if/else 判断！',
    icon: '🧠',
    lessonId: 'ch2-l1',
  },
  {
    id: 'function_wizard',
    title: '函数巫师',
    description: '创建了你的第一个函数！',
    icon: '🧙',
    lessonId: 'ch2-l2',
  },
  {
    id: 'ai_pioneer',
    title: 'AI 先锋',
    description: '用自然语言创建了第一个 AI 应用！',
    icon: '🤖',
    lessonId: 'ch3-l3',
  },
  {
    id: 'xp_100',
    title: '初级编程者',
    description: '获得了 100 经验值！',
    icon: '⭐',
    xpRequired: 100,
  },
  {
    id: 'xp_500',
    title: '中级编程者',
    description: '获得了 500 经验值！',
    icon: '🌟',
    xpRequired: 500,
  },
];

export function xpToLevel(xp: number): number {
  return Math.floor(Math.sqrt(xp / 50)) + 1;
}
