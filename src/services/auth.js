import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  deleteUser,
  getAdditionalUserInfo,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../config/firebase';

function ensureAuth() {
  if (!isFirebaseConfigured || !auth) {
    throw new Error(
      'Firebase is not configured. Add your EXPO_PUBLIC_FIREBASE_* keys to .env and restart Expo.'
    );
  }
  return auth;
}

export function formatAuthUser(user) {
  if (!user) return null;
  return {
    uid: user.uid,
    name: user.displayName || user.email?.split('@')[0] || 'Caregiver',
    email: user.email || '',
    emailVerified: Boolean(user.emailVerified),
    photoURL: user.photoURL || null,
  };
}

export async function signInWithEmail(email, password) {
  const firebaseAuth = ensureAuth();
  const credential = await signInWithEmailAndPassword(
    firebaseAuth,
    email.trim(),
    password
  );
  return formatAuthUser(credential.user);
}

export async function signUpWithEmail({ name, email, password }) {
  const firebaseAuth = ensureAuth();
  const credential = await createUserWithEmailAndPassword(
    firebaseAuth,
    email.trim(),
    password
  );
  if (name?.trim()) {
    await updateProfile(credential.user, { displayName: name.trim() });
  }
  await sendEmailVerification(credential.user);
  return formatAuthUser(credential.user);
}

export async function resendVerificationEmail() {
  const firebaseAuth = ensureAuth();
  if (!firebaseAuth.currentUser) {
    throw new Error('No signed-in user found');
  }
  await sendEmailVerification(firebaseAuth.currentUser);
}

export async function reloadCurrentUser() {
  const firebaseAuth = ensureAuth();
  if (!firebaseAuth.currentUser) {
    return null;
  }
  await reload(firebaseAuth.currentUser);
  return formatAuthUser(firebaseAuth.currentUser);
}

async function rejectNewGoogleUserIfSignInOnly(result, allowCreate) {
  const info = getAdditionalUserInfo(result);
  if (!allowCreate && info?.isNewUser) {
    try {
      await deleteUser(result.user);
    } catch {
      await signOut(auth);
    }
    const err = new Error('Account not found. Please sign up first.');
    err.code = 'auth/account-not-found';
    throw err;
  }
}

export async function signInWithGoogleIdToken(idToken, { allowCreate = false } = {}) {
  const firebaseAuth = ensureAuth();
  const credential = GoogleAuthProvider.credential(idToken);
  const result = await signInWithCredential(firebaseAuth, credential);
  await rejectNewGoogleUserIfSignInOnly(result, allowCreate);
  return formatAuthUser(result.user);
}

export async function signInWithGooglePopup({ allowCreate = false } = {}) {
  const firebaseAuth = ensureAuth();
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const result = await signInWithPopup(firebaseAuth, provider);
  await rejectNewGoogleUserIfSignInOnly(result, allowCreate);
  return formatAuthUser(result.user);
}

export async function sendPasswordReset(email) {
  const firebaseAuth = ensureAuth();
  await sendPasswordResetEmail(firebaseAuth, email.trim());
}

export async function signOutUser() {
  if (!auth) return;
  await signOut(auth);
}

export function subscribeToAuthChanges(callback) {
  if (!isFirebaseConfigured || !auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, (user) => {
    callback(formatAuthUser(user));
  });
}
