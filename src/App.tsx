/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CampusMusicPlayer } from './audio/campusMusic';
import { HudOverlay } from './components/HudOverlay';
import { MobileWalkControls } from './components/MobileWalkControls';
import {
  AutoPreviewMode,
  LabelMode,
  LightingMode,
  PlayerCampusSpot,
  SchoolMapCanvas,
  WalkInputState,
} from './components/SchoolMapCanvas';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CAMPUS_LOCATIONS, CampusZone } from './data/campusLocations';
import { WalkActionPrompt } from './three/walkInteractions';

const DEFAULT_SPOT: PlayerCampusSpot = { x: -6, y: 0.16, z: 22, yaw: Math.PI };

function AppContent({
  lightingMode,
  setLightingMode,
  labelMode,
  setLabelMode,
  musicEnabled,
  setMusicEnabled,
  playerSpotRef,
}: {
  lightingMode: LightingMode;
  setLightingMode: React.Dispatch<React.SetStateAction<LightingMode>>;
  labelMode: LabelMode;
  setLabelMode: React.Dispatch<React.SetStateAction<LabelMode>>;
  musicEnabled: boolean;
  setMusicEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  playerSpotRef: React.MutableRefObject<PlayerCampusSpot>;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeZone, setActiveZone] = useState<CampusZone>('all');
  const [autoPreviewMode, setAutoPreviewMode] = useState<AutoPreviewMode>('orbit360');
  const [walkMode, setWalkMode] = useState<boolean>(false);
  const [walkPrompt, setWalkPrompt] = useState<WalkActionPrompt | null>(null);
  const [walkBanner, setWalkBanner] = useState<string | null>(null);
  const [onlineCount, setOnlineCount] = useState<number>(1);
  const [goldenAuraActive, setGoldenAuraActive] = useState<boolean>(false);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(true);
  const [resetToken, setResetToken] = useState<number>(0);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [teleportSpotRequest, setTeleportSpotRequest] = useState<{
    spot: PlayerCampusSpot;
    token: number;
  } | null>(null);

  const {
    user,
    profile,
    authReady,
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
  } = useAuth();

  const skipHydratedPrefsRef = useRef<{
    lightingMode: LightingMode;
    labelMode: LabelMode;
    musicEnabled: boolean;
  } | null>(null);

  const musicPlayerRef = useRef<CampusMusicPlayer | null>(null);
  const walkInputRef = useRef<WalkInputState>({
    joyX: 0,
    joyY: 0,
    mobileSprint: false,
    jumpBufferedUntil: 0,
    actionTrigger: 0,
  });

  const selectedLocation = useMemo(
    () => CAMPUS_LOCATIONS.find((l) => l.id === selectedId) ?? null,
    [selectedId]
  );

  const tourLocations = useMemo(() => {
    if (activeZone === 'all') return CAMPUS_LOCATIONS;
    return CAMPUS_LOCATIONS.filter((l) => l.zone === activeZone);
  }, [activeZone]);

  // Apply persisted Gmail settings immediately when account profile hydrates
  useEffect(() => {
    registerOnProfileHydrated((loaded) => {
      skipHydratedPrefsRef.current = {
        lightingMode: loaded.lightingMode,
        labelMode: loaded.labelMode,
        musicEnabled: loaded.musicEnabled,
      };
      setLightingMode(loaded.lightingMode);
      setLabelMode(loaded.labelMode);
      setMusicEnabled(loaded.musicEnabled);

      const savedSpot: PlayerCampusSpot = {
        x: loaded.lastSpotX,
        y: loaded.lastSpotY,
        z: loaded.lastSpotZ,
        yaw: loaded.lastSpotYaw,
      };
      playerSpotRef.current = savedSpot;
      setTeleportSpotRequest((prev) => ({
        spot: savedSpot,
        token: (prev?.token ?? 0) + 1,
      }));
    });
  }, [registerOnProfileHydrated, setLightingMode, setLabelMode, setMusicEnabled, playerSpotRef]);

  // Persist changes to lighting, label visibility, and music when signed in
  useEffect(() => {
    if (!profile) return;
    const skip = skipHydratedPrefsRef.current;
    if (
      skip &&
      skip.lightingMode === lightingMode &&
      skip.labelMode === labelMode &&
      skip.musicEnabled === musicEnabled
    ) {
      skipHydratedPrefsRef.current = null;
      return;
    }
    const timer = window.setTimeout(() => {
      void savePreferences({ lightingMode, labelMode, musicEnabled });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [profile, lightingMode, labelMode, musicEnabled, savePreferences]);

  // Initialize default-on ambient music player + unlock safely on first browser gesture
  useEffect(() => {
    const player = new CampusMusicPlayer();
    musicPlayerRef.current = player;
    player.start(true);

    const handleGesture = () => {
      player.unlockFromGesture();
    };
    window.addEventListener('pointerdown', handleGesture, { passive: true });
    window.addEventListener('keydown', handleGesture, { passive: true });
    window.addEventListener('touchstart', handleGesture, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', handleGesture);
      window.removeEventListener('keydown', handleGesture);
      window.removeEventListener('touchstart', handleGesture);
      player.dispose();
      musicPlayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    musicPlayerRef.current?.setEnabled(musicEnabled);
  }, [musicEnabled]);

  const handleResetOverview = useCallback(() => {
    setWalkMode(false);
    setAutoPreviewMode('off');
    setSelectedId(null);
    setResetToken((prev) => prev + 1);
  }, []);

  const handleManualSelect = useCallback((id: string | null) => {
    if (id) {
      setWalkMode(false);
    }
    setAutoPreviewMode('off');
    setSelectedId(id);
  }, []);

  const handleChangeZone = useCallback(
    (zone: CampusZone) => {
      setActiveZone(zone);
      if (autoPreviewMode === 'tour') {
        const nextList =
          zone === 'all' ? CAMPUS_LOCATIONS : CAMPUS_LOCATIONS.filter((l) => l.zone === zone);
        if (nextList.length > 0) {
          setSelectedId(nextList[0].id);
        }
      }
    },
    [autoPreviewMode]
  );

  const handleToggleAutoTour = useCallback(() => {
    setWalkMode(false);
    setAutoPreviewMode((prev) => {
      if (prev === 'tour') return 'off';
      const list = tourLocations.length > 0 ? tourLocations : CAMPUS_LOCATIONS;
      const alreadyInList = selectedId && list.some((l) => l.id === selectedId);
      if (!alreadyInList && list.length > 0) {
        setSelectedId(list[0].id);
      }
      return 'tour';
    });
  }, [tourLocations, selectedId]);

  const handleToggleOrbit360 = useCallback(() => {
    setWalkMode(false);
    setAutoPreviewMode((prev) => {
      if (prev === 'orbit360') return 'off';
      setSelectedId(null);
      return 'orbit360';
    });
  }, []);

  const handleEnterWalkMode = useCallback(() => {
    setAutoPreviewMode('off');
    setSelectedId(null);
    setDockCollapsed(true);
    setWalkMode(true);
  }, []);

  const handleToggleWalkMode = useCallback(() => {
    setWalkMode((prev) => {
      const next = !prev;
      if (next) {
        setAutoPreviewMode('off');
        setSelectedId(null);
        setDockCollapsed(true);
      }
      return next;
    });
  }, []);

  const handleAdvanceAutoPreview = useCallback(() => {
    const list = tourLocations.length > 0 ? tourLocations : CAMPUS_LOCATIONS;
    if (list.length === 0) return;
    setSelectedId((prevId) => {
      if (!prevId) return list[0].id;
      const idx = list.findIndex((l) => l.id === prevId);
      const nextIdx = idx === -1 ? 0 : (idx + 1) % list.length;
      return list[nextIdx].id;
    });
  }, [tourLocations]);

  const handleStopAutoPreview = useCallback(() => {
    setAutoPreviewMode('off');
  }, []);

  const handleChangeLighting = useCallback(
    (mode: LightingMode) => {
      setLightingMode(mode);
    },
    [setLightingMode]
  );

  const handleChangeLabelMode = useCallback(
    (mode: LabelMode) => {
      setLabelMode(mode);
    },
    [setLabelMode]
  );

  const handleToggleDock = useCallback(() => {
    setDockCollapsed((prev) => !prev);
  }, []);

  const handleToggleMusic = useCallback(() => {
    setMusicEnabled((prev) => !prev);
  }, [setMusicEnabled]);

  const handleTriggerWalkAction = useCallback(() => {
    walkInputRef.current.actionTrigger += 1;
  }, []);

  const handleGoogleLogin = useCallback(() => {
    void signInWithGoogle({
      lightingMode,
      labelMode,
      musicEnabled,
      lastSpot: playerSpotRef.current,
    });
  }, [signInWithGoogle, lightingMode, labelMode, musicEnabled, playerSpotRef]);

  const handleWalkExitSpot = useCallback(
    (spot: PlayerCampusSpot) => {
      playerSpotRef.current = spot;
      if (profile) {
        void saveLastSpot(spot);
      }
    },
    [profile, saveLastSpot, playerSpotRef]
  );

  const handleSaveCurrentSpot = useCallback(() => {
    if (!profile) return;
    void saveLastSpot(playerSpotRef.current);
  }, [profile, saveLastSpot, playerSpotRef]);

  const handleWarpToSavedSpot = useCallback((spot: PlayerCampusSpot) => {
    setAutoPreviewMode('off');
    setSelectedId(null);
    setDockCollapsed(true);
    setWalkMode(true);
    setTeleportSpotRequest((prev) => ({
      spot,
      token: (prev?.token ?? 0) + 1,
    }));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'h' || e.key === 'H' || e.key === 'ห') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'm' || e.key === 'M' || e.key === 'ม') {
        setMusicEnabled((prev) => !prev);
      } else if (e.key === 'Escape') {
        setWalkMode(false);
        setAutoPreviewMode('off');
        setSelectedId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setMusicEnabled]);

  const playerProfileProp = useMemo(
    () =>
      profile
        ? {
            displayName: profile.displayName,
            avatarColor: profile.avatarColor,
          }
        : null,
    [profile]
  );

  const bgClass =
    lightingMode === 'night' || lightingMode === 'lateNight'
      ? 'bg-slate-950'
      : lightingMode === 'evening'
        ? 'bg-orange-100'
        : 'bg-sky-100';

  return (
    <main className={`relative h-[100dvh] w-screen overflow-hidden ${bgClass}`}>
      {webglError ? (
        <div className="flex h-full w-full items-center justify-center p-6">
          <div className="max-w-md rounded-2xl border border-white/15 bg-[#090e1a]/95 p-6 text-center shadow-2xl">
            <h1 className="font-display text-lg font-bold text-white">โรงเรียนนางรอง — แผนที่ 3 มิติ</h1>
            <p className="mt-2 text-sm text-slate-300">{webglError}</p>
          </div>
        </div>
      ) : (
        <>
          <SchoolMapCanvas
            selectedId={selectedId}
            activeZone={activeZone}
            labelMode={labelMode}
            lightingMode={lightingMode}
            autoPreviewMode={autoPreviewMode}
            walkMode={walkMode}
            walkInputRef={walkInputRef}
            resetToken={resetToken}
            playerProfile={playerProfileProp}
            playerSpotRef={playerSpotRef}
            teleportSpotRequest={teleportSpotRequest}
            onWalkExitSpot={handleWalkExitSpot}
            onSelectLocation={handleManualSelect}
            onAdvanceAutoPreview={handleAdvanceAutoPreview}
            onStopAutoPreview={handleStopAutoPreview}
            onEnterWalkMode={handleEnterWalkMode}
            onWalkPromptChange={setWalkPrompt}
            onWalkBannerChange={setWalkBanner}
            onOnlineCountChange={setOnlineCount}
            onGoldenAuraChange={setGoldenAuraActive}
            onWebglError={setWebglError}
          />
          <HudOverlay
            selectedLocation={selectedLocation}
            activeZone={activeZone}
            labelMode={labelMode}
            lightingMode={lightingMode}
            autoPreviewMode={autoPreviewMode}
            walkMode={walkMode}
            walkPrompt={walkPrompt}
            walkBanner={walkBanner}
            onlineCount={onlineCount}
            goldenAuraActive={goldenAuraActive}
            dockCollapsed={dockCollapsed}
            musicEnabled={musicEnabled}
            userPhotoUrl={user?.photoURL ?? null}
            userProfile={profile}
            authReady={authReady}
            signingIn={signingIn}
            savingProfile={saving}
            lastSavedAt={lastSavedAt}
            authNotice={authNotice}
            onDismissAuthNotice={clearAuthNotice}
            onGoogleLogin={handleGoogleLogin}
            onSignOut={() => void signOutUser()}
            onSaveIdentity={saveIdentity}
            onSaveCurrentSpot={handleSaveCurrentSpot}
            onWarpToSavedSpot={handleWarpToSavedSpot}
            onSelectLocation={handleManualSelect}
            onChangeZone={handleChangeZone}
            onChangeLabelMode={handleChangeLabelMode}
            onChangeLighting={handleChangeLighting}
            onToggleAutoTour={handleToggleAutoTour}
            onToggleOrbit360={handleToggleOrbit360}
            onToggleWalkMode={handleToggleWalkMode}
            onTriggerWalkAction={handleTriggerWalkAction}
            onToggleDock={handleToggleDock}
            onToggleMusic={handleToggleMusic}
            onResetOverview={handleResetOverview}
          />
          <MobileWalkControls
            walkMode={walkMode}
            walkInputRef={walkInputRef}
            walkPrompt={walkPrompt}
          />
        </>
      )}
    </main>
  );
}

export default function App() {
  const [lightingMode, setLightingMode] = useState<LightingMode>('day');
  const [labelMode, setLabelMode] = useState<LabelMode>('hidden');
  const [musicEnabled, setMusicEnabled] = useState<boolean>(true);
  const playerSpotRef = useRef<PlayerCampusSpot>({ ...DEFAULT_SPOT });

  const initialSnapshot = useMemo(
    () => ({
      lightingMode,
      labelMode,
      musicEnabled,
      lastSpot: playerSpotRef.current,
    }),
    [lightingMode, labelMode, musicEnabled]
  );

  return (
    <AuthProvider initialSnapshot={initialSnapshot}>
      <AppContent
        lightingMode={lightingMode}
        setLightingMode={setLightingMode}
        labelMode={labelMode}
        setLabelMode={setLabelMode}
        musicEnabled={musicEnabled}
        setMusicEnabled={setMusicEnabled}
        playerSpotRef={playerSpotRef}
      />
    </AuthProvider>
  );
}
