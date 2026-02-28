import { GameAction, BlockType, Direction } from '../../types/game';

/**
 * Parses Python-like game commands from user code output
 * and converts them to GameAction[]
 *
 * Supported commands:
 *   move(n)         - move forward n steps
 *   turn_right()    - turn 90° clockwise
 *   turn_left()     - turn 90° counter-clockwise
 *   place_block()   - place a block in front
 *   mine()          - mine the block in front
 *   say("message")  - display a message
 *   jump()          - jump (move up 1)
 */
export function parseGameCommands(code: string): GameAction[] {
  const actions: GameAction[] = [];
  const lines = code.split('\n');

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    // move(n)
    const moveMatch = line.match(/^move\s*\(\s*(\d+)\s*\)/);
    if (moveMatch) {
      const steps = parseInt(moveMatch[1], 10);
      for (let i = 0; i < steps; i++) {
        actions.push({ type: 'move' });
      }
      continue;
    }

    // turn_right()
    if (/^turn_right\s*\(\s*\)/.test(line)) {
      actions.push({ type: 'turn', degrees: 90 });
      continue;
    }

    // turn_left()
    if (/^turn_left\s*\(\s*\)/.test(line)) {
      actions.push({ type: 'turn', degrees: -90 });
      continue;
    }

    // place_block() or place_block("type")
    const placeMatch = line.match(/^place_block\s*\(\s*(?:"([^"]+)")?\s*\)/);
    if (placeMatch) {
      const blockType = (placeMatch[1] ?? 'dirt') as BlockType;
      actions.push({ type: 'place', blockType });
      continue;
    }

    // mine()
    if (/^mine\s*\(\s*\)/.test(line)) {
      actions.push({ type: 'mine' });
      continue;
    }

    // say("message")
    const sayMatch = line.match(/^say\s*\(\s*"([^"]+)"\s*\)/);
    if (sayMatch) {
      actions.push({ type: 'say', message: sayMatch[1] });
      continue;
    }

    // jump()
    if (/^jump\s*\(\s*\)/.test(line)) {
      actions.push({ type: 'jump' });
      continue;
    }
  }

  return actions;
}

/**
 * Simple Python interpreter that handles basic game commands
 * Expands loops and processes basic control flow
 */
export function interpretPythonGameCode(code: string): GameAction[] {
  const actions: GameAction[] = [];

  try {
    const expanded = expandCode(code, 0);
    return parseGameCommands(expanded);
  } catch {
    // If expansion fails, try direct parsing
    return parseGameCommands(code);
  }
}

function expandCode(code: string, depth: number): string {
  if (depth > 10) return ''; // prevent infinite recursion

  const lines = code.split('\n');
  const result: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // Handle for loop: for i in range(n):
    const forMatch = trimmed.match(/^for\s+\w+\s+in\s+range\s*\((\d+)(?:\s*,\s*(\d+))?\)\s*:/);
    if (forMatch) {
      const start = forMatch[2] ? parseInt(forMatch[1], 10) : 0;
      const end = forMatch[2] ? parseInt(forMatch[2], 10) : parseInt(forMatch[1], 10);

      // Collect loop body (indented lines)
      const baseIndent = line.search(/\S/);
      const bodyLines: string[] = [];
      i++;

      while (i < lines.length) {
        const bodyLine = lines[i];
        const bodyTrimmed = bodyLine.trim();
        if (!bodyTrimmed) {
          i++;
          continue;
        }
        const bodyIndent = bodyLine.search(/\S/);
        if (bodyIndent <= baseIndent) break;
        bodyLines.push(bodyLine.slice(baseIndent + 4)); // remove indent
        i++;
      }

      // Expand loop body `end - start` times
      const count = Math.min(end - start, 100); // max 100 iterations for safety
      for (let j = 0; j < count; j++) {
        const expanded = expandCode(bodyLines.join('\n'), depth + 1);
        result.push(expanded);
      }
      continue;
    }

    // Skip non-game Python lines
    result.push(trimmed);
    i++;
  }

  return result.join('\n');
}

/**
 * Creates a standard scene layout for lesson tasks
 */
export function createLessonScene(lessonId: string): {
  grid: BlockType[][];
  steveX: number;
  steveY: number;
  steveDir: Direction;
  goalX?: number;
  goalY?: number;
} {
  const emptyGrid = (): BlockType[][] => {
    const grid: BlockType[][] = [];
    for (let y = 0; y < 12; y++) {
      const row: BlockType[] = [];
      for (let x = 0; x < 16; x++) {
        if (y >= 9) row.push(y === 9 ? 'grass' : 'dirt');
        else row.push('empty');
      }
      grid.push(row);
    }
    return grid;
  };

  switch (lessonId) {
    case 'ch1-l1':
      return { grid: emptyGrid(), steveX: 4, steveY: 8, steveDir: 'right' };

    case 'ch1-l2':
      return { grid: emptyGrid(), steveX: 1, steveY: 5, steveDir: 'right', goalX: 10, goalY: 8 };

    case 'ch1-l3': {
      const grid = emptyGrid();
      // Clear some ground for fence building
      return { grid, steveX: 2, steveY: 8, steveDir: 'right' };
    }

    default:
      return { grid: emptyGrid(), steveX: 4, steveY: 8, steveDir: 'right' };
  }
}
