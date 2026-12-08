import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { pop, SafeAreaView, useSafeAreaInsets } from '@yyp/hybrid-navigation';

export default function ScreenE() {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.container}>
        {/* 顶部固定内容：键盘弹起时应保持原位、不被压缩 */}
        <View style={styles.topBlock}>
          <Text style={styles.title}>RN Screen E</Text>
          <Text style={styles.subtitle}>键盘避让 + Safe Area 测试页</Text>
          <Text style={styles.insetsDebug}>
            safeAreaInsets: top={insets.top.toFixed(1)} bottom={insets.bottom.toFixed(1)}
          </Text>
        </View>
        {/* 固定高度区域：不可压缩。剩余空间不足时 Yoga 会溢出，观察谁被挤出去 */}
        <View style={styles.fixedBlock}>
          <Text style={styles.spacerText}>固定 500dp 高（flexShrink: 0，不可压缩）</Text>
        </View>
        <TextInput
          style={styles.input}
          placeholder="点我弹出键盘，验证不被遮挡"
          placeholderTextColor="#9E9E9E"
        />
      </View>
      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <TouchableOpacity
          style={styles.button}
          onPress={async () => {
            try {
              await pop();
            } catch (e) {
              console.error('[ScreenE] pop failed:', e);
            }
          }}>
          <Text style={styles.buttonText}>← Pop Back（贴底部安全区）</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flex: 1,
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
  },
  topBlock: {
    alignItems: 'center',
  },
  fixedBlock: {
    height: 500,
    flexShrink: 0,
    alignSelf: 'stretch',
    marginVertical: 16,
    borderRadius: 10,
    backgroundColor: '#BBDEFB',
    borderWidth: 1,
    borderColor: '#64B5F6',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  spacerText: { fontSize: 13, color: '#1565C0', textAlign: 'center', paddingHorizontal: 12 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#0D47A1', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#1565C0', marginBottom: 12 },
  insetsDebug: { fontSize: 12, color: '#1976D2', marginBottom: 24 },
  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#1976D2',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#0D47A1',
    backgroundColor: 'white',
  },
  footer: {
    alignItems: 'center',
    paddingBottom: 12,
  },
  button: {
    backgroundColor: '#1565C0',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 10,
  },
  buttonText: { color: 'white', fontSize: 17, fontWeight: '600' },
});