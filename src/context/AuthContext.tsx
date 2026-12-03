import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import { LabelMode, LightingMode } from '../components/SchoolMapCanvas';
import { PLAYER_ACCENT_PALETTE } from '../shared/multiplayerProtocol';

// Blueprint volumetric & enum constants (kept synchronized with firebase-blueprint.json)
export const PROFILE_DISPLAY_NAME_MIN_LEN = 1;
export const PROFILE_DISPLAY_NAME_MAX_LEN = 32;
export const PROFILE_EMAIL_MAX_LEN = 254;
export const PROFILE_UID_REGEX = /^[a-zA-Z0-9_-]+$/;
export const VALID_LIGHTING_MODES: readonly LightingMode[] = ['day', 'evening', 'night', 'lateNight'];
export const VALID_LABEL_MODES: readonly LabelMode[] = ['hidden', 'priority', 'all'];

export interface CampusSpot {
  x: number;
  y: number;
  z: number;
  yaw: number;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  avatarColor: number;
  lightingMode: LightingMode;
  labelMode: LabelMode;
  musicEnabled: boolean;
  lastSpotX: number;
  lastSpotY: number;
  lastSpotZ: number;
  lastSpotYaw: number;
}

export interface InitialAppSettingsSnapshot {
  lightingMode: LightingMode;
  labelMode: LabelMode;
  musicEnabled: boolean;
  lastSpot: CampusSpot;
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  profileLoading: boolean;
  signingIn: boolean;
  saving: boolean;
  lastSavedAt: number | null;
  authNotice: string | null;
  clearAuthNotice: () => void;
  signInWithGoogle: (snapshot: InitialAppSettingsSnapshot) => Promise<void>;
  signOutUser: () => Promise<void>;
  saveIdentity: (displayName: string, avatarColor: number) => Promise<boolean>;
  savePreferences: (prefs: {
    lightingMode: LightingMode;
    labelMode: LabelMode;
    musicEnabled: boolean;
  }) => Promise<void>;
  saveLastSpot: (spot: CampusSpot) => Promise<void>;
  registerOnProfileHydrated: (cb: (profile: UserProfile) => void) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function sanitizeDisplayName(raw: string, fallback = 'นักเรียนนางรอง'): string {
  const cleaned = raw.replace(/\s+/g, ' ').trim();
  if (cleaned.length < PROFILE_DISPLAY_NAME_MIN_LEN) {
    return fallback.slice(0, PROFILE_DISPLAY_NAME_MAX_LEN);
  }
  return cleaned.slice(0, PROFILE_DISPLAY_NAME_MAX_LEN);
}

export function sanitizeAvatarColor(color: number): number {
  return PLAYER_ACCENT_PALETTE.includes(color) ? color : PLAYER_ACCENT_PALETTE[0];
}

function sanitizeLightingMode(mode: unknown): LightingMode {
  return typeof mode === 'string' && (VALID_LIGHTING_MODES as readonly string[]).includes(mode)
    ? (mode as LightingMode)
    : 'day';
}

function sanitizeLabelMode(mode: unknown): LabelMode {
  return typeof mode === 'string' && (VALID_LABEL_MODES as readonly string[]).includes(mode)
    ? (mode as LabelMode)
    : 'hidden';
}

function clampFinite(val: unknown, fallback: number, min: number, max: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Math.round(val * 100) / 100));
}

function pickDeterministicAvatarColor(uid: string): number {
  let hash = 0;
  for (let i = 0; i < uid.length; i++) {
    hash = (hash * 31 + uid.charCodeAt(i)) | 0;
  }
  return PLAYER_ACCENT_PALETTE[Math.abs(hash) % PLAYER_ACCENT_PALETTE.length];
}

function deriveDefaultDisplayName(user: User): string {
  if (user.displayName && user.displayName.trim().length > 0) {
    return sanitizeDisplayName(user.displayName);
  }
  if (user.email) {
    const prefix = user.email.split('@')[0] || 'นักเรียนนางรอง';
    return sanitizeDisplayName(prefix);
  }
  return 'นักเรียนนางรอง';
}

