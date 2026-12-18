import { getApps, initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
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
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { DEFAULT_WEDDING_SLUG, RSVP_CONSTRAINTS, WEDDING } from './weddingConfig';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const GOOGLE_SHEETS_SCOPE = 'https://www.googleapis.com/auth/spreadsheets';
export const CLIENT_EMAIL_DOMAIN = 'hosts.wedding.local';

const googleProvider = new GoogleAuthProvider();
googleProvider.addScope(GOOGLE_SHEETS_SCOPE);
googleProvider.setCustomParameters({ prompt: 'select_account' });

// In-memory only cache for Google Workspace OAuth access token (never stored in localStorage/sessionStorage)
let cachedAccessToken: string | null = null;

export function getCachedGoogleAccessToken(): string | null {
  return cachedAccessToken;
}

export function clearCachedGoogleAccessToken(): void {
  cachedAccessToken = null;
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

export type AttendingChoice = 'yes' | 'no' | 'unspecified';

export interface WeddingEvent {
  slug: string;
  coupleNameMy: string;
  coupleNameEn: string;
  dateDisplayMy: string;
  dateDisplayEn: string;
  active: boolean;
  createdAt: Date | null;
}

export interface WeddingHostRecord {
  uid: string;
  username: string;
  label: string;
  assignedAt: Date | null;
}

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

export interface SheetConfig {
  spreadsheetId: string;
  spreadsheetUrl: string;
  sheetTitle: string;
  updatedAt: Date | null;
}

/**
 * Converts a simple client username (e.g. "htinlin-hnin") into the synthetic
 * Firebase Auth email format, or preserves an explicit email if already provided.
 */
export function usernameToAuthEmail(usernameOrEmail: string): string {
  const trimmed = usernameOrEmail.trim().toLowerCase();
  if (trimmed.includes('@')) {
    return trimmed;
  }
  const cleanUser = trimmed.replace(/[^a-z0-9._\-]/g, '');
  return `${cleanUser}@${CLIENT_EMAIL_DOMAIN}`;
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

function mapRsvpDoc(id: string, data: Record<string, unknown>): RsvpRecord {
  const rawTs = data.submittedAt as Timestamp | undefined;
  const attending: AttendingChoice =
    data.attending === 'yes'
      ? 'yes'
      : data.attending === 'no'
      ? 'no'
      : 'unspecified';

  return {
    id,
    fullName: typeof data.fullName === 'string' ? data.fullName : '',
    email: typeof data.email === 'string' ? data.email : '',
    attending,
    guestCount: typeof data.guestCount === 'number' ? data.guestCount : 0,
    notes: typeof data.notes === 'string' ? data.notes : '',
    submittedAt: rawTs && typeof rawTs.toDate === 'function' ? rawTs.toDate() : null,
  };
}

export function subscribeToAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, (user) => {
    if (!user) {
      cachedAccessToken = null;
    }
    callback(user);
  });
}

export async function signInHostWithGoogle(): Promise<{
  user: User;
  accessToken: string | null;
}> {
  const result = await signInWithPopup(auth, googleProvider);
  const credential = GoogleAuthProvider.credentialFromResult(result);
  cachedAccessToken = credential?.accessToken ?? null;
  return { user: result.user, accessToken: cachedAccessToken };
}

export async function signInClientWithPassword(
  usernameOrEmail: string,
  password: string
): Promise<User> {
  const authEmail = usernameToAuthEmail(usernameOrEmail);
  const localPart = authEmail.split('@')[0] || '';
  if (!localPart || !password) {
    const err = new Error('Please enter a valid username/email and password.') as Error & {
      code?: string;
    };
    err.code = 'auth/invalid-email';
    throw err;
  }
  cachedAccessToken = null;
  const result = await signInWithEmailAndPassword(auth, authEmail, password);
  return result.user;
}

export async function signOutHost(): Promise<void> {
  await signOut(auth);
  cachedAccessToken = null;
}

/**
 * Verified Site Owner check (strictly requires verified Google email or /admins entry).
 */
export async function checkIsOwner(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) {
    return false;
  }
  if (user.email?.toLowerCase() === WEDDING.hostEmail.toLowerCase()) {
    return true;
  }
  try {
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    return adminSnap.exists();
  } catch (error) {
    console.warn(`Could not verify admin record for ${user.uid}:`, error);
    return false;
  }
}

