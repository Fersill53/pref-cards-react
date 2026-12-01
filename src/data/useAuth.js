import { useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, onSnapshot, setDoc, writeBatch } from 'firebase/firestore';
import { auth, db } from './firebase.js';

// Accounts: Firebase email + password sign-in, plus a profile document per person
// in users/<uid>:
//   { name, email, status: 'pending' | 'approved' | 'removed', role: 'editor' | 'admin',
//     createdAt, approvedAt?, approvedBy? }
// New accounts wait for an admin to approve them. The very first account becomes
// the admin; meta/bootstrap records that it happened (see firestore.rules).
//
// useAuth() returns { status, account, signIn, signUp, resetPassword, signOut }
//   status: 'loading' | 'signedOut' | 'pending' | 'removed' | 'error' | 'approved'
//   account: { uid, name, email, role, local? } once signed in

// Name typed on the sign-up form, used when the profile document is created.
let pendingName = null;

async function createProfile(user) {
  const base = {
    name: pendingName || user.displayName || user.email.split('@')[0],
    email: user.email,
    createdAt: Date.now(),
  };
  pendingName = null;

  const marker = doc(db, 'meta', 'bootstrap');
  if (!(await getDoc(marker)).exists()) {
    // Nobody has claimed admin yet: this account does.
    const batch = writeBatch(db);
    batch.set(doc(db, 'users', user.uid), { ...base, status: 'approved', role: 'admin' });
    batch.set(marker, { adminUid: user.uid, at: Date.now() });
    try {
      await batch.commit();
      return;
    } catch {
      // Someone else claimed it first: fall through to a normal request.
    }
  }
  await setDoc(doc(db, 'users', user.uid), { ...base, status: 'pending', role: 'editor' });
}

const actions = {
  signIn: (email, password) => signInWithEmailAndPassword(auth, email.trim(), password),
  signUp: async (name, email, password) => {
    pendingName = name.trim();
    const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(user, { displayName: name.trim() });
  },
  resetPassword: (email) => sendPasswordResetEmail(auth, email.trim()),
  signOut: () => firebaseSignOut(auth),
};

function useFirebaseAuth() {
  const [user, setUser] = useState(undefined); // undefined while starting up
  const [profile, setProfile] = useState(undefined);
  const creating = useRef(null);

  useEffect(
    () =>
      onAuthStateChanged(auth, (next) => {
        setUser(next);
        if (!next) setProfile(undefined);
      }),
    []
  );

  useEffect(() => {
    if (!user) return undefined;
    setProfile(undefined);
    return onSnapshot(
      doc(db, 'users', user.uid),
      // Also fires when a pending write is confirmed, so the check below can wait for it.
      { includeMetadataChanges: true },
      (snapshot) => {
        if (snapshot.exists()) {
          // Wait until the database has confirmed a just-created profile; before
          // that the rules don't know this person is approved yet.
          if (snapshot.metadata.hasPendingWrites) return;
          setProfile({ uid: user.uid, ...snapshot.data() });
        } else if (!snapshot.metadata.fromCache && creating.current !== user.uid) {
          // A new account (or one whose profile never got written): create it once.
          creating.current = user.uid;
          createProfile(user).catch(() => {
            creating.current = null;
          });
        }
      },
      () => setProfile({ uid: user.uid, status: 'error' })
    );
  }, [user]);

  let status = 'loading';
  if (user === null) status = 'signedOut';
  else if (user && profile) status = profile.status;

  const account =
    user && profile
      ? {
          uid: user.uid,
          name: profile.name || user.displayName || user.email,
          email: user.email,
          role: profile.role,
        }
      : null;

  return { status, account, ...actions };
}

// No Firebase configured: no sign-in, the person on this browser can do everything.
function useLocalAuth() {
  return {
    status: 'approved',
    account: { uid: 'local', name: 'You', email: '', role: 'admin', local: true },
  };
}

export const useAuth = auth ? useFirebaseAuth : useLocalAuth;

// Plain-language messages for Firebase sign-in errors.
export function authErrorMessage(error) {
  switch (error?.code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'That email and password don’t match an account.';
    case 'auth/email-already-in-use':
      return 'There’s already an account with that email. Try signing in instead.';
    case 'auth/weak-password':
      return 'Use a password of at least 6 characters.';
    case 'auth/invalid-email':
      return 'That doesn’t look like an email address.';
    case 'auth/missing-password':
      return 'Enter your password.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Wait a few minutes and try again.';
    case 'auth/network-request-failed':
      return 'No connection. Signing in needs internet the first time.';
    case 'auth/operation-not-allowed':
      return 'Email sign-in isn’t switched on for this site yet.';
    default:
      return 'Something went wrong. Please try again.';
  }
}
