import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Image,
  StyleSheet,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import AppNavigator from './navigation/AppNavigator';
import { api } from './services/api';
import { bluetoothService } from './services/bluetooth';
import {
  reloadCurrentUser,
  resendVerificationEmail,
  sendPasswordReset,
  signInWithEmail,
  signInWithGoogleIdToken,
  signInWithGooglePopup,
  signOutUser,
  signUpWithEmail,
  subscribeToAuthChanges,
} from './services/auth';
import { googleAuthConfig, isFirebaseConfigured } from './config/firebase';
import { colors, radii, shadow } from './utils/theme';

WebBrowser.maybeCompleteAuthSession();

const LOGO = require('./assets/logo.jpg');

export default function App() {
  // splash -> signin -> (signup -> elder -> pair -> connected) -> app
  const [authStep, setAuthStep] = useState('splash');
  const [authUser, setAuthUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [tab, setTab] = useState('home');
  const [subView, setSubView] = useState(null);
  const [toast, setToast] = useState('');

  // Auth form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [googleAllowCreate, setGoogleAllowCreate] = useState(false);

  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    webClientId: googleAuthConfig.webClientId || 'UNCONFIGURED_WEB_CLIENT_ID',
    androidClientId: googleAuthConfig.androidClientId || googleAuthConfig.webClientId || 'UNCONFIGURED_ANDROID_CLIENT_ID',
    iosClientId: googleAuthConfig.iosClientId || googleAuthConfig.webClientId || 'UNCONFIGURED_IOS_CLIENT_ID',
  });

  // Add Elder Profile states (entered by user, stored in Firestore)
  const [elderName, setElderName] = useState('');
  const [elderAge, setElderAge] = useState('');
  const [elderGender, setElderGender] = useState('Female');
  const [elderRelation, setElderRelation] = useState('');

  // Watch pairing state
  const [pairing, setPairing] = useState(false);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  // Listen to Firebase Auth state and load stored Firestore profile
  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((user) => {
      setAuthUser(user);
      if (user) {
        api.loadUserData(user).then(({ elder }) => {
          if (elder?.name) {
            setElderName(elder.name);
            setElderAge(elder.age ? String(elder.age) : '');
            setElderGender(elder.gender || 'Female');
            setElderRelation(elder.relation || '');
          }
        });
      }
    });
    return unsubscribe;
  }, []);

  const routeAfterSignIn = async (user) => {
    const { hasElderProfile, elder } = await api.loadUserData(user);
    if (elder?.name) {
      setElderName(elder.name);
      setElderAge(elder.age ? String(elder.age) : '');
      setElderGender(elder.gender || 'Female');
      setElderRelation(elder.relation || '');
    }
    if (!user.emailVerified) {
      setAuthStep('verify-email');
      showToast('Please verify your email first');
      return;
    }
    if (hasElderProfile) {
      setAuthStep('app');
      navigate('home', null);
      showToast(`Welcome back, ${user.name}`);
    } else {
      setAuthStep('elder');
      showToast(`Welcome, ${user.name}! Add elder details`);
    }
  };

  // Handle native/mobile Google OAuth response
  useEffect(() => {
    if (response?.type === 'success') {
      const idToken = response.params?.id_token;
      if (!idToken) {
        showToast('Google sign-in did not return an ID token');
        return;
      }
      setAuthLoading(true);
      signInWithGoogleIdToken(idToken, { allowCreate: googleAllowCreate })
        .then((user) => routeAfterSignIn(user))
        .catch((err) => {
          showToast(err.message || 'Google sign-in failed');
        })
        .finally(() => setAuthLoading(false));
    } else if (response?.type === 'error') {
      showToast(response.error?.message || 'Google sign-in cancelled or failed');
    }
  }, [response]);

  // Auto-advance splash screen after 3 seconds
  useEffect(() => {
    if (authStep !== 'splash') return;
    const timer = setTimeout(async () => {
      if (!authUser) {
        setAuthStep('signin');
      } else if (!authUser.emailVerified) {
        setAuthStep('verify-email');
      } else {
        const { hasElderProfile } = await api.loadUserData(authUser);
        setAuthStep(hasElderProfile ? 'app' : 'elder');
      }
    }, 3000);
    return () => clearTimeout(timer);
  }, [authStep, authUser]);

  const navigate = (nextTab, nextSub = null) => {
    setTab(nextTab);
    setSubView(nextSub);
  };

  const handleSignIn = async () => {
    if (!email.trim() || !password) {
      showToast('Enter email and password');
      return;
    }
    setAuthLoading(true);
    try {
      const user = await signInWithEmail(email, password);
      await routeAfterSignIn(user);
    } catch (err) {
      showToast(err.message || 'Sign in failed');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleAuth = async ({ allowCreate = false } = {}) => {
    if (!isFirebaseConfigured) {
      showToast('Add Firebase config to .env first');
      return;
    }
    setGoogleAllowCreate(allowCreate);
    if (Platform.OS === 'web') {
      setAuthLoading(true);
      try {
        const user = await signInWithGooglePopup({ allowCreate });
        await routeAfterSignIn(user);
      } catch (err) {
        showToast(err.message || 'Google sign-in failed');
      } finally {
        setAuthLoading(false);
      }
      return;
    }

    if (!googleAuthConfig.webClientId && !googleAuthConfig.androidClientId && !googleAuthConfig.iosClientId) {
      showToast('Add Google OAuth Client IDs to .env');
      return;
    }
    if (!request) {
      showToast('Google Sign-In is still initializing');
      return;
    }
    await promptAsync();
  };

  const handleSignUp = async () => {
    if (!fullName.trim() || !email.trim() || !password) {
      showToast('Fill in name, email, and password');
      return;
    }
    if (password.length < 6) {
      showToast('Password must be at least 6 characters');
      return;
    }
    if (password !== confirmPassword) {
      showToast('Passwords do not match');
      return;
    }
    setAuthLoading(true);
    try {
      const user = await signUpWithEmail({ name: fullName, email, password });
      api.setAuthenticatedUser(user);
      setAuthStep('verify-email');
      showToast('Verification link sent to your email');
    } catch (err) {
      showToast(err.message || 'Sign up failed');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleCheckEmailVerified = async () => {
    setAuthLoading(true);
    try {
      const updatedUser = await reloadCurrentUser();
      setAuthUser(updatedUser);
      if (updatedUser?.emailVerified) {
        setAuthStep('elder');
        showToast('Email verified!');
      } else {
        showToast('Not verified yet — please click the link in your email');
      }
    } catch (err) {
      showToast(err.message || 'Could not check verification status');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleResendVerification = async () => {
    setAuthLoading(true);
    try {
      await resendVerificationEmail();
      showToast('Verification email resent');
    } catch (err) {
      showToast(err.message || 'Could not resend verification email');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!email.trim()) {
      showToast('Enter your email address');
      return;
    }
    setAuthLoading(true);
    try {
      await sendPasswordReset(email);
      setAuthStep('signin');
      showToast('Password reset link sent to your email');
    } catch (err) {
      showToast(err.message || 'Could not send reset email');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOutUser();
    } finally {
      api.resetSession();
      setAuthUser(null);
      setPassword('');
      setElderName('');
      setElderAge('');
      setElderRelation('');
      setAuthStep('signin');
      showToast('Signed out');
    }
  };

  const handleSaveElder = async () => {
    if (!elderName.trim()) {
      showToast('Please enter elder name');
      return;
    }
    setAuthLoading(true);
    try {
      await api.saveElderProfile({
        name: elderName.trim(),
        age: elderAge ? Number(elderAge) : '',
        gender: elderGender,
        relation: elderRelation.trim(),
      });
      setAuthStep('pair');
      showToast('Elder profile saved');
    } catch (err) {
      showToast(err.message || 'Could not save elder profile');
    } finally {
      setAuthLoading(false);
    }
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

              <TouchableOpacity
                style={[styles.btnPrimary, authLoading && styles.btnDisabled]}
                onPress={handleSignIn}
                disabled={authLoading}
              >
                {authLoading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.btnTextWhite}>Sign In</Text>
                )}
              </TouchableOpacity>

              <Text style={styles.orText}>or</Text>

              <TouchableOpacity
                style={[styles.btnSocial, { marginBottom: 0 }, authLoading && styles.btnDisabled]}
                onPress={() => handleGoogleAuth({ allowCreate: false })}
                disabled={authLoading}
              >
                <Ionicons name="logo-google" size={17} color="#DB4437" />
                <Text style={styles.socialText}>Continue with Google</Text>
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

              <TouchableOpacity
                style={[styles.btnPrimary, authLoading && styles.btnDisabled]}
                onPress={handleSignUp}
                disabled={authLoading}
              >
                {authLoading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.btnTextWhite}>Sign Up</Text>
                )}
              </TouchableOpacity>

              <Text style={styles.orText}>or</Text>

              <TouchableOpacity
                style={[styles.btnSocial, { marginBottom: 0 }, authLoading && styles.btnDisabled]}
                onPress={() => handleGoogleAuth({ allowCreate: true })}
                disabled={authLoading}
              >
                <Ionicons name="logo-google" size={17} color="#DB4437" />
                <Text style={styles.socialText}>Sign up with Google</Text>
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

        {/* 4. VERIFY EMAIL LINK */}
        {authStep === 'verify-email' && (
          <ScrollView contentContainerStyle={styles.authScroll} keyboardShouldPersistTaps="handled">
            <TouchableOpacity style={styles.backBtn} onPress={handleLogout}>
              <Ionicons name="arrow-back" size={18} color={colors.navy} />
            </TouchableOpacity>
            <Text style={[styles.authTitle, { textAlign: 'left', marginBottom: 12 }]}>Verify your email</Text>

            <View style={[styles.heroCard, { backgroundColor: colors.primary }, shadow]}>
              <Text style={styles.heroTitle}>Check your inbox</Text>
              <Text style={styles.heroSub}>
                We sent a verification link to {authUser?.email || email}
              </Text>
            </View>

            <View style={[styles.card, shadow]}>
              <Text style={[styles.mutedText, { marginBottom: 14, lineHeight: 19 }]}>
                Open the email from Firebase and tap the verification link, then tap Continue below.
              </Text>
              <TouchableOpacity
                style={[styles.btnPrimary, authLoading && styles.btnDisabled]}
                onPress={handleCheckEmailVerified}
                disabled={authLoading}
              >
                {authLoading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.btnTextWhite}>I&apos;ve Verified — Continue</Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.btnOutline, { marginTop: 8 }]}
                onPress={handleResendVerification}
                disabled={authLoading}
              >
                <Text style={styles.btnTextNavy}>Resend Verification Email</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        )}

        {/* 5. RESET PASSWORD (via Firebase Email Link) */}
        {authStep === 'reset' && (
          <ScrollView contentContainerStyle={styles.authScroll} keyboardShouldPersistTaps="handled">
            <TouchableOpacity style={styles.backBtn} onPress={() => setAuthStep('signin')}>
              <Ionicons name="arrow-back" size={18} color={colors.navy} />
            </TouchableOpacity>
            <Text style={[styles.authTitle, { textAlign: 'left', marginBottom: 12 }]}>Reset Password</Text>

            <View style={[styles.card, shadow]}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                autoCapitalize="none"
                keyboardType="email-address"
              />
              <TouchableOpacity
                style={[styles.btnPrimary, authLoading && styles.btnDisabled]}
                onPress={handleResetPassword}
                disabled={authLoading}
              >
                {authLoading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.btnTextWhite}>Send Reset Link</Text>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        )}

        {/* 6. ADD ELDER PROFILE */}
        {authStep === 'elder' && (
          <ScrollView contentContainerStyle={styles.authScroll} keyboardShouldPersistTaps="handled">
            <TouchableOpacity style={styles.backBtn} onPress={() => setAuthStep('verify-email')}>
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
              <TextInput style={styles.input} value={elderName} onChangeText={setElderName} placeholder="Enter elder's name" />

              <Text style={styles.label}>Age</Text>
              <TextInput style={styles.input} value={elderAge} onChangeText={setElderAge} keyboardType="number-pad" placeholder="e.g. 68" />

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
              <TextInput style={styles.input} value={elderRelation} onChangeText={setElderRelation} placeholder="e.g. Daughter / Son" />

              <TouchableOpacity
                style={[styles.btnPrimary, authLoading && styles.btnDisabled]}
                onPress={handleSaveElder}
                disabled={authLoading}
              >
                {authLoading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.btnTextWhite}>Next →</Text>
                )}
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
                <Text style={{ fontWeight: '700', color: colors.navy }}>{elderName || 'Elder'} • Connected</Text>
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

        {/* 8. MAIN APP */}
        {authStep === 'app' && (
          <AppNavigator
            tab={tab}
            subView={subView}
            navigate={navigate}
            setSubView={setSubView}
            showToast={showToast}
            onLogout={handleLogout}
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
  btnDisabled: { opacity: 0.65 },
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
