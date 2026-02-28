import React, { useEffect, useState, useRef } from 'react';
import {
  View, Text, ScrollView, StyleSheet, SafeAreaView, TouchableOpacity,
  Modal, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import Markdown from 'react-native-markdown-display';
import { Colors } from '../../constants/Colors';
import { PixelButton } from '../../components/ui/PixelButton';
import { MonacoEditor } from '../../components/CodeEditor/MonacoEditor';
import { PythonRunner, PythonRunnerRef } from '../../components/CodeEditor/PythonRunner';
import { GameCanvas } from '../../components/GameScene/GameCanvas';
import { ChatInterface } from '../../components/AIChat/ChatInterface';
import { useGameStore } from '../../store/gameStore';
import { useProgressStore } from '../../store/progressStore';
import { useAuthStore } from '../../store/authStore';
import { interpretPythonGameCode, createLessonScene } from '../../components/GameScene/gameEngine';
import { Lesson, ContentBlock } from '../../types/course';
import chapter1 from '../../data/courses/chapter1.json';
import chapter2 from '../../data/courses/chapter2.json';
import chapter3 from '../../data/courses/chapter3.json';

const ALL_LESSONS: Record<string, { lesson: Lesson; chapterColor: string }> = {};
[chapter1, chapter2, chapter3].forEach((ch: any) => {
  ch.lessons.forEach((l: any) => {
    ALL_LESSONS[l.id] = { lesson: l, chapterColor: ch.color };
  });
});

export default function LessonScreen() {
  const { lessonId } = useLocalSearchParams<{ lessonId: string }>();
  const lessonData = lessonId ? ALL_LESSONS[lessonId] : null;
  const lesson = lessonData?.lesson;
  const chapterColor = lessonData?.chapterColor ?? Colors.primary;

  const [currentBlock, setCurrentBlock] = useState(0);
  const [code, setCode] = useState('');
  const [output, setOutput] = useState('');
  const [runError, setRunError] = useState('');
  const [aiVisible, setAiVisible] = useState(false);
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);
  const [runnerReady, setRunnerReady] = useState(false);

  const runnerRef = useRef<PythonRunnerRef>(null);
  const { loadScene, executeActions, reset, state: gameState } = useGameStore();
  const { completeLesson, saveCode, isCompleted, getCode } = useProgressStore();
  const { user, loadProfile } = useAuthStore();

  useEffect(() => {
    if (!lesson) return;
    // Initialize with saved code or starter code
    const saved = lessonId ? getCode(lessonId) : undefined;
    const taskBlock = lesson.blocks.find((b) => b.type === 'task');
    setCode(saved ?? taskBlock?.starterCode ?? '# 在这里写你的代码\n');

    // Load game scene
    if (lessonId) {
      const scene = createLessonScene(lessonId);
      loadScene(scene);
    }

    setCurrentBlock(0);
    setOutput('');
    setRunError('');
    setQuizAnswer(null);
  }, [lessonId]);

  if (!lesson) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={{ color: Colors.text, textAlign: 'center', marginTop: 40 }}>课程不存在</Text>
      </SafeAreaView>
    );
  }

  const block = lesson.blocks[currentBlock];
  const isLastBlock = currentBlock === lesson.blocks.length - 1;
  const alreadyCompleted = lessonId ? isCompleted(lessonId) : false;

  const handleRunCode = () => {
    setOutput('');
    setRunError('');
    reset();
    runnerRef.current?.runCode(code);
  };

  const handleComplete = async () => {
    if (!user || !lessonId) return;
    try {
      await completeLesson(user.id, lessonId, lesson.xpReward, code);
      await loadProfile();
      Alert.alert(
        '🎉 课程完成！',
        `太棒了！你获得了 ${lesson.xpReward} XP！`,
        [{ text: '继续！', onPress: () => router.back() }]
      );
    } catch (e: any) {
      Alert.alert('错误', e.message);
    }
  };

  const handleSaveCode = async () => {
    if (!user || !lessonId) return;
    await saveCode(user.id, lessonId, code);
    Alert.alert('已保存', '你的代码已保存！');
  };

  const renderBlock = (b: ContentBlock) => {
    switch (b.type) {
      case 'text':
        return (
          <Markdown style={markdownStyles}>{b.content}</Markdown>
        );

      case 'code':
        return (
          <View style={styles.codeBlock}>
            {b.caption && <Text style={styles.codeCaption}>{b.caption}</Text>}
            <MonacoEditor value={b.content} onChange={() => {}} readOnly height={180} />
          </View>
        );

      case 'quiz':
        return (
          <View style={styles.quizBlock}>
            <Text style={styles.quizQuestion}>❓ {b.question}</Text>
            <View style={styles.quizOptions}>
              {b.options?.map((opt, i) => {
                const selected = quizAnswer === i;
                const correct = i === b.answer;
                let bg = Colors.surface;
                if (quizAnswer !== null) {
                  bg = correct ? '#1b4332' : selected ? '#3d1c1c' : Colors.surface;
                }
                return (
                  <TouchableOpacity
                    key={i}
                    style={[styles.quizOption, { backgroundColor: bg, borderColor: selected ? (correct ? Colors.success : Colors.danger) : Colors.cardBorder }]}
                    onPress={() => setQuizAnswer(i)}
                    disabled={quizAnswer !== null}
                  >
                    <Text style={styles.quizOptionText}>
                      {quizAnswer !== null && correct ? '✅ ' : quizAnswer === i && !correct ? '❌ ' : `${String.fromCharCode(65 + i)}. `}
                      {opt}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            {quizAnswer !== null && (
              <Text style={[styles.quizResult, { color: quizAnswer === b.answer ? Colors.success : Colors.danger }]}>
                {quizAnswer === b.answer ? '🎉 回答正确！太棒了！' : `💡 再想想！正确答案是 ${String.fromCharCode(65 + (b.answer ?? 0))}`}
              </Text>
            )}
          </View>
        );

      case 'task':
        return (
          <View style={styles.taskBlock}>
            <Text style={styles.taskTitle}>✏️ 动手练习</Text>
            <Markdown style={markdownStyles}>{b.taskDescription ?? ''}</Markdown>

            {/* Code Editor */}
            <MonacoEditor value={code} onChange={setCode} height={240} />

            {/* Actions */}
            <View style={styles.actionRow}>
              <PixelButton title="▶ 运行" onPress={handleRunCode} size="md" style={{ flex: 1 }} />
              <PixelButton title="💾 保存" onPress={handleSaveCode} variant="ghost" size="md" style={{ flex: 1 }} />
              <TouchableOpacity style={styles.aiBtn} onPress={() => setAiVisible(true)}>
                <Text style={styles.aiBtnText}>🤖 问AI</Text>
              </TouchableOpacity>
            </View>

            {/* Output */}
            {(output || runError) && (
              <View style={styles.outputSection}>
                <Text style={styles.outputLabel}>输出：</Text>
                <View style={[styles.outputBox, runError ? styles.errorBox : null]}>
                  <Text style={[styles.outputText, runError && styles.errorText]}>
                    {runError || output || '（无输出）'}
                  </Text>
                </View>
                {runError && (
                  <PixelButton
                    title="🤖 让 AI 解释错误"
                    onPress={() => setAiVisible(true)}
                    variant="secondary"
                    size="sm"
                  />
                )}
              </View>
            )}

            {/* Game Canvas */}
            <Text style={styles.gameLabel}>🎮 Minecraft 场景：</Text>
            <GameCanvas showMessages />

            {/* Complete button */}
            <PixelButton
              title={alreadyCompleted ? '✅ 已完成' : '🏁 标记完成，领取 XP！'}
              onPress={handleComplete}
              disabled={alreadyCompleted}
              size="lg"
              style={{ marginTop: 8 }}
            />
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: chapterColor }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>← 返回</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.lessonTitle} numberOfLines={1}>{lesson.title}</Text>
          <Text style={styles.lessonSub}>{lesson.subtitle}</Text>
        </View>
        <View style={styles.xpBadge}>
          <Text style={styles.xpText}>+{lesson.xpReward}</Text>
          <Text style={styles.xpLabel}>XP</Text>
        </View>
      </View>

      {/* Progress indicator */}
      <View style={styles.progress}>
        {lesson.blocks.map((_, i) => (
          <TouchableOpacity key={i} onPress={() => setCurrentBlock(i)}>
            <View
              style={[
                styles.progressDot,
                {
                  backgroundColor:
                    i === currentBlock ? chapterColor : i < currentBlock ? Colors.success : Colors.cardBorder,
                  width: i === currentBlock ? 20 : 8,
                },
              ]}
            />
          </TouchableOpacity>
        ))}
      </View>

      {/* Content */}
      <ScrollView contentContainerStyle={styles.content}>
        {block && renderBlock(block)}
        <View style={styles.navButtons}>
          {currentBlock > 0 && (
            <PixelButton title="← 上一步" onPress={() => setCurrentBlock(c => c - 1)} variant="ghost" size="md" style={{ flex: 1 }} />
          )}
          {!isLastBlock && (
            <PixelButton title="下一步 →" onPress={() => setCurrentBlock(c => c + 1)} size="md" style={{ flex: 1 }} />
          )}
        </View>
        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Hidden Python runner */}
      <PythonRunner
        ref={runnerRef}
        onReady={() => setRunnerReady(true)}
        onOutput={(out) => setOutput(out)}
        onError={(err) => setRunError(err)}
        onGameCommands={(cmds) => {
          const actions = interpretPythonGameCode(cmds);
          if (actions.length > 0) executeActions(actions);
        }}
      />

      {/* AI Chat Modal */}
      <Modal visible={aiVisible} animationType="slide" presentationStyle="pageSheet">
        <ChatInterface
          lessonId={lessonId}
          currentCode={code}
          currentError={runError}
          onClose={() => setAiVisible(false)}
        />
      </Modal>
    </SafeAreaView>
  );
}

const markdownStyles: any = {
  body: { color: Colors.text, fontSize: 15, lineHeight: 24 },
  heading1: { color: Colors.text, fontSize: 20, fontWeight: '800', marginTop: 12, marginBottom: 8 },
  heading2: { color: Colors.text, fontSize: 17, fontWeight: '700', marginTop: 10, marginBottom: 6 },
  heading3: { color: Colors.textSecondary, fontSize: 15, fontWeight: '700', marginTop: 8 },
  paragraph: { color: Colors.text, marginBottom: 8 },
  code_inline: { backgroundColor: '#0d1117', color: '#a6e22e', fontFamily: 'monospace', padding: 3, borderRadius: 4 },
  fence: { backgroundColor: '#0d1117', borderRadius: 8, padding: 12 },
  code_block: { color: '#a6e22e', fontFamily: 'monospace', fontSize: 13 },
  table: { borderWidth: 1, borderColor: Colors.cardBorder },
  th: { backgroundColor: Colors.surfaceLight, padding: 8 },
  td: { padding: 8, borderTopWidth: 1, borderTopColor: Colors.cardBorder },
  bullet_list: { color: Colors.text },
  list_item: { color: Colors.text, marginBottom: 4 },
  strong: { fontWeight: '700', color: Colors.text },
  em: { fontStyle: 'italic' },
  blockquote: { backgroundColor: Colors.surfaceLight, borderLeftWidth: 4, borderLeftColor: Colors.primary, paddingLeft: 12, paddingVertical: 4, borderRadius: 4 },
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 2,
    gap: 10,
  },
  backBtn: { padding: 4 },
  backText: { color: Colors.textSecondary, fontSize: 15 },
  headerCenter: { flex: 1 },
  lessonTitle: { color: Colors.text, fontSize: 15, fontWeight: '700' },
  lessonSub: { color: Colors.textMuted, fontSize: 12 },
  xpBadge: { alignItems: 'center' },
  xpText: { color: Colors.accent, fontSize: 16, fontWeight: '800' },
  xpLabel: { color: Colors.accent, fontSize: 10 },
  progress: {
    flexDirection: 'row',
    gap: 6,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressDot: { height: 8, borderRadius: 4, transition: '0.2s' },
  content: { padding: 16, gap: 16 },
  navButtons: { flexDirection: 'row', gap: 12, marginTop: 8 },
  codeBlock: { gap: 6 },
  codeCaption: { color: Colors.textSecondary, fontSize: 12, fontStyle: 'italic' },
  quizBlock: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    gap: 12,
  },
  quizQuestion: { color: Colors.text, fontSize: 15, fontWeight: '600', lineHeight: 22 },
  quizOptions: { gap: 8 },
  quizOption: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  quizOptionText: { color: Colors.text, fontSize: 14 },
  quizResult: { fontSize: 14, fontWeight: '600', textAlign: 'center', padding: 8 },
  taskBlock: { gap: 12 },
  taskTitle: { color: Colors.accent, fontSize: 16, fontWeight: '700' },
  actionRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  aiBtn: {
    backgroundColor: '#6B21A8',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: '#4A1080',
  },
  aiBtnText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  outputSection: { gap: 8 },
  outputLabel: { color: Colors.textSecondary, fontSize: 13, fontWeight: '600' },
  outputBox: {
    backgroundColor: '#0d1117',
    borderRadius: 10,
    padding: 12,
    minHeight: 60,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  errorBox: { borderColor: Colors.danger },
  outputText: { color: '#a6e22e', fontSize: 13, fontFamily: 'monospace', lineHeight: 20 },
  errorText: { color: '#ff9999' },
  gameLabel: { color: Colors.textSecondary, fontSize: 14, fontWeight: '600' },
});
