import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Modal,
} from 'react-native';
import { router } from 'expo-router';
import { Colors } from '../constants/Colors';
import { MonacoEditor } from '../components/CodeEditor/MonacoEditor';
import { PythonRunner, PythonRunnerRef } from '../components/CodeEditor/PythonRunner';
import { GameCanvas } from '../components/GameScene/GameCanvas';
import { ChatInterface } from '../components/AIChat/ChatInterface';
import { PixelButton } from '../components/ui/PixelButton';
import { useGameStore } from '../store/gameStore';
import { interpretPythonGameCode } from '../components/GameScene/gameEngine';

const STARTER_CODE = `# 🎮 自由编程沙盒
# 用代码控制史蒂夫！
#
# 可用指令：
#   move(步数)      — 向前走
#   turn_right()    — 向右转
#   turn_left()     — 向左转
#   place_block()   — 放置方块
#   mine()          — 挖掘方块
#   say("消息")     — 史蒂夫说话
#   print("文字")   — 输出文字

# 试试这个：
for i in range(5):
    move(2)
    turn_right()
    place_block()
`;

export default function PlaygroundScreen() {
  const [code, setCode] = useState(STARTER_CODE);
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [aiVisible, setAiVisible] = useState(false);
  const runnerRef = useRef<PythonRunnerRef>(null);
  const { executeActions, reset } = useGameStore();

  const handleRun = () => {
    setOutput('');
    setError('');
    reset();
    runnerRef.current?.runCode(code);
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>← 返回</Text>
        </TouchableOpacity>
        <Text style={styles.title}>🎮 自由编程沙盒</Text>
        <TouchableOpacity onPress={() => setAiVisible(true)}>
          <Text style={styles.aiBtn}>🤖 AI</Text>
        </TouchableOpacity>
      </View>

      {/* Game Canvas */}
      <GameCanvas showMessages animationSpeed={300} />

      {/* Editor */}
      <MonacoEditor value={code} onChange={setCode} height={220} />

      {/* Output */}
      {(output || error) && (
        <View style={[styles.output, error && styles.errorOutput]}>
          <Text style={[styles.outputText, error && styles.errorText]}>{error || output}</Text>
        </View>
      )}

      {/* Buttons */}
      <View style={styles.actions}>
        <PixelButton title="▶ 运行" onPress={handleRun} size="md" style={{ flex: 1 }} />
        <PixelButton title="🔄 重置" onPress={() => { reset(); setOutput(''); setError(''); }} variant="ghost" size="md" style={{ flex: 1 }} />
        <PixelButton title="清空" onPress={() => setCode('')} variant="danger" size="md" style={{ flex: 1 }} />
      </View>

      <PythonRunner
        ref={runnerRef}
        onOutput={(o) => setOutput(o)}
        onError={(e) => setError(e)}
        onGameCommands={(cmds) => {
          const actions = interpretPythonGameCode(cmds);
          if (actions.length > 0) executeActions(actions);
        }}
      />

      <Modal visible={aiVisible} animationType="slide" presentationStyle="pageSheet">
        <ChatInterface currentCode={code} currentError={error} onClose={() => setAiVisible(false)} />
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.cardBorder,
  },
  back: { color: Colors.textSecondary, fontSize: 15 },
  title: { color: Colors.text, fontSize: 16, fontWeight: '700' },
  aiBtn: { fontSize: 20 },
  output: {
    backgroundColor: '#0d1117',
    marginHorizontal: 0,
    padding: 10,
    maxHeight: 80,
    borderTopWidth: 1,
    borderTopColor: Colors.cardBorder,
  },
  errorOutput: { borderTopColor: Colors.danger },
  outputText: { color: '#a6e22e', fontSize: 12, fontFamily: 'monospace' },
  errorText: { color: '#ff9999' },
  actions: {
    flexDirection: 'row',
    gap: 10,
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.cardBorder,
  },
});
