import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import { getDownloadURL, getStorage, ref, uploadBytes } from 'firebase/storage';
import appletFirebaseConfig from '../../firebase-applet-config.json';

const firebaseConfig = {
  ...appletFirebaseConfig,
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || appletFirebaseConfig.apiKey,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || appletFirebaseConfig.authDomain,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || appletFirebaseConfig.projectId,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || appletFirebaseConfig.storageBucket,
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || appletFirebaseConfig.messagingSenderId,
  appId: import.meta.env.VITE_FIREBASE_APP_ID || appletFirebaseConfig.appId,
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleAuthProvider = new GoogleAuthProvider();
export const db = firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '(default)'
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);
export const storage = getStorage(app);
storage.maxUploadRetryTime = 8000;
storage.maxOperationRetryTime = 8000;

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;

export async function uploadHaircutImageToStorage(
  haircutId: string,
  file: File
): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error('Only JPG, PNG, and WebP images are supported.');
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Image file must be 2 MB or smaller.');
  }
  const safeId = haircutId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 80) || 'custom';
  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const objectRef = ref(storage, `haircuts/${safeId}/${Date.now()}.${ext}`);
  await uploadBytes(objectRef, file, {
    contentType: file.type,
    cacheControl: 'public,max-age=31536000',
  });
  return getDownloadURL(objectRef);
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function getFriendlyErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.'
): string {
  if (!error) return fallback;

  const rawMsg = error instanceof Error ? error.message : String(error);
  let innerMessage = rawMsg;

  if (rawMsg.startsWith('{') && rawMsg.endsWith('}')) {
    try {
      const parsed = JSON.parse(rawMsg) as { error?: unknown };
      if (typeof parsed.error === 'string' && parsed.error.trim()) {
        innerMessage = parsed.error;
      } else {
        return fallback;
      }
    } catch {
      return fallback;
    }
  }

  const lower = innerMessage.toLowerCase();
  if (lower.includes('auth/popup-closed-by-user')) {
    return 'Google sign-in popup was closed before completing.';
  }
  if (lower.includes('auth/cancelled-popup-request')) {
    return 'A sign-in popup is already open. Please complete or close it.';
  }
  if (lower.includes('auth/popup-blocked')) {
    return 'Sign-in popup was blocked by your browser. Please allow popups and try again.';
  }
  if (lower.includes('auth/unauthorized-domain')) {
    return 'This preview or hosting domain is not yet authorized in Firebase Authentication.';
  }
  if (lower.includes('auth/network-request-failed')) {
    return 'Network error while signing in. Please check your internet connection.';
  }
  if (lower.includes('permission-denied') || lower.includes('insufficient permissions')) {
    return 'Action could not be saved due to permissions or validation rules. Verify your inputs and admin sign-in.';
  }
  if (lower.includes('client is offline') || lower.includes('unavailable')) {
    return 'Database connection is temporarily unavailable. Please check your internet connection and retry.';
  }
  if (lower.includes('deadline-exceeded') || lower.includes('timed out')) {
    return 'Request timed out. Please try again.';
  }
  if (lower.includes('already occupied') || lower.includes('just reserved')) {
    return innerMessage;
  }

  return innerMessage.length > 220 ? fallback : innerMessage || fallback;
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();
