import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Image,
  StyleSheet,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import AppNavigator from './navigation/AppNavigator';
import { api } from './services/api';
import { bluetoothService } from './services/bluetooth';
import { colors, radii, shadow } from './utils/theme';

const LOGO = require('./assets/logo.jpg');

export default function App() {
  // splash -> signin -> (signup -> otp -> elder -> pair -> connected) -> app
  const [authStep, setAuthStep] = useState('splash');
  const [tab, setTab] = useState('home');
  const [subView, setSubView] = useState(null);
  const [toast, setToast] = useState('');

  // Auth form states
  const [email, setEmail] = useState('priya@example.com');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [otp, setOtp] = useState('');
  const [resetCode, setResetCode] = useState('');

  // Add Elder Profile states
  const [elderName, setElderName] = useState('Amma');
  const [elderAge, setElderAge] = useState('68');
  const [elderGender, setElderGender] = useState('Female');
  const [elderRelation, setElderRelation] = useState('Daughter');

  // Watch pairing state
  const [pairing, setPairing] = useState(false);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2400);
  };

  // Auto-advance splash screen after 5 seconds
  useEffect(() => {
    if (authStep !== 'splash') return;
    const timer = setTimeout(() => {
      setAuthStep('signin');
    }, 5000);
    return () => clearTimeout(timer);
  }, [authStep]);

  const navigate = (nextTab, nextSub = null) => {
    setTab(nextTab);
    setSubView(nextSub);
  };

  const handleSignIn = async () => {
    await api.signIn(email);
    setAuthStep('app');
    navigate('home', null);
    showToast(`Welcome back, ${fullName}`);
  };

  const handleSignUp = async () => {
    await api.signUp({ name: fullName, email });
    setAuthStep('otp');
    showToast('6-digit OTP sent to your email');
  };

  const handleVerifyOtp = async () => {
    await api.verifyOtp(otp || '123456');
    setAuthStep('elder');
    showToast('Email verified!');
  };

  const handleResetPassword = async () => {
    await api.resetPassword();
    setAuthStep('signin');
    showToast('Password updated successfully');
  };

  const handleSaveElder = async () => {
    await api.saveElderProfile({
      name: elderName || 'Amma',
      age: Number(elderAge) || 68,
      gender: elderGender,
      relation: elderRelation,
    });
    setAuthStep('pair');
  };

  const handlePairWatch = async () => {
    setPairing(true);
    await bluetoothService.connect();
    setPairing(false);
    setAuthStep('connected');
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <StatusBar style="dark" />

        {/* 1. SPLASH SCREEN (5 seconds with smooth gradient & circular logo) */}
        {authStep === 'splash' && (
          <LinearGradient
            colors={['#FFF494', '#A8D8B9', '#49A6BC', '#3A73D1']}
            locations={[0, 0.34, 0.66, 1]}
            style={styles.splash}
          >
            <View style={styles.splashCircle}>
              <Image source={LOGO} style={styles.splashLogo} resizeMode="contain" />
            </View>
            <Text style={styles.splashTitle}>AuraSafe</Text>
            <Text style={styles.splashSub}>Care Today,{'\n'}Safety Always</Text>
          </LinearGradient>
        )}

        {/* 2. SIGN IN */}
        {authStep === 'signin' && (
          <ScrollView contentContainerStyle={styles.authScroll} keyboardShouldPersistTaps="handled">
            <View style={styles.authHeader}>
              <View style={styles.smallLogoCircle}>
                <Image source={LOGO} style={styles.smallLogo} resizeMode="contain" />
              </View>
              <Text style={styles.authTitle}>Welcome Back!</Text>
              <Text style={styles.authSub}>Sign in to keep your loved ones safe</Text>
            </View>

            <View style={[styles.card, shadow]}>
              <Text style={styles.label}>Email Address</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="priya@example.com"
                autoCapitalize="none"
                keyboardType="email-address"
              />
              <Text style={styles.label}>Password</Text>
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="Enter password"
                secureTextEntry
              />

              <View style={styles.betweenRow}>
                <TouchableOpacity style={styles.rememberRow} onPress={() => setRememberMe(!rememberMe)}>
                  <Ionicons
                    name={rememberMe ? 'checkbox' : 'square-outline'}
                    size={18}
                    color={colors.primary}
                  />
                  <Text style={styles.rememberText}>Remember Me</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setAuthStep('reset')}>
                  <Text style={styles.link}>Forgot Password?</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={styles.btnPrimary} onPress={handleSignIn}>
                <Text style={styles.btnTextWhite}>Sign In</Text>
              </TouchableOpacity>

              <Text style={styles.orText}>or</Text>

              <TouchableOpacity style={styles.btnSocial} onPress={handleSignIn}>
                <Ionicons name="logo-google" size={17} color="#DB4437" />
                <Text style={styles.socialText}>Continue with Google</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btnSocial, { marginBottom: 0 }]} onPress={handleSignIn}>
                <Ionicons name="logo-apple" size={18} color="#111827" />
                <Text style={styles.socialText}>Continue with Apple</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.footerRow}>
              <Text style={styles.mutedText}>Don&apos;t have an account? </Text>
              <TouchableOpacity onPress={() => setAuthStep('signup')}>
                <Text style={styles.link}>Sign Up</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        )}

        {/* 3. CREATE ACCOUNT */}
        {authStep === 'signup' && (
          <ScrollView contentContainerStyle={styles.authScroll} keyboardShouldPersistTaps="handled">
            <TouchableOpacity style={styles.backBtn} onPress={() => setAuthStep('signin')}>
              <Ionicons name="arrow-back" size={18} color={colors.navy} />
            </TouchableOpacity>

            <View style={styles.authHeader}>
              <View style={styles.smallLogoCircle}>
                <Image source={LOGO} style={styles.smallLogo} resizeMode="contain" />
              </View>
              <Text style={styles.authTitle}>Create Account</Text>
              <Text style={styles.authSub}>Join AuraSafe for a safer tomorrow</Text>
            </View>

            <View style={[styles.card, shadow]}>
              <Text style={styles.label}>Full Name</Text>
              <TextInput style={styles.input} value={fullName} onChangeText={setFullName} placeholder="Full Name" />
              <Text style={styles.label}>Email Address</Text>
              <TextInput style={styles.input} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
              <Text style={styles.label}>Password</Text>
              <TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry placeholder="••••••••" />
              <Text style={styles.label}>Confirm Password</Text>
              <TextInput style={styles.input} value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry placeholder="••••••••" />

              <TouchableOpacity style={styles.btnPrimary} onPress={handleSignUp}>
                <Text style={styles.btnTextWhite}>Sign Up</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.footerRow}>
              <Text style={styles.mutedText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => setAuthStep('signin')}>
                <Text style={styles.link}>Sign In</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        )}

        {/* 4. VERIFY EMAIL (OTP) */}
        {authStep === 'otp' && (
          <ScrollView contentContainerStyle={styles.authScroll} keyboardShouldPersistTaps="handled">
            <TouchableOpacity style={styles.backBtn} onPress={() => setAuthStep('signup')}>
              <Ionicons name="arrow-back" size={18} color={colors.navy} />
            </TouchableOpacity>
            <Text style={[styles.authTitle, { textAlign: 'left', marginBottom: 12 }]}>Verify your email</Text>

            <View style={[styles.heroCard, { backgroundColor: colors.primary }, shadow]}>
              <Text style={styles.heroTitle}>Enter the OTP</Text>
              <Text style={styles.heroSub}>6-digit code sent to {email}</Text>
            </View>

            <View style={[styles.card, shadow]}>
              <Text style={styles.label}>OTP code</Text>
              <TextInput
                style={[styles.input, { letterSpacing: 6, textAlign: 'center', fontSize: 18, fontWeight: '700' }]}
                value={otp}
                onChangeText={setOtp}
                placeholder="• • • • • •"
                keyboardType="number-pad"
                maxLength={6}
              />
              <TouchableOpacity style={styles.btnPrimary} onPress={handleVerifyOtp}>
                <Text style={styles.btnTextWhite}>Verify and continue</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btnOutline, { marginTop: 8 }]} onPress={() => showToast('New OTP sent (demo: 123456)')}>
                <Text style={styles.btnTextNavy}>Resend code</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        )}

        {/* 5. RESET PASSWORD */}
        {authStep === 'reset' && (
          <ScrollView contentContainerStyle={styles.authScroll} keyboardShouldPersistTaps="handled">
            <TouchableOpacity style={styles.backBtn} onPress={() => setAuthStep('signin')}>
              <Ionicons name="arrow-back" size={18} color={colors.navy} />
            </TouchableOpacity>
            <Text style={[styles.authTitle, { textAlign: 'left', marginBottom: 12 }]}>Reset Password</Text>

            <View style={[styles.card, shadow]}>
              <Text style={styles.label}>Email</Text>
              <TextInput style={styles.input} value={email} onChangeText={setEmail} autoCapitalize="none" />
              <TouchableOpacity style={[styles.btnWarning, { marginBottom: 12 }]} onPress={() => showToast('Reset code sent to email')}>
                <Text style={styles.btnTextDark}>Send reset code</Text>
              </TouchableOpacity>

              <Text style={styles.label}>Reset code</Text>
              <TextInput style={styles.input} value={resetCode} onChangeText={setResetCode} placeholder="• • • • • •" keyboardType="number-pad" />
              <Text style={styles.label}>New password</Text>
              <TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry placeholder="••••••••" />
              <Text style={styles.label}>Confirm password</Text>
              <TextInput style={styles.input} value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry placeholder="••••••••" />

              <TouchableOpacity style={styles.btnPrimary} onPress={handleResetPassword}>
                <Text style={styles.btnTextWhite}>Update password</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        )}

        {/* 6. ADD ELDER PROFILE */}
        {authStep === 'elder' && (
          <ScrollView contentContainerStyle={styles.authScroll} keyboardShouldPersistTaps="handled">
            <TouchableOpacity style={styles.backBtn} onPress={() => setAuthStep('otp')}>
              <Ionicons name="arrow-back" size={18} color={colors.navy} />
            </TouchableOpacity>
            <Text style={[styles.authTitle, { textAlign: 'left' }]}>Add Elder Profile</Text>
            <Text style={[styles.authSub, { textAlign: 'left', marginBottom: 14 }]}>Let&apos;s add your loved one&apos;s details</Text>

            <View style={[styles.card, shadow]}>
              <View style={styles.photoPlaceholder}>
                <Ionicons name="camera-outline" size={24} color={colors.muted} />
                <Text style={{ fontSize: 11, color: colors.muted, marginTop: 2 }}>Photo</Text>
              </View>

              <Text style={styles.label}>Name</Text>
              <TextInput style={styles.input} value={elderName} onChangeText={setElderName} placeholder="e.g. Amma" />

              <Text style={styles.label}>Age</Text>
              <TextInput style={styles.input} value={elderAge} onChangeText={setElderAge} keyboardType="number-pad" placeholder="60 - 90" />

              <Text style={styles.label}>Gender</Text>
              <View style={styles.genderRow}>
                {['Male', 'Female'].map((g) => (
                  <TouchableOpacity
                    key={g}
                    style={[styles.genderBtn, elderGender === g && styles.genderBtnActive]}
                    onPress={() => setElderGender(g)}
                  >
                    <Text style={[styles.genderText, elderGender === g && { color: '#FFFFFF' }]}>{g}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Relation</Text>
              <TextInput style={styles.input} value={elderRelation} onChangeText={setElderRelation} placeholder="Daughter" />

              <TouchableOpacity style={styles.btnPrimary} onPress={handleSaveElder}>
                <Text style={styles.btnTextWhite}>Next →</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        )}

        {/* 7. CONNECT WATCH */}
        {authStep === 'pair' && (
          <ScrollView contentContainerStyle={styles.authScroll}>
            <TouchableOpacity style={styles.backBtn} onPress={() => setAuthStep('elder')}>
              <Ionicons name="arrow-back" size={18} color={colors.navy} />
            </TouchableOpacity>
            <Text style={[styles.authTitle, { textAlign: 'left' }]}>Connect Watch</Text>
            <Text style={[styles.authSub, { textAlign: 'left', marginBottom: 16 }]}>Pair your AuraSafe Watch (ESP32-C3)</Text>

            <View style={[styles.card, shadow, { alignItems: 'center', paddingVertical: 26 }]}>
              <View style={styles.watchBox}>
                <Ionicons name="watch" size={56} color={colors.primary} />
              </View>
              <View style={{ width: '100%', marginTop: 18, gap: 10 }}>
                <View style={styles.checkRow}>
                  <Ionicons name="checkmark-circle" size={18} color={colors.success} />
                  <Text style={styles.checkText}>Enable Bluetooth</Text>
                </View>
                <View style={styles.checkRow}>
                  <Ionicons name="checkmark-circle" size={18} color={colors.success} />
                  <Text style={styles.checkText}>Put watch in pairing mode</Text>
                </View>
                <View style={styles.checkRow}>
                  <Ionicons name={pairing ? 'sync' : 'ellipse-outline'} size={18} color={colors.primary} />
                  <Text style={styles.checkText}>{pairing ? 'Connecting...' : 'Ready to pair'}</Text>
                </View>
              </View>
            </View>

            <TouchableOpacity style={styles.btnPrimary} onPress={handlePairWatch}>
              <Text style={styles.btnTextWhite}>{pairing ? 'Pairing...' : 'Connect Watch'}</Text>
            </TouchableOpacity>
          </ScrollView>
        )}

        {/* 8. CONNECTED! */}
        {authStep === 'connected' && (
          <View style={[styles.authScroll, { flex: 1, justifyContent: 'center' }]}>
            <View style={[styles.card, shadow, { alignItems: 'center', paddingVertical: 30 }]}>
              <View style={[styles.checkCircle, { backgroundColor: colors.tealSoft }]}>
                <Ionicons name="checkmark" size={44} color={colors.teal} />
              </View>
              <Text style={styles.authTitle}>Connected!</Text>
              <Text style={[styles.authSub, { marginBottom: 18 }]}>
                Your AuraSafe Watch is now linked successfully. Real-time monitoring is active.
              </Text>
              <View style={styles.linkedPill}>
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.success }} />
                <Text style={{ fontWeight: '700', color: colors.navy }}>{elderName || 'Amma'} • Connected</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.btnPrimary}
              onPress={() => {
                setAuthStep('app');
                navigate('home', null);
                showToast('Real-time monitoring active');
              }}
            >
              <Text style={styles.btnTextWhite}>Continue →</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* 9. MAIN APP */}
        {authStep === 'app' && (
          <AppNavigator
            tab={tab}
            subView={subView}
            navigate={navigate}
            setSubView={setSubView}
            showToast={showToast}
            onLogout={() => setAuthStep('signin')}
          />
        )}

        {toast ? (
          <View style={styles.toast}>
            <Text style={styles.toastText}>{toast}</Text>
          </View>
        ) : null}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },

  // Splash matching attached screenshot
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  splashCircle: {
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: 28,
    shadowColor: '#14325C',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 8,
  },
  splashLogo: {
    width: 176,
    height: 176,
    borderRadius: 88,
  },
  splashTitle: {
    fontSize: 38,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  splashSub: {
    fontSize: 18,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.94)',
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 24,
  },

  // Auth & onboarding
  authScroll: {
    padding: 20,
    paddingBottom: 32,
    flexGrow: 1,
    justifyContent: 'center',
  },
  authHeader: { alignItems: 'center', marginBottom: 18 },
  smallLogoCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  smallLogo: { width: 58, height: 58, borderRadius: 29 },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 14,
  },
  authTitle: { fontSize: 24, fontWeight: '800', color: colors.navy, textAlign: 'center' },
  authSub: { fontSize: 13, color: colors.muted, textAlign: 'center', marginTop: 4 },
  heroCard: { borderRadius: radii.hero, padding: 18, marginBottom: 14 },
  heroTitle: { fontSize: 20, fontWeight: '800', color: '#FFFFFF' },
  heroSub: { fontSize: 12.5, color: 'rgba(255,255,255,0.92)', marginTop: 4 },
  card: { backgroundColor: '#FFFFFF', borderRadius: radii.card, padding: 16, marginBottom: 14 },
  label: { fontSize: 12, fontWeight: '700', color: colors.navy, marginBottom: 5 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
  },
  betweenRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  rememberRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rememberText: { fontSize: 12.5, color: colors.text, fontWeight: '600' },
  link: { fontSize: 12.5, color: colors.primary, fontWeight: '700' },
  mutedText: { fontSize: 12.5, color: colors.muted },
  orText: { textAlign: 'center', color: colors.muted, fontSize: 12, marginVertical: 10 },
  btnPrimary: { backgroundColor: colors.primary, borderRadius: radii.btn, paddingVertical: 13, alignItems: 'center' },
  btnWarning: { backgroundColor: '#F5D84C', borderRadius: radii.btn, paddingVertical: 12, alignItems: 'center' },
  btnOutline: {
    backgroundColor: '#FFFFFF',
    borderRadius: radii.btn,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 12,
    alignItems: 'center',
  },
  btnSocial: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.btn,
    paddingVertical: 11,
    marginBottom: 8,
    backgroundColor: '#FFFFFF',
  },
  socialText: { fontSize: 13, fontWeight: '700', color: colors.navy },
  btnTextWhite: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  btnTextDark: { color: '#422E00', fontSize: 13.5, fontWeight: '700' },
  btnTextNavy: { color: colors.navy, fontSize: 13.5, fontWeight: '700' },
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 4 },
  photoPlaceholder: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: colors.surfaceSoft,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 14,
  },
  genderRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  genderBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  genderBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  genderText: { fontWeight: '700', color: colors.navy },
  watchBox: {
    width: 110,
    height: 110,
    borderRadius: 28,
    backgroundColor: colors.surfaceSoft,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  checkText: { fontSize: 13.5, fontWeight: '600', color: colors.navy },
  checkCircle: {
    width: 82,
    height: 82,
    borderRadius: 41,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  linkedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surfaceSoft,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radii.pill,
  },
  toast: {
    position: 'absolute',
    bottom: 78,
    alignSelf: 'center',
    backgroundColor: colors.navy,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: radii.pill,
  },
  toastText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
});