export const AuthProvider: React.FC<{
  children: React.ReactNode;
  initialSnapshot: InitialAppSettingsSnapshot;
}> = ({ children, initialSnapshot }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [profileLoading, setProfileLoading] = useState<boolean>(false);
  const [signingIn, setSigningIn] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  const latestSnapshotRef = useRef<InitialAppSettingsSnapshot>(initialSnapshot);
  latestSnapshotRef.current = initialSnapshot;

  const hydratedUidRef = useRef<string | null>(null);
  const onProfileHydratedRef = useRef<((p: UserProfile) => void) | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  const registerOnProfileHydrated = useCallback((cb: (p: UserProfile) => void) => {
    onProfileHydratedRef.current = cb;
  }, []);

  const clearAuthNotice = useCallback(() => {
    setAuthNotice(null);
  }, []);

  useEffect(() => {
    let unsubDoc: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, (nextUser) => {
      if (unsubDoc) {
        unsubDoc();
        unsubDoc = null;
      }

      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        hydratedUidRef.current = null;
        setProfile(null);
        setProfileLoading(false);
        return;
      }

      if (!nextUser.email || !nextUser.emailVerified || !PROFILE_UID_REGEX.test(nextUser.uid)) {
        setProfile(null);
        setProfileLoading(false);
        setAuthNotice('บัญชีนี้ยังไม่ได้ยืนยันอีเมล Google จึงยังไม่สามารถซิงก์การตั้งค่าได้');
        return;
      }

      setProfileLoading(true);
      const userPath = `users/${nextUser.uid}`;
      const userDocRef = doc(db, 'users', nextUser.uid);

      unsubDoc = onSnapshot(
        userDocRef,
        async (snap) => {
          if (snap.exists()) {
            const raw = snap.data();
            const parsed: UserProfile = {
              uid: nextUser.uid,
              email: typeof raw.email === 'string' ? raw.email.slice(0, PROFILE_EMAIL_MAX_LEN) : nextUser.email!,
              displayName: sanitizeDisplayName(
                typeof raw.displayName === 'string' ? raw.displayName : deriveDefaultDisplayName(nextUser)
              ),
              avatarColor: sanitizeAvatarColor(Number(raw.avatarColor)),
              lightingMode: sanitizeLightingMode(raw.lightingMode),
              labelMode: sanitizeLabelMode(raw.labelMode),
              musicEnabled: typeof raw.musicEnabled === 'boolean' ? raw.musicEnabled : true,
              lastSpotX: clampFinite(raw.lastSpotX, -6, -300, 300),
              lastSpotY: clampFinite(raw.lastSpotY, 0.16, -20, 120),
              lastSpotZ: clampFinite(raw.lastSpotZ, 22, -300, 300),
              lastSpotYaw: clampFinite(raw.lastSpotYaw, Math.PI, -100, 100),
            };
            setProfile(parsed);
            setProfileLoading(false);

            if (hydratedUidRef.current !== nextUser.uid) {
              hydratedUidRef.current = nextUser.uid;
              onProfileHydratedRef.current?.(parsed);
            }
          } else {
            // Create initial profile document obeying every constraint in firebase-blueprint.json
            const snapDefaults = latestSnapshotRef.current;
            const newProfile: UserProfile = {
              uid: nextUser.uid,
              email: nextUser.email!.slice(0, PROFILE_EMAIL_MAX_LEN),
              displayName: deriveDefaultDisplayName(nextUser),
              avatarColor: pickDeterministicAvatarColor(nextUser.uid),
              lightingMode: sanitizeLightingMode(snapDefaults.lightingMode),
              labelMode: sanitizeLabelMode(snapDefaults.labelMode),
              musicEnabled: Boolean(snapDefaults.musicEnabled),
              lastSpotX: clampFinite(snapDefaults.lastSpot.x, -6, -300, 300),
              lastSpotY: clampFinite(snapDefaults.lastSpot.y, 0.16, -20, 120),
              lastSpotZ: clampFinite(snapDefaults.lastSpot.z, 22, -300, 300),
              lastSpotYaw: clampFinite(snapDefaults.lastSpot.yaw, Math.PI, -100, 100),
            };
            try {
              await setDoc(userDocRef, {
                ...newProfile,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
              hydratedUidRef.current = nextUser.uid;
              setProfile(newProfile);
              setLastSavedAt(Date.now());
              onProfileHydratedRef.current?.(newProfile);
            } catch (err) {
              try {
                handleFirestoreError(err, OperationType.CREATE, userPath);
              } catch (structuredErr) {
                setFatalError(structuredErr as Error);
              }
            } finally {
              setProfileLoading(false);
            }
          }
        },
        (err) => {
          setProfileLoading(false);
          try {
            handleFirestoreError(err, OperationType.GET, userPath);
          } catch (structuredErr) {
            setFatalError(structuredErr as Error);
          }
        }
      );
    });

    return () => {
      unsubAuth();
      if (unsubDoc) {
        unsubDoc();
      }
    };
  }, []);

  const signInWithGoogle = useCallback(async (snapshot: InitialAppSettingsSnapshot) => {
    latestSnapshotRef.current = snapshot;
    setSigningIn(true);
    setAuthNotice(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthNotice('ยกเลิกการเข้าสู่ระบบด้วย Gmail แล้ว');
      } else if (code === 'auth/popup-blocked') {
        setAuthNotice('เบราว์เซอร์บล็อกหน้าต่างป๊อปอัป กรุณาอนุญาตป๊อปอัปเพื่อเข้าสู่ระบบ');
      } else if (code === 'auth/unauthorized-domain') {
        setAuthNotice('โดเมนนี้ยังไม่ได้รับอนุญาตใน Firebase Auth กรุณาตรวจสอบโดเมน');
      } else {
        setAuthNotice('ไม่สามารถเข้าสู่ระบบด้วย Gmail ได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง');
      }
    } finally {
      setSigningIn(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthNotice(null);
    try {
      await signOut(auth);
      setProfile(null);
      hydratedUidRef.current = null;
    } catch {
      setAuthNotice('เกิดข้อผิดพลาดระหว่างออกจากระบบ');
    }
  }, []);

  const saveIdentity = useCallback(
    async (displayName: string, avatarColor: number): Promise<boolean> => {
      if (!user || !profile) return false;
      const cleanName = sanitizeDisplayName(displayName, profile.displayName);
      const cleanColor = sanitizeAvatarColor(avatarColor);
      const userPath = `users/${user.uid}`;

      setSaving(true);
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          displayName: cleanName,
          avatarColor: cleanColor,
          updatedAt: serverTimestamp(),
        });
        setProfile((prev) =>
          prev ? { ...prev, displayName: cleanName, avatarColor: cleanColor } : prev
        );
        setLastSavedAt(Date.now());
        return true;
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.UPDATE, userPath);
        } catch (structuredErr) {
          setFatalError(structuredErr as Error);
        }
        return false;
      } finally {
        setSaving(false);
      }
    },
    [user, profile]
  );

  const savePreferences = useCallback(
    async (prefs: {
      lightingMode: LightingMode;
      labelMode: LabelMode;
      musicEnabled: boolean;
    }) => {
      if (!user || !profile) return;
      const nextLighting = sanitizeLightingMode(prefs.lightingMode);
      const nextLabel = sanitizeLabelMode(prefs.labelMode);
      const nextMusic = Boolean(prefs.musicEnabled);

      if (
        profile.lightingMode === nextLighting &&
        profile.labelMode === nextLabel &&
        profile.musicEnabled === nextMusic
      ) {
        return;
      }

      const userPath = `users/${user.uid}`;
      setSaving(true);
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          lightingMode: nextLighting,
          labelMode: nextLabel,
          musicEnabled: nextMusic,
          updatedAt: serverTimestamp(),
        });
        setLastSavedAt(Date.now());
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.UPDATE, userPath);
        } catch (structuredErr) {
          setFatalError(structuredErr as Error);
        }
      } finally {
        setSaving(false);
      }
    },
    [user, profile]
  );

  const saveLastSpot = useCallback(
    async (spot: CampusSpot) => {
      if (!user || !profile) return;
      const x = clampFinite(spot.x, profile.lastSpotX, -300, 300);
      const y = clampFinite(spot.y, profile.lastSpotY, -20, 120);
      const z = clampFinite(spot.z, profile.lastSpotZ, -300, 300);
      const yaw = clampFinite(spot.yaw, profile.lastSpotYaw, -100, 100);

      if (
        Math.abs(profile.lastSpotX - x) < 0.2 &&
        Math.abs(profile.lastSpotY - y) < 0.2 &&
        Math.abs(profile.lastSpotZ - z) < 0.2 &&
        Math.abs(profile.lastSpotYaw - yaw) < 0.08
      ) {
        return;
      }

      const userPath = `users/${user.uid}`;
      setSaving(true);
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          lastSpotX: x,
          lastSpotY: y,
          lastSpotZ: z,
          lastSpotYaw: yaw,
          updatedAt: serverTimestamp(),
        });
        setLastSavedAt(Date.now());
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.UPDATE, userPath);
        } catch (structuredErr) {
          setFatalError(structuredErr as Error);
        }
      } finally {
        setSaving(false);
      }
    },
    [user, profile]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      authReady,
      profileLoading,
      signingIn,
      saving,
      lastSavedAt,
      authNotice,
      clearAuthNotice,
      signInWithGoogle,
      signOutUser,
      saveIdentity,
      savePreferences,
      saveLastSpot,
      registerOnProfileHydrated,
    }),
    [
      user,
      profile,
      authReady,
      profileLoading,
      signingIn,
      saving,
      lastSavedAt,
      authNotice,
      clearAuthNotice,
      signInWithGoogle,
      signOutUser,
      saveIdentity,
      savePreferences,
      saveLastSpot,
      registerOnProfileHydrated,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
