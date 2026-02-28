export type Direction = 'up' | 'down' | 'left' | 'right';
export type BlockType = 'empty' | 'grass' | 'dirt' | 'stone' | 'water' | 'wood' | 'leaves' | 'sand' | 'diamond' | 'lava' | 'goal';

export interface Position {
  x: number;
  y: number;
}

export interface Block {
  type: BlockType;
  color: string;
}

export interface GameAction {
  type: 'move' | 'turn' | 'place' | 'mine' | 'say' | 'jump';
  direction?: Direction;
  degrees?: number;
  blockType?: BlockType;
  message?: string;
}

export interface GameState {
  grid: BlockType[][];
  stevePos: Position;
  steveDir: Direction;
  inventory: Partial<Record<BlockType, number>>;
  messages: string[];
  actions: GameAction[];
  completed: boolean;
  stepIndex: number;
}

export const GRID_COLS = 16;
export const GRID_ROWS = 12;
