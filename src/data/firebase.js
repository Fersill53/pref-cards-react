import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore';
import { firebaseConfig } from '../firebaseConfig.js';

// All null until firebaseConfig.js is filled in.
const app = firebaseConfig ? initializeApp(firebaseConfig) : null;

export const db = app
  ? initializeFirestore(app, {
      // Keeps a copy on the device so cards still open with no connection;
      // edits made offline are sent when the connection returns.
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
      ignoreUndefinedProperties: true,
    })
  : null;

// Sign-in stays on the device (including the installed iPhone app) until the
// person signs out.
export const auth = app ? getAuth(app) : null;
