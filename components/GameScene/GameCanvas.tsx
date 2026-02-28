import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, useWindowDimensions } from 'react-native';
import { useGameStore } from '../../store/gameStore';
import { BlockType, Direction, GRID_COLS, GRID_ROWS } from '../../types/game';
import { Colors } from '../../constants/Colors';

const BLOCK_COLORS: Record<BlockType, string> = {
  empty: 'transparent',
  grass: '#4CAF50',
  dirt: '#8D6E63',
  stone: '#9E9E9E',
  water: '#2196F3',
  wood: '#795548',
  leaves: '#388E3C',
  sand: '#FFC107',
  diamond: '#00BCD4',
  gold: '#FFD700',
  lava: '#FF5722',
  goal: '#FFD700',
};

const BLOCK_BORDER: Record<BlockType, string> = {
  empty: 'transparent',
  grass: '#388E3C',
  dirt: '#5D4037',
  stone: '#757575',
  water: '#1976D2',
  wood: '#4E342E',
  leaves: '#2E7D32',
  sand: '#F9A825',
  diamond: '#00838F',
  gold: '#F9A825',
  lava: '#E64A19',
  goal: '#FFA000',
};

const STEVE_DIR_EMOJI: Record<Direction, string> = {
  right: '🧑‍💻',
  left: '🧑‍💻',
  up: '🧑‍💻',
  down: '🧑‍💻',
};

interface GameCanvasProps {
  showMessages?: boolean;
  animationSpeed?: number; // ms between steps
}

export function GameCanvas({ showMessages = true, animationSpeed = 400 }: GameCanvasProps) {
  const { state, isAnimating, stepForward } = useGameStore();
  const { width } = useWindowDimensions();
  const animInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  const CELL_SIZE = Math.floor((width - 32) / GRID_COLS);

  useEffect(() => {
    if (isAnimating) {
      animInterval.current = setInterval(() => {
        stepForward();
      }, animationSpeed);
    } else {
      if (animInterval.current) clearInterval(animInterval.current);
    }
    return () => {
      if (animInterval.current) clearInterval(animInterval.current);
    };
  }, [isAnimating, stepForward, animationSpeed]);

  return (
    <View style={styles.container}>
      {/* Game grid */}
      <View style={[styles.grid, { width: CELL_SIZE * GRID_COLS }]}>
        {state.grid.map((row, y) =>
          row.map((blockType, x) => {
            const isSteve = state.stevePos.x === x && state.stevePos.y === y;
            const isGoal = blockType === 'goal';
            return (
              <View
                key={`${x}-${y}`}
                style={[
                  styles.cell,
                  {
                    width: CELL_SIZE,
                    height: CELL_SIZE,
                    backgroundColor: isSteve ? 'transparent' : BLOCK_COLORS[blockType],
                    borderColor: isSteve ? 'transparent' : BLOCK_BORDER[blockType],
                    left: x * CELL_SIZE,
                    top: y * CELL_SIZE,
                  },
                ]}
              >
                {isSteve && (
                  <Text style={{ fontSize: CELL_SIZE * 0.7, textAlign: 'center' }}>
                    {STEVE_DIR_EMOJI[state.steveDir]}
                  </Text>
                )}
                {isGoal && !isSteve && (
                  <Text style={{ fontSize: CELL_SIZE * 0.6, textAlign: 'center' }}>🚩</Text>
                )}
              </View>
            );
          })
        )}
      </View>

      {/* Completion banner */}
      {state.completed && (
        <View style={styles.completionBanner}>
          <Text style={styles.completionText}>🎉 任务完成！太棒了！</Text>
        </View>
      )}

      {/* Messages */}
      {showMessages && state.messages.length > 0 && (
        <View style={styles.messageBox}>
          <Text style={styles.messageLabel}>📢 史蒂夫说：</Text>
          {state.messages.map((msg, i) => (
            <Text key={i} style={styles.messageText}>
              {msg}
            </Text>
          ))}
        </View>
      )}

      {/* Inventory */}
      {Object.keys(state.inventory).length > 0 && (
        <View style={styles.inventoryBar}>
          <Text style={styles.inventoryLabel}>🎒 物品栏</Text>
          {Object.entries(state.inventory).map(([block, count]) => (
            <View key={block} style={styles.inventoryItem}>
              <View style={[styles.inventoryBlock, { backgroundColor: BLOCK_COLORS[block as BlockType] }]} />
              <Text style={styles.inventoryCount}>{count}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Status bar */}
      <View style={styles.statusBar}>
        <Text style={styles.statusText}>
          📍 ({state.stevePos.x}, {state.stevePos.y}) {dirEmoji(state.steveDir)}
        </Text>
        {isAnimating && (
          <Text style={styles.statusText}>⚡ 执行中...</Text>
        )}
        {!isAnimating && state.actions.length > 0 && (
          <Text style={styles.statusText}>✅ 已完成 {state.stepIndex} 步</Text>
        )}
      </View>
    </View>
  );
}

function dirEmoji(dir: Direction): string {
  const map: Record<Direction, string> = { right: '→', left: '←', up: '↑', down: '↓' };
  return map[dir];
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#87CEEB', // sky blue background
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: Colors.cardBorder,
  },
  grid: {
    position: 'relative',
    height: undefined,
    aspectRatio: GRID_COLS / GRID_ROWS,
  },
  cell: {
    position: 'absolute',
    borderWidth: 0.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completionBanner: {
    backgroundColor: Colors.success,
    padding: 10,
    alignItems: 'center',
  },
  completionText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  messageBox: {
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 10,
  },
  messageLabel: {
    color: Colors.accent,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
  },
  messageText: {
    color: '#fff',
    fontSize: 13,
  },
  inventoryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    padding: 8,
    gap: 8,
  },
  inventoryLabel: {
    color: Colors.textSecondary,
    fontSize: 12,
  },
  inventoryItem: {
    alignItems: 'center',
    gap: 2,
  },
  inventoryBlock: {
    width: 20,
    height: 20,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  inventoryCount: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
  statusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 6,
    paddingHorizontal: 10,
  },
  statusText: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontFamily: 'monospace',
  },
});
