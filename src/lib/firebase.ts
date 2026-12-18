import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  type Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { RSVP_CONSTRAINTS, WEDDING } from './weddingConfig';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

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

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export type AttendingChoice = 'yes' | 'no';

export interface RsvpSubmissionInput {
  fullName: string;
  email: string;
  attending: AttendingChoice;
  guestCount: number;
  notes: string;
}

export interface RsvpRecord {
  id: string;
  fullName: string;
  email: string;
  attending: AttendingChoice;
  guestCount: number;
  notes: string;
  submittedAt: Date | null;
}

function generateRsvpId(): string {
  const ts = Date.now().toString(36);
  const randBytes = new Uint32Array(2);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(randBytes);
  } else {
    randBytes[0] = Math.floor(Math.random() * 0xffffffff);
    randBytes[1] = Math.floor(Math.random() * 0xffffffff);
  }
  const suffix = `${randBytes[0].toString(36)}${randBytes[1].toString(36)}`.slice(0, 10);
  return `rsvp_${ts}_${suffix}`;
}

export function sanitizeRsvpInput(input: RsvpSubmissionInput): RsvpSubmissionInput {
  const cleanName = input.fullName.trim().slice(0, RSVP_CONSTRAINTS.fullNameMax);
  const cleanEmail = input.email.trim().toLowerCase().slice(0, RSVP_CONSTRAINTS.emailMax);
  const cleanNotes = input.notes.trim().slice(0, RSVP_CONSTRAINTS.notesMax);
  const cleanGuestCount =
    input.attending === 'yes'
      ? Math.min(
          RSVP_CONSTRAINTS.guestCountMax,
          Math.max(RSVP_CONSTRAINTS.guestCountMin, Math.trunc(input.guestCount))
        )
      : 0;

  return {
    fullName: cleanName,
    email: cleanEmail,
    attending: input.attending,
    guestCount: cleanGuestCount,
    notes: cleanNotes,
  };
}

export async function submitRsvp(input: RsvpSubmissionInput): Promise<string> {
  const clean = sanitizeRsvpInput(input);
  const rsvpId = generateRsvpId();
  const path = `rsvps/${rsvpId}`;

  try {
    await setDoc(doc(db, 'rsvps', rsvpId), {
      fullName: clean.fullName,
      email: clean.email,
      attending: clean.attending,
      guestCount: clean.guestCount,
      notes: clean.notes,
      submittedAt: serverTimestamp(),
    });
    return rsvpId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeToAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export async function signInHostWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutHost(): Promise<void> {
  await signOut(auth);
}

export async function checkIsAuthorizedHost(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) {
    return false;
  }
  if (user.email?.toLowerCase() === WEDDING.hostEmail.toLowerCase()) {
    return true;
  }
  const adminPath = `admins/${user.uid}`;
  try {
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    return adminSnap.exists();
  } catch (error) {
    console.warn(`Could not verify admin record at ${adminPath}:`, error);
    return false;
  }
}

export async function fetchRsvps(): Promise<RsvpRecord[]> {
  const path = 'rsvps';
  try {
    const q = query(collection(db, path), orderBy('submittedAt', 'desc'), limit(250));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      const rawTs = data.submittedAt as Timestamp | undefined;
      return {
        id: docSnap.id,
        fullName: typeof data.fullName === 'string' ? data.fullName : '',
        email: typeof data.email === 'string' ? data.email : '',
        attending: data.attending === 'no' ? 'no' : 'yes',
        guestCount: typeof data.guestCount === 'number' ? data.guestCount : 0,
        notes: typeof data.notes === 'string' ? data.notes : '',
        submittedAt: rawTs && typeof rawTs.toDate === 'function' ? rawTs.toDate() : null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteRsvpRecord(rsvpId: string): Promise<void> {
  const path = `rsvps/${rsvpId}`;
  try {
    await deleteDoc(doc(db, 'rsvps', rsvpId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
