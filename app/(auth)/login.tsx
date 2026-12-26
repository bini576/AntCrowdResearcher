/**
 * app/(auth)/login.tsx  —  Login Screen (Refreshed)
 * Premium dark login with gradient logo, animated field focus states.
 */
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  ActivityIndicator, KeyboardAvoidingView,
  Platform, StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { Colors, FontSize, Radius, Shadow, Spacing } from '../../constants/theme';

export default function LoginScreen() {
  const [email, setEmail]           = useState('');
  const [password, setPassword]     = useState('');
  const [showPass, setShowPass]     = useState(false);
  const [error, setError]           = useState('');
  const [loading, setLoading]       = useState(false);
  const [emailFocused, setEmailFocused]   = useState(false);
  const [passFocused,  setPassFocused]    = useState(false);
  const { signIn } = useAuth();
  const router     = useRouter();

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) { setError('Please enter both email and password.'); return; }
    setError('');
    setLoading(true);
    try {
      await signIn(email.trim(), password);
      router.replace('/(tabs)');
    } catch (err: any) {
      setError(err?.response?.data?.message || err.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg.primary }}>
      {/* Background gradient */}
      <LinearGradient colors={['#050A12', '#080C14', '#0a1628']} style={StyleSheet.absoluteFill} />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <SafeAreaView style={{ flex: 1, justifyContent: 'center', paddingHorizontal: Spacing.lg }}>

          {/* Logo area */}
          <View style={styles.logoArea}>
            <LinearGradient colors={['#00D4AA', '#00B8F5']} style={styles.logoCircle}>
              <MaterialCommunityIcons name="shield-search" size={36} color="#fff" />
            </LinearGradient>
            <Text style={styles.logoText}>ANTCROWD</Text>
            <View style={styles.logoPill}>
              <Text style={styles.logoPillText}>External Researcher Portal</Text>
            </View>
          </View>

          {/* Card */}
          <View style={[styles.card, Shadow.md]}>
            <Text style={styles.cardTitle}>Sign in to your account</Text>
            <Text style={styles.cardSub}>Access your research tasks and rewards</Text>

            {/* Email */}
            <View style={[styles.inputWrap, emailFocused && styles.inputFocused]}>
              <MaterialCommunityIcons name="email-outline" size={18} color={emailFocused ? Colors.brand.primary : Colors.text.muted} />
              <TextInput
                style={styles.input}
                placeholder="Email address"
                placeholderTextColor={Colors.text.muted}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={email}
                onChangeText={setEmail}
                onFocus={() => setEmailFocused(true)}
                onBlur={() => setEmailFocused(false)}
              />
            </View>

            {/* Password */}
            <View style={[styles.inputWrap, passFocused && styles.inputFocused]}>
              <MaterialCommunityIcons name="lock-outline" size={18} color={passFocused ? Colors.brand.primary : Colors.text.muted} />
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Password"
                placeholderTextColor={Colors.text.muted}
                secureTextEntry={!showPass}
                value={password}
                onChangeText={setPassword}
                onFocus={() => setPassFocused(true)}
                onBlur={() => setPassFocused(false)}
              />
              <TouchableOpacity onPress={() => setShowPass(p => !p)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <MaterialCommunityIcons name={showPass ? 'eye-off' : 'eye'} size={18} color={Colors.text.muted} />
              </TouchableOpacity>
            </View>

            {/* Error */}
            {error !== '' && (
              <View style={styles.errorBox}>
                <MaterialCommunityIcons name="alert-circle" size={16} color={Colors.severity.critical} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {/* Sign in button */}
            <TouchableOpacity
              style={[styles.signInBtn, { opacity: loading ? 0.8 : 1 }]}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.85}
            >
              <LinearGradient colors={['#00D4AA', '#00B8F5']} style={styles.signInGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                {loading
                  ? <ActivityIndicator color="#fff" />
                  : <><MaterialCommunityIcons name="login" size={18} color="#fff" /><Text style={styles.signInText}>Sign In</Text></>
                }
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <Text style={styles.footer}>
            🔒 This app is restricted to verified external researchers.{'\n'}
            Contact your program manager if you need access.
          </Text>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  logoArea:     { alignItems: 'center', marginBottom: Spacing.xxl },
  logoCircle:   { width: 72, height: 72, borderRadius: 36, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.md },
  logoText:     { color: Colors.text.primary, fontSize: FontSize.xxxl, fontWeight: '900', letterSpacing: 6 },
  logoPill:     { marginTop: 8, backgroundColor: Colors.brand.muted, borderRadius: Radius.full, paddingHorizontal: 14, paddingVertical: 4, borderWidth: 1, borderColor: Colors.brand.border },
  logoPillText: { color: Colors.brand.primary, fontSize: FontSize.xs, fontWeight: '700', letterSpacing: 0.5 },

  card:      { backgroundColor: Colors.bg.card, borderRadius: Radius.xxl, borderWidth: 1, borderColor: Colors.bg.border, padding: Spacing.lg, marginBottom: Spacing.xl },
  cardTitle: { color: Colors.text.primary, fontSize: FontSize.xl, fontWeight: '800', marginBottom: 4 },
  cardSub:   { color: Colors.text.muted, fontSize: FontSize.sm, marginBottom: Spacing.lg },

  inputWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: Colors.bg.secondary,
    borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.bg.border,
    paddingHorizontal: Spacing.md, marginBottom: Spacing.md, height: 50,
  },
  inputFocused: { borderColor: Colors.brand.primary },
  input: { flex: 1, color: Colors.text.primary, fontSize: FontSize.base },

  errorBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: Colors.severity.critical + '15',
    borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.severity.critical + '40',
    padding: Spacing.sm, marginBottom: Spacing.md,
  },
  errorText: { color: Colors.severity.critical, fontSize: FontSize.sm, flex: 1 },

  signInBtn:  { borderRadius: Radius.md, overflow: 'hidden', marginTop: Spacing.xs },
  signInGrad: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14 },
  signInText: { color: '#fff', fontWeight: '800', fontSize: FontSize.base },

  footer: { color: Colors.text.muted, textAlign: 'center', fontSize: FontSize.xs, lineHeight: 18, paddingHorizontal: Spacing.lg },
});
