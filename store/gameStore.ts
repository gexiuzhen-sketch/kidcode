import { create } from 'zustand';
import { GameState, GameAction, BlockType, Direction, GRID_COLS, GRID_ROWS } from '../types/game';

function createInitialGrid(): BlockType[][] {
  const grid: BlockType[][] = [];
  for (let y = 0; y < GRID_ROWS; y++) {
    const row: BlockType[] = [];
    for (let x = 0; x < GRID_COLS; x++) {
      // Bottom 3 rows are ground
      if (y >= GRID_ROWS - 3) {
        row.push(y === GRID_ROWS - 3 ? 'grass' : 'dirt');
      } else {
        row.push('empty');
      }
    }
    grid.push(row);
  }
  return grid;
}

const INITIAL_STATE: GameState = {
  grid: createInitialGrid(),
  stevePos: { x: 2, y: GRID_ROWS - 4 },
  steveDir: 'right',
  inventory: {},
  messages: [],
  actions: [],
  completed: false,
  stepIndex: 0,
};

interface GameStore {
  state: GameState;
  isAnimating: boolean;
  reset: (customGrid?: BlockType[][], steveX?: number, steveY?: number) => void;
  loadScene: (scene: LevelScene) => void;
  executeActions: (actions: GameAction[]) => void;
  stepForward: () => void;
}

export interface LevelScene {
  grid: BlockType[][];
  steveX: number;
  steveY: number;
  steveDir: Direction;
  goalX?: number;
  goalY?: number;
}

function moveInDirection(pos: { x: number; y: number }, dir: Direction, steps = 1) {
  const newPos = { ...pos };
  switch (dir) {
    case 'right': newPos.x = Math.min(GRID_COLS - 1, pos.x + steps); break;
    case 'left': newPos.x = Math.max(0, pos.x - steps); break;
    case 'up': newPos.y = Math.max(0, pos.y - steps); break;
    case 'down': newPos.y = Math.min(GRID_ROWS - 1, pos.y + steps); break;
  }
  return newPos;
}

function turnDirection(current: Direction, degrees: number): Direction {
  const dirs: Direction[] = ['up', 'right', 'down', 'left'];
  const idx = dirs.indexOf(current);
  const steps = Math.round(degrees / 90);
  return dirs[(idx + steps + 4) % 4];
}

export const useGameStore = create<GameStore>((set, get) => ({
  state: INITIAL_STATE,
  isAnimating: false,

  reset: (customGrid, steveX, steveY) => {
    const grid = customGrid ?? createInitialGrid();
    set({
      state: {
        ...INITIAL_STATE,
        grid,
        stevePos: {
          x: steveX ?? 2,
          y: steveY ?? GRID_ROWS - 4,
        },
        actions: [],
        messages: [],
        completed: false,
        stepIndex: 0,
      },
      isAnimating: false,
    });
  },

  loadScene: (scene) => {
    const grid = scene.grid.map((row) => [...row]);
    if (scene.goalX !== undefined && scene.goalY !== undefined) {
      grid[scene.goalY][scene.goalX] = 'goal';
    }
    set({
      state: {
        grid,
        stevePos: { x: scene.steveX, y: scene.steveY },
        steveDir: scene.steveDir,
        inventory: {},
        messages: [],
        actions: [],
        completed: false,
        stepIndex: 0,
      },
      isAnimating: false,
    });
  },

  executeActions: (actions) => {
    set((store) => ({
      state: { ...store.state, actions, stepIndex: 0 },
      isAnimating: true,
    }));
  },

  stepForward: () => {
    const { state } = get();
    if (state.stepIndex >= state.actions.length) {
      set({ isAnimating: false });
      return;
    }

    const action = state.actions[state.stepIndex];
    let newState = { ...state, stepIndex: state.stepIndex + 1 };

    switch (action.type) {
      case 'move': {
        const newPos = moveInDirection(state.stevePos, state.steveDir);
        newState.stevePos = newPos;
        // Check if reached goal
        if (newState.grid[newPos.y]?.[newPos.x] === 'goal') {
          newState.completed = true;
        }
        break;
      }
      case 'turn': {
        newState.steveDir = turnDirection(state.steveDir, action.degrees ?? 90);
        break;
      }
      case 'place': {
        const placePos = moveInDirection(state.stevePos, state.steveDir);
        if (placePos.x >= 0 && placePos.x < GRID_COLS && placePos.y >= 0 && placePos.y < GRID_ROWS) {
          const newGrid = newState.grid.map((row) => [...row]);
          newGrid[placePos.y][placePos.x] = action.blockType ?? 'dirt';
          newState.grid = newGrid;
        }
        break;
      }
      case 'mine': {
        const minePos = moveInDirection(state.stevePos, state.steveDir);
        if (minePos.x >= 0 && minePos.x < GRID_COLS && minePos.y >= 0 && minePos.y < GRID_ROWS) {
          const blockType = newState.grid[minePos.y][minePos.x];
          if (blockType !== 'empty') {
            const newGrid = newState.grid.map((row) => [...row]);
            newGrid[minePos.y][minePos.x] = 'empty';
            newState.grid = newGrid;
            newState.inventory = {
              ...newState.inventory,
              [blockType]: ((newState.inventory as Record<string, number>)[blockType] ?? 0) + 1,
            };
          }
        }
        break;
      }
      case 'say': {
        newState.messages = [...state.messages, action.message ?? ''];
        break;
      }
    }

    set({ state: newState });
  },
}));
