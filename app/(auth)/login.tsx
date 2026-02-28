import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { useAuthStore } from '../../store/authStore';
import { PixelButton } from '../../components/ui/PixelButton';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuthStore();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('提示', '请填写邮箱和密码');
      return;
    }
    setLoading(true);
    try {
      await signIn(email, password);
      router.replace('/(tabs)');
    } catch (e: any) {
      Alert.alert('登录失败', e.message ?? '请检查邮箱和密码');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.kav}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {/* Logo & Title */}
          <View style={styles.header}>
            <Text style={styles.logo}>⛏️</Text>
            <Text style={styles.appName}>KidCode</Text>
            <Text style={styles.tagline}>用代码探索你的Minecraft世界！</Text>
          </View>

          {/* Login Card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>登录账号</Text>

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
                autoCorrect={false}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>🔒 密码</Text>
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="请输入密码"
                placeholderTextColor={Colors.textMuted}
                secureTextEntry
              />
            </View>

            <PixelButton
              title="开始冒险！"
              onPress={handleLogin}
              loading={loading}
              size="lg"
              style={styles.loginBtn}
            />

            <TouchableOpacity onPress={() => router.push('/(auth)/register')} style={styles.switchBtn}>
              <Text style={styles.switchText}>
                还没有账号？<Text style={styles.switchLink}>立即注册 →</Text>
              </Text>
            </TouchableOpacity>
          </View>

          {/* Decorative blocks */}
          <View style={styles.blocks}>
            {['🌱', '🪨', '💎', '🌊', '🔥'].map((emoji, i) => (
              <View key={i} style={[styles.block, { backgroundColor: blockColors[i] }]}>
                <Text style={styles.blockEmoji}>{emoji}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const blockColors = ['#4CAF50', '#9E9E9E', '#00BCD4', '#2196F3', '#FF5722'];

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  kav: { flex: 1 },
  scroll: { flexGrow: 1, padding: 24, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 32 },
  logo: { fontSize: 64 },
  appName: {
    color: Colors.text,
    fontSize: 36,
    fontWeight: '900',
    letterSpacing: 2,
    marginTop: 8,
  },
  tagline: {
    color: Colors.textSecondary,
    fontSize: 14,
    marginTop: 4,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    gap: 16,
  },
  cardTitle: {
    color: Colors.text,
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  field: { gap: 6 },
  label: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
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
  loginBtn: { marginTop: 8 },
  switchBtn: { alignItems: 'center', marginTop: 4 },
  switchText: { color: Colors.textSecondary, fontSize: 14 },
  switchLink: { color: Colors.primary, fontWeight: '600' },
  blocks: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginTop: 32,
  },
  block: {
    width: 48,
    height: 48,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: 'rgba(0,0,0,0.3)',
  },
  blockEmoji: { fontSize: 24 },
});
