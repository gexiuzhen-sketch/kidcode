import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, ScrollView, StyleSheet, SafeAreaView,
  KeyboardAvoidingView, Platform, TouchableOpacity, Alert,
} from 'react-native';
import { Colors } from '../../constants/Colors';
import { PixelButton } from '../../components/ui/PixelButton';
import { PythonRunner, PythonRunnerRef } from '../../components/CodeEditor/PythonRunner';
import { generateCodeFromIdea, ChatMessage } from '../../lib/claude';
import { MonacoEditor } from '../../components/CodeEditor/MonacoEditor';
import { GameCanvas } from '../../components/GameScene/GameCanvas';
import { useGameStore } from '../../store/gameStore';
import { interpretPythonGameCode } from '../../components/GameScene/gameEngine';

const IDEA_EXAMPLES = [
  '🎲 一个猜数字游戏，1-100之间，有5次机会',
  '📊 计算我的BMI（体重/身高²），告诉我是否健康',
  '🌡️ 将摄氏度转换成华氏度的计算器',
  '📅 问我今天做了什么，记录在一个日记里',
  '🃏 随机生成一个Minecraft玩家名字',
];

export default function AILabScreen() {
  const [idea, setIdea] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [explanation, setExplanation] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [loadingAI, setLoadingAI] = useState(false);
  const [runnerReady, setRunnerReady] = useState(false);
  const [history, setHistory] = useState<ChatMessage[]>([]);
  const [tab, setTab] = useState<'idea' | 'code' | 'game'>('idea');
  const runnerRef = useRef<PythonRunnerRef>(null);
  const { executeActions, reset } = useGameStore();

  const handleGenerate = async () => {
    if (!idea.trim()) {
      Alert.alert('提示', '请先描述你的应用想法！');
      return;
    }
    setLoadingAI(true);
    setOutput('');
    setError('');
    try {
      const result = await generateCodeFromIdea(idea, history);
      setGeneratedCode(result.code);
      setExplanation(result.explanation);
      setHistory([
        ...history,
        { role: 'user', content: `我想创建：${idea}` },
        { role: 'assistant', content: result.fullResponse },
      ]);
      setTab('code');
    } catch (e: any) {
      Alert.alert('AI 生成失败', e.message ?? '请检查网络连接');
    } finally {
      setLoadingAI(false);
    }
  };

  const handleRun = () => {
    if (!generatedCode.trim()) return;
    setOutput('');
    setError('');
    reset();
    runnerRef.current?.runCode(generatedCode);
  };

  const handleIterate = async () => {
    const feedback = `代码运行了，输出是：${output}。${error ? '错误：' + error + '。' : ''}请根据这个结果改进代码。`;
    setLoadingAI(true);
    try {
      const result = await generateCodeFromIdea(feedback, history);
      setGeneratedCode(result.code || generatedCode);
      setExplanation(result.explanation);
      setHistory([...history, { role: 'user', content: feedback }, { role: 'assistant', content: result.fullResponse }]);
    } catch (e: any) {
      Alert.alert('迭代失败', e.message);
    } finally {
      setLoadingAI(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <Text style={styles.title}>🤖 AI 编程实验室</Text>
          <Text style={styles.subtitle}>用自然语言描述你的想法，让 AI 帮你写代码！</Text>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          {(['idea', 'code', 'game'] as const).map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.tab, tab === t && styles.tabActive]}
              onPress={() => setTab(t)}
            >
              <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
                {t === 'idea' ? '💡 想法' : t === 'code' ? '💻 代码' : '🎮 运行'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {tab === 'idea' && (
            <View style={styles.section}>
              <Text style={styles.label}>描述你想做的应用：</Text>
              <TextInput
                style={styles.ideaInput}
                value={idea}
                onChangeText={setIdea}
                placeholder="例如：一个猜数字游戏，让用户猜1-100的数字..."
                placeholderTextColor={Colors.textMuted}
                multiline
                numberOfLines={4}
              />

              <Text style={styles.examplesLabel}>💡 创意参考：</Text>
              {IDEA_EXAMPLES.map((ex, i) => (
                <TouchableOpacity key={i} style={styles.example} onPress={() => setIdea(ex.slice(2))}>
                  <Text style={styles.exampleText}>{ex}</Text>
                </TouchableOpacity>
              ))}

              <PixelButton
                title="让 AI 帮我写代码！"
                onPress={handleGenerate}
                loading={loadingAI}
                size="lg"
                icon="🚀"
                style={{ marginTop: 12 }}
              />
            </View>
          )}

          {tab === 'code' && (
            <View style={styles.section}>
              {explanation ? (
                <View style={styles.explanationBox}>
                  <Text style={styles.explanationTitle}>🤖 小码说：</Text>
                  <Text style={styles.explanationText}>{explanation}</Text>
                </View>
              ) : null}

              <Text style={styles.label}>生成的代码（可以修改）：</Text>
              <MonacoEditor
                value={generatedCode || '# 先在「想法」页面描述你的应用\n# AI 会在这里生成代码！\n\nprint("Hello, KidCode!")\n'}
                onChange={setGeneratedCode}
                height={300}
              />

              <View style={styles.codeActions}>
                <PixelButton title="▶ 运行" onPress={() => { handleRun(); setTab('game'); }} size="md" icon="" style={{ flex: 1 }} />
                {history.length > 0 && (
                  <PixelButton title="迭代改进" onPress={handleIterate} loading={loadingAI} variant="secondary" size="md" style={{ flex: 1 }} />
                )}
              </View>
            </View>
          )}

          {tab === 'game' && (
            <View style={styles.section}>
              <Text style={styles.label}>输出结果：</Text>
              {output ? (
                <View style={styles.outputBox}>
                  <Text style={styles.outputText}>{output}</Text>
                </View>
              ) : (
                <View style={styles.outputBox}>
                  <Text style={styles.outputPlaceholder}>点击「运行」查看结果...</Text>
                </View>
              )}
              {error ? (
                <View style={styles.errorBox}>
                  <Text style={styles.errorTitle}>❌ 错误：</Text>
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              <Text style={styles.label}>🎮 Minecraft 场景：</Text>
              <GameCanvas showMessages />

              <View style={styles.codeActions}>
                <PixelButton
                  title="▶ 重新运行"
                  onPress={() => { handleRun(); }}
                  size="md"
                  style={{ flex: 1 }}
                />
                <PixelButton
                  title="← 修改代码"
                  onPress={() => setTab('code')}
                  variant="ghost"
                  size="md"
                  style={{ flex: 1 }}
                />
              </View>
            </View>
          )}
        </ScrollView>

        {/* Hidden Python runner */}
        <PythonRunner
          ref={runnerRef}
          onReady={() => setRunnerReady(true)}
          onOutput={(out) => setOutput(out)}
          onError={(err) => setError(err)}
          onGameCommands={(cmds) => {
            const actions = interpretPythonGameCode(cmds);
            if (actions.length > 0) executeActions(actions);
          }}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { padding: 16, paddingBottom: 8 },
  title: { color: Colors.text, fontSize: 22, fontWeight: '800' },
  subtitle: { color: Colors.textSecondary, fontSize: 13, marginTop: 4 },
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: Colors.cardBorder },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  tabActive: { borderBottomWidth: 2, borderBottomColor: Colors.primary },
  tabText: { color: Colors.textMuted, fontSize: 13, fontWeight: '600' },
  tabTextActive: { color: Colors.primary },
  content: { padding: 16, gap: 12, paddingBottom: 40 },
  section: { gap: 12 },
  label: { color: Colors.textSecondary, fontSize: 14, fontWeight: '600' },
  ideaInput: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 14,
    color: Colors.text,
    fontSize: 15,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  examplesLabel: { color: Colors.textMuted, fontSize: 12 },
  example: {
    backgroundColor: Colors.surface,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  exampleText: { color: Colors.textSecondary, fontSize: 13 },
  explanationBox: {
    backgroundColor: Colors.surfaceLight,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.secondary + '60',
  },
  explanationTitle: { color: Colors.secondary, fontWeight: '700', fontSize: 13, marginBottom: 6 },
  explanationText: { color: Colors.textSecondary, fontSize: 13, lineHeight: 20 },
  codeActions: { flexDirection: 'row', gap: 10 },
  outputBox: {
    backgroundColor: '#0d1117',
    borderRadius: 10,
    padding: 14,
    minHeight: 80,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  outputText: { color: '#a6e22e', fontSize: 13, fontFamily: 'monospace', lineHeight: 20 },
  outputPlaceholder: { color: Colors.textMuted, fontSize: 13 },
  errorBox: {
    backgroundColor: '#2d1b1b',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.danger,
  },
  errorTitle: { color: Colors.danger, fontWeight: '700', fontSize: 13 },
  errorText: { color: '#ff9999', fontSize: 12, fontFamily: 'monospace', marginTop: 4 },
});