/**
 * Checks whether the signed-in client account is assigned as a read-only host
 * for the specified wedding event.
 */
export async function checkIsWeddingHost(
  user: User | null,
  weddingId: string
): Promise<boolean> {
  if (!user || !RSVP_CONSTRAINTS.slugPattern.test(weddingId)) {
    return false;
  }
  try {
    const snap = await getDoc(doc(db, 'weddings', weddingId, 'hosts', user.uid));
    return snap.exists();
  } catch (error) {
    console.warn(`Could not verify client host access for ${weddingId}/${user.uid}:`, error);
    return false;
  }
}

export async function fetchWeddingBySlug(slug: string): Promise<WeddingEvent | null> {
  if (!RSVP_CONSTRAINTS.slugPattern.test(slug)) {
    return null;
  }
  try {
    const snap = await getDoc(doc(db, 'weddings', slug));
    if (!snap.exists()) {
      return null;
    }
    const data = snap.data();
    const rawTs = data.createdAt as Timestamp | undefined;
    return {
      slug: snap.id,
      coupleNameMy: typeof data.coupleNameMy === 'string' ? data.coupleNameMy : '',
      coupleNameEn: typeof data.coupleNameEn === 'string' ? data.coupleNameEn : '',
      dateDisplayMy: typeof data.dateDisplayMy === 'string' ? data.dateDisplayMy : '',
      dateDisplayEn: typeof data.dateDisplayEn === 'string' ? data.dateDisplayEn : '',
      active: data.active !== false,
      createdAt: rawTs && typeof rawTs.toDate === 'function' ? rawTs.toDate() : null,
    };
  } catch (error) {
    console.warn(`Could not fetch wedding config for ${slug}:`, error);
    return null;
  }
}

