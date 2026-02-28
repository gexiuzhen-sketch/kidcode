import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, SafeAreaView,
  KeyboardAvoidingView, Platform, ScrollView, Alert, TouchableOpacity,
} from 'react-native';
import { router } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { useAuthStore } from '../../store/authStore';
import { PixelButton } from '../../components/ui/PixelButton';

export default function RegisterScreen() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuthStore();

  const handleRegister = async () => {
    if (!username || !email || !password) {
      Alert.alert('提示', '请填写所有字段');
      return;
    }
    if (password.length < 6) {
      Alert.alert('提示', '密码至少需要6位');
      return;
    }
    setLoading(true);
    try {
      await signUp(email, password, username);
      Alert.alert(
        '注册成功！🎉',
        '请检查邮箱完成验证，然后登录开始冒险！',
        [{ text: '去登录', onPress: () => router.replace('/(auth)/login') }]
      );
    } catch (e: any) {
      Alert.alert('注册失败', e.message ?? '请稍后再试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.kav} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Text style={styles.logo}>🌱</Text>
            <Text style={styles.title}>创建你的角色</Text>
            <Text style={styles.sub}>开始你的编程冒险之旅！</Text>
          </View>

          <View style={styles.card}>
            <View style={styles.field}>
              <Text style={styles.label}>🎮 玩家名（昵称）</Text>
              <TextInput
                style={styles.input}
                value={username}
                onChangeText={setUsername}
                placeholder="例如：小明_Coder"
                placeholderTextColor={Colors.textMuted}
                maxLength={20}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>📧 邮箱</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="your@email.com"
                placeholderTextColor={Colors.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>🔒 密码（至少6位）</Text>
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="设置一个安全密码"
                placeholderTextColor={Colors.textMuted}
                secureTextEntry
              />
            </View>

            <PixelButton title="创建角色！🚀" onPress={handleRegister} loading={loading} size="lg" style={{ marginTop: 8 }} />

            <TouchableOpacity onPress={() => router.back()} style={styles.back}>
              <Text style={styles.backText}>← 返回登录</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  kav: { flex: 1 },
  scroll: { flexGrow: 1, padding: 24, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 28 },
  logo: { fontSize: 56 },
  title: { color: Colors.text, fontSize: 28, fontWeight: '800', marginTop: 12 },
  sub: { color: Colors.textSecondary, fontSize: 14, marginTop: 4 },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    gap: 16,
  },
  field: { gap: 6 },
  label: { color: Colors.textSecondary, fontSize: 13, fontWeight: '600' },
  input: {
    backgroundColor: Colors.surface,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: Colors.text,
    fontSize: 15,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  back: { alignItems: 'center', marginTop: 4 },
  backText: { color: Colors.textSecondary, fontSize: 14 },
});