export async function fetchAllWeddings(): Promise<WeddingEvent[]> {
  const path = 'weddings';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const data = docSnap.data();
      const rawTs = data.createdAt as Timestamp | undefined;
      return {
        slug: docSnap.id,
        coupleNameMy: typeof data.coupleNameMy === 'string' ? data.coupleNameMy : docSnap.id,
        coupleNameEn: typeof data.coupleNameEn === 'string' ? data.coupleNameEn : docSnap.id,
        dateDisplayMy: typeof data.dateDisplayMy === 'string' ? data.dateDisplayMy : '',
        dateDisplayEn: typeof data.dateDisplayEn === 'string' ? data.dateDisplayEn : '',
        active: data.active !== false,
        createdAt: rawTs && typeof rawTs.toDate === 'function' ? rawTs.toDate() : null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createOrUpdateWedding(input: {
  slug: string;
  coupleNameMy: string;
  coupleNameEn: string;
  dateDisplayMy: string;
  dateDisplayEn: string;
  active: boolean;
}): Promise<void> {
  const cleanSlug = input.slug.trim().toLowerCase();
  const path = `weddings/${cleanSlug}`;
  const ref = doc(db, 'weddings', cleanSlug);

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        coupleNameMy: input.coupleNameMy.trim().slice(0, 100),
        coupleNameEn: input.coupleNameEn.trim().slice(0, 100),
        dateDisplayMy: input.dateDisplayMy.trim().slice(0, 120),
        dateDisplayEn: input.dateDisplayEn.trim().slice(0, 120),
        active: Boolean(input.active),
      });
    } else {
      await setDoc(ref, {
        slug: cleanSlug,
        coupleNameMy: input.coupleNameMy.trim().slice(0, 100),
        coupleNameEn: input.coupleNameEn.trim().slice(0, 100),
        dateDisplayMy: input.dateDisplayMy.trim().slice(0, 120),
        dateDisplayEn: input.dateDisplayEn.trim().slice(0, 120),
        active: Boolean(input.active),
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchWeddingHosts(weddingId: string): Promise<WeddingHostRecord[]> {
  const path = `weddings/${weddingId}/hosts`;
  try {
    const q = query(collection(db, 'weddings', weddingId, 'hosts'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const data = docSnap.data();
      const rawTs = data.assignedAt as Timestamp | undefined;
      return {
        uid: docSnap.id,
        username: typeof data.username === 'string' ? data.username : '',
        label: typeof data.label === 'string' ? data.label : '',
        assignedAt: rawTs && typeof rawTs.toDate === 'function' ? rawTs.toDate() : null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function assignWeddingHost(
  weddingId: string,
  input: { uid: string; username: string; label: string }
): Promise<void> {
  const cleanUid = input.uid.trim();
  const path = `weddings/${weddingId}/hosts/${cleanUid}`;
  try {
    await setDoc(doc(db, 'weddings', weddingId, 'hosts', cleanUid), {
      uid: cleanUid,
      username: input.username.trim().slice(0, 120),
      label: input.label.trim().slice(0, 80),
      assignedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeWeddingHost(weddingId: string, uid: string): Promise<void> {
  const path = `weddings/${weddingId}/hosts/${uid}`;
  try {
    await deleteDoc(doc(db, 'weddings', weddingId, 'hosts', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

const SECONDARY_APP_NAME = 'client-provisioner';

/**
 * Provisions a client Email/Password account using a secondary Firebase App instance
 * so the active Owner Google session is never signed out, then grants read-only
 * host access to the specified wedding.
 */
export async function createClientAccountAsOwner(
  weddingId: string,
  input: { username: string; password: string; label: string }
): Promise<{ uid: string; username: string; authEmail: string }> {
  const currentOwner = auth.currentUser;
  const isOwnerVerified = await checkIsOwner(currentOwner);
  if (!currentOwner || !isOwnerVerified) {
    const err = new Error('Owner authorization required to create client logins.') as Error & {
      code?: string;
    };
    err.code = 'auth/unauthorized';
    throw err;
  }

  const rawUsername = input.username.trim();
  const authEmail = usernameToAuthEmail(rawUsername);
  const localPart = authEmail.split('@')[0] || '';
  if (!localPart || !rawUsername) {
    const err = new Error('Please enter a valid username or email.') as Error & {
      code?: string;
    };
    err.code = 'auth/invalid-email';
    throw err;
  }

  if (authEmail === WEDDING.hostEmail.toLowerCase()) {
    const err = new Error('Client login cannot use the Owner Google email.') as Error & {
      code?: string;
    };
    err.code = 'auth/owner-email-conflict';
    throw err;
  }

  if (input.password.length < 6) {
    const err = new Error('Password must be at least 6 characters.') as Error & {
      code?: string;
    };
    err.code = 'auth/weak-password';
    throw err;
  }

  const existingSecondary = getApps().find((candidate) => candidate.name === SECONDARY_APP_NAME);
  const secondaryApp = existingSecondary ?? initializeApp(firebaseConfig, SECONDARY_APP_NAME);
  const secondaryAuth = getAuth(secondaryApp);

  let newUid = '';
  try {
    const credential = await createUserWithEmailAndPassword(
      secondaryAuth,
      authEmail,
      input.password
    );
    newUid = credential.user.uid;
  } finally {
    try {
      await signOut(secondaryAuth);
    } catch {
      // Ignore secondary session cleanup error
    }
  }

  const displayUsername = rawUsername.includes('@') ? rawUsername.toLowerCase() : localPart;
  await assignWeddingHost(weddingId, {
    uid: newUid,
    username: displayUsername,
    label: input.label.trim() || 'Client Couple',
  });

  return { uid: newUid, username: displayUsername, authEmail };
}

export async function submitRsvp(
  weddingId: string,
  input: RsvpSubmissionInput
): Promise<string> {
  const safeSlug = RSVP_CONSTRAINTS.slugPattern.test(weddingId)
    ? weddingId
    : DEFAULT_WEDDING_SLUG;
  const clean = sanitizeRsvpInput(input);
  const rsvpId = generateRsvpId();
  const path = `weddings/${safeSlug}/rsvps/${rsvpId}`;

  try {
    await setDoc(doc(db, 'weddings', safeSlug, 'rsvps', rsvpId), {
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

export async function fetchRsvps(weddingId: string): Promise<RsvpRecord[]> {
  const path = `weddings/${weddingId}/rsvps`;
  try {
    const q = query(
      collection(db, 'weddings', weddingId, 'rsvps'),
      orderBy('submittedAt', 'desc'),
      limit(250)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => mapRsvpDoc(docSnap.id, docSnap.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteRsvpRecord(weddingId: string, rsvpId: string): Promise<void> {
  const path = `weddings/${weddingId}/rsvps/${rsvpId}`;
  try {
    await deleteDoc(doc(db, 'weddings', weddingId, 'rsvps', rsvpId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Safely checks the legacy root /rsvps collection so earlier test submissions
 * can be imported into the active default wedding by the Owner.
 */
export async function fetchLegacyRsvps(): Promise<RsvpRecord[]> {
  try {
    const q = query(collection(db, 'rsvps'), orderBy('submittedAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => mapRsvpDoc(docSnap.id, docSnap.data()));
  } catch {
    return [];
  }
}

export async function importLegacyRsvpsToWedding(
  weddingId: string,
  records: RsvpRecord[]
): Promise<number> {
  let imported = 0;
  for (const record of records) {
    const safeId = `legacy_${record.id}`.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 120);
    await setDoc(doc(db, 'weddings', weddingId, 'rsvps', safeId), {
      fullName: record.fullName.slice(0, RSVP_CONSTRAINTS.fullNameMax),
      email: record.email.slice(0, RSVP_CONSTRAINTS.emailMax),
      attending: record.attending,
      guestCount:
        record.attending === 'yes'
          ? Math.min(6, Math.max(1, Math.trunc(record.guestCount || 1)))
          : 0,
      notes: record.notes.slice(0, RSVP_CONSTRAINTS.notesMax),
      submittedAt: serverTimestamp(),
    });
    imported += 1;
  }
  return imported;
}

export async function fetchSheetConfig(weddingId: string): Promise<SheetConfig | null> {
  const path = `weddings/${weddingId}/settings/googleSheet`;
  try {
    const snap = await getDoc(doc(db, 'weddings', weddingId, 'settings', 'googleSheet'));
    if (!snap.exists()) {
      return null;
    }
    const data = snap.data();
    const rawTs = data.updatedAt as Timestamp | undefined;
    return {
      spreadsheetId: typeof data.spreadsheetId === 'string' ? data.spreadsheetId : '',
      spreadsheetUrl: typeof data.spreadsheetUrl === 'string' ? data.spreadsheetUrl : '',
      sheetTitle: typeof data.sheetTitle === 'string' ? data.sheetTitle : 'Wedding RSVPs',
      updatedAt: rawTs && typeof rawTs.toDate === 'function' ? rawTs.toDate() : null,
    };
  } catch (error) {
    console.warn(`Could not read ${path}:`, error);
    return null;
  }
}

export async function saveSheetConfig(
  weddingId: string,
  config: { spreadsheetId: string; spreadsheetUrl: string; sheetTitle: string }
): Promise<void> {
  const path = `weddings/${weddingId}/settings/googleSheet`;
  try {
    await setDoc(doc(db, 'weddings', weddingId, 'settings', 'googleSheet'), {
      spreadsheetId: config.spreadsheetId.trim().slice(0, 128),
      spreadsheetUrl: config.spreadsheetUrl.trim().slice(0, 300),
      sheetTitle: config.sheetTitle.trim().slice(0, 120) || 'Wedding RSVPs',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
