import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Eye,
  EyeOff,
  Footprints,
  Layers,
  Moon,
  MoonStar,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Sparkles,
  Sun,
  Sunset,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  CAMPUS_LOCATIONS,
  CampusLocation,
  CampusZone,
  ZONE_TABS,
} from '../data/campusLocations';
import { AutoPreviewMode, LabelMode, LightingMode } from './SchoolMapCanvas';
import { WalkActionPrompt } from '../three/walkInteractions';

interface HudOverlayProps {
  selectedLocation: CampusLocation | null;
  activeZone: CampusZone;
  labelMode: LabelMode;
  lightingMode: LightingMode;
  autoPreviewMode: AutoPreviewMode;
  walkMode: boolean;
  walkPrompt: WalkActionPrompt | null;
  walkBanner: string | null;
  onlineCount: number;
  goldenAuraActive: boolean;
  dockCollapsed: boolean;
  musicEnabled: boolean;
  onSelectLocation: (id: string | null) => void;
  onChangeZone: (zone: CampusZone) => void;
  onChangeLabelMode: (mode: LabelMode) => void;
  onChangeLighting: (mode: LightingMode) => void;
  onToggleAutoTour: () => void;
  onToggleOrbit360: () => void;
  onToggleWalkMode: () => void;
  onTriggerWalkAction: () => void;
  onToggleDock: () => void;
  onToggleMusic: () => void;
  onResetOverview: () => void;
}

export const HudOverlay: React.FC<HudOverlayProps> = ({
  selectedLocation,
  activeZone,
  labelMode,
  lightingMode,
  autoPreviewMode,
  walkMode,
  walkPrompt,
  walkBanner,
  onlineCount,
  goldenAuraActive,
  dockCollapsed,
  musicEnabled,
  onSelectLocation,
  onChangeZone,
  onChangeLabelMode,
  onChangeLighting,
  onToggleAutoTour,
  onToggleOrbit360,
  onToggleWalkMode,
  onTriggerWalkAction,
  onToggleDock,
  onToggleMusic,
  onResetOverview,
}) => {
  const [mobileDetailsOpen, setMobileDetailsOpen] = useState(false);
  const chipRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const filteredLocations = useMemo(() => {
    if (activeZone === 'all') return CAMPUS_LOCATIONS;
    return CAMPUS_LOCATIONS.filter((l) => l.zone === activeZone);
  }, [activeZone]);

  const activeIndex = useMemo(() => {
    if (!selectedLocation) return -1;
    return filteredLocations.findIndex((l) => l.id === selectedLocation.id);
  }, [filteredLocations, selectedLocation]);

  // Smoothly keep the active location chip centered in the horizontal strip during auto-tour
  useEffect(() => {
    if (!selectedLocation) return;
    const el = chipRefs.current[selectedLocation.id];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [selectedLocation]);

  // Collapse mobile extra details cleanly if location clears
  useEffect(() => {
    if (!selectedLocation) {
      setMobileDetailsOpen(false);
    }
  }, [selectedLocation]);

  const handleStep = (dir: -1 | 1) => {
    const list = filteredLocations.length > 0 ? filteredLocations : CAMPUS_LOCATIONS;
    if (!selectedLocation) {
      onSelectLocation(list[0].id);
      return;
    }
    const idx = list.findIndex((l) => l.id === selectedLocation.id);
    const nextIdx = (idx + dir + list.length) % list.length;
    onSelectLocation(list[nextIdx].id);
  };

  const formattedCounter =
    activeIndex >= 0
      ? `${String(activeIndex + 1).padStart(2, '0')} / ${String(filteredLocations.length).padStart(2, '0')}`
      : `00 / ${String(filteredLocations.length).padStart(2, '0')}`;

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-3 sm:p-4 lg:p-5">
      {/* Top Row: Minimal 2030 Spatial Brand Mark (Top-Left) + Desktop/Tablet Location Card (Top-Right) */}
      <div className="flex items-start justify-between gap-3 sm:gap-4">
        {/* Top-Left Brand Header + Always-Accessible Music Toggle */}
        <div className="pointer-events-auto flex items-center gap-2">
          <div className="flex items-center gap-2.5 rounded-2xl border border-white/15 bg-[#090e1a]/90 px-3 py-2 text-slate-100 shadow-[0_14px_38px_rgba(2,6,23,0.45)] sm:gap-3 sm:px-4 sm:py-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-sky-400/35 bg-sky-500/15 text-sky-300 sm:h-9 sm:w-9">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-4 w-4 sm:h-5 sm:w-5"
                aria-hidden="true"
              >
                <path
                  d="M12 2.5L19.5 6.8V17.2L12 21.5L4.5 17.2V6.8L12 2.5Z"
                  stroke="currentColor"
                  strokeWidth="1.75"
                />
                <path
                  d="M12 7V12L16 14.3"
                  stroke="#fbbf24"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-sm font-bold tracking-tight text-white whitespace-nowrap sm:text-base">
                โรงเรียนนางรอง
              </h1>
              <p className="hidden text-[11px] text-slate-400 whitespace-nowrap sm:block">
                แผนที่ 3 มิติ · ลากหมุน · ซูม · คลิกอาคาร
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleMusic}
            aria-pressed={musicEnabled}
            aria-label={musicEnabled ? 'ปิดเสียงดนตรีประกอบ' : 'เปิดเสียงดนตรีประกอบ'}
            title={musicEnabled ? 'ปิดเสียงดนตรี (M)' : 'เปิดเสียงดนตรี (M)'}
            className={`flex min-h-[44px] items-center gap-1.5 rounded-2xl border px-3 py-2 text-xs font-semibold shadow-[0_14px_38px_rgba(2,6,23,0.45)] transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-400 sm:px-3.5 ${
              musicEnabled
                ? 'border-emerald-400/45 bg-[#090e1a]/90 text-emerald-200 hover:border-emerald-300/70 hover:text-white'
                : 'border-rose-400/40 bg-[#090e1a]/90 text-slate-300 hover:border-rose-300/70 hover:text-white'
            }`}
          >
            {musicEnabled ? (
              <Volume2 className="h-4 w-4 shrink-0 text-emerald-400" />
            ) : (
              <VolumeX className="h-4 w-4 shrink-0 text-rose-400" />
            )}
            <span className="hidden sm:inline">
              {musicEnabled ? 'เสียงเพลง' : 'ปิดเสียง'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleWalkMode}
            aria-pressed={walkMode}
            aria-label={walkMode ? 'ออกจากโหมดเดินสำรวจ' : 'เดินสำรวจด้วยตัวละคร'}
            title={walkMode ? 'ออกจากโหมดเดิน (Esc)' : 'เดินสำรวจด้วยตัวละคร (WASD)'}
            className={`flex min-h-[44px] items-center gap-1.5 rounded-2xl border px-3 py-2 text-xs font-semibold shadow-[0_14px_38px_rgba(2,6,23,0.45)] transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-400 sm:px-3.5 ${
              walkMode
                ? 'border-amber-400/75 bg-amber-500/25 text-amber-200 hover:bg-amber-500/35 hover:text-white'
                : 'border-sky-400/40 bg-[#090e1a]/90 text-sky-200 hover:border-sky-300/70 hover:text-white'
            }`}
          >
            <Footprints className={`h-4 w-4 shrink-0 ${walkMode ? 'text-amber-300' : 'text-sky-400'}`} />
            <span>{walkMode ? 'หยุดเดิน' : 'เดินสำรวจ'}</span>
          </button>

          <div
            aria-label={`ผู้เล่นออนไลน์ ${onlineCount} คน`}
            title={`มีผู้เล่นกำลังเชื่อมต่อพร้อมกัน ${onlineCount} คน`}
            className="hidden sm:flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-emerald-400/35 bg-[#090e1a]/90 px-3 py-2 text-xs font-semibold text-emerald-200 shadow-[0_14px_38px_rgba(2,6,23,0.45)] whitespace-nowrap"
          >
            <Users className="h-4 w-4 shrink-0 text-emerald-400" />
            <span className="tabular-nums">ออนไลน์ {onlineCount} คน</span>
          </div>
        </div>

        {/* Top-Right: Desktop/Tablet Location Info Card */}
        {selectedLocation && (
          <aside
              aria-label="ข้อมูลสถานที่"
              className="pointer-events-auto hidden w-80 rounded-2xl border border-white/15 bg-[#090e1a]/92 p-4 text-slate-100 shadow-[0_20px_50px_rgba(2,6,23,0.55)] md:block lg:w-[360px]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span>{selectedLocation.zoneLabel}</span>
                    {selectedLocation.floors && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{selectedLocation.floors}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="font-display tabular-nums text-sky-300">{formattedCounter}</span>
                  </div>
                  <h2 className="font-display mt-1 text-base font-bold leading-snug text-white">
                    {selectedLocation.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectLocation(null)}
                  aria-label="ปิดข้อมูลสถานที่"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition-colors duration-150 hover:border-white/25 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                {selectedLocation.description}
              </p>

              {selectedLocation.highlights.length > 0 && (
                <ul className="mt-3 space-y-1.5 border-t border-white/10 pt-3 text-xs text-slate-200">
                  {selectedLocation.highlights.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <span
                        className="inline-block h-1.5 w-1.5 shrink-0 rounded-xs"
                        style={{ backgroundColor: selectedLocation.accentColor }}
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                <button
                  type="button"
                  onClick={onResetOverview}
                  className="flex min-h-[36px] items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors duration-150 hover:bg-white/10 hover:text-white whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>ภาพรวม</span>
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleStep(-1)}
                    className="flex min-h-[36px] items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors duration-150 hover:bg-white/10 hover:text-white whitespace-nowrap shrink-0"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span>ก่อนหน้า</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStep(1)}
                    className="flex min-h-[36px] items-center gap-1 rounded-xl border border-sky-400/50 bg-sky-500/20 px-3 py-1.5 text-xs font-semibold text-sky-200 transition-colors duration-150 hover:bg-sky-500/30 hover:text-white whitespace-nowrap shrink-0"
                  >
                    <span>ถัดไป</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
          </aside>
        )}
      </div>

      {/* Walk Mode Score / Status Banner, Golden Aura Status & Interactive Action Prompt */}
      {walkMode && (walkBanner || walkPrompt || goldenAuraActive) && (
        <div className="pointer-events-none flex flex-col items-center gap-2">
          {goldenAuraActive && (
            <div className="flex items-center gap-1.5 rounded-xl border border-amber-300/75 bg-amber-950/90 px-3.5 py-1.5 text-xs font-bold text-amber-200 shadow-[0_12px_30px_rgba(245,158,11,0.3)]">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-300" />
              <span>พลังออร่าสีทองกะพริบ · กด Space ซ้ำเพื่อกระโดดหมุนตัว</span>
            </div>
          )}
          {walkBanner && (
            <div className="rounded-xl border border-amber-300/60 bg-[#090e1a]/95 px-4 py-2 text-sm font-bold text-amber-200 shadow-[0_14px_34px_rgba(2,6,23,0.65)]">
              {walkBanner}
            </div>
          )}
          {walkPrompt && (
            walkPrompt.kind === 'vehicle-full' ? (
              <div className="hidden md:flex items-center gap-2 rounded-xl border border-rose-400/60 bg-[#090e1a]/95 px-4 py-2 text-xs font-bold text-rose-200 shadow-[0_14px_36px_rgba(2,6,23,0.6)]">
                <span>{walkPrompt.label}</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={onTriggerWalkAction}
                className="pointer-events-auto hidden md:flex items-center gap-2 rounded-xl border border-emerald-400/70 bg-[#090e1a]/95 px-4 py-2 text-xs font-bold text-emerald-200 shadow-[0_14px_36px_rgba(2,6,23,0.6)] transition-colors duration-150 hover:border-emerald-300 hover:bg-emerald-500/25 hover:text-white"
              >
                <span className="rounded bg-emerald-400/20 px-1.5 py-0.5 font-mono text-[11px] text-emerald-300">
                  E
                </span>
                <span>{walkPrompt.label.replace(/\s*\(E[^)]*\)/, '')}</span>
              </button>
            )
          )}
        </div>
      )}

      {/* Bottom Spatial Area: Mobile Compact Location Sheet + Unified 2030 Control Dock */}
      <div className="pointer-events-none flex w-full flex-col items-center gap-2 pb-[env(safe-area-inset-bottom)]">
        {/* Mobile-only Compact Location Bar (< md) so 3D viewport center remains clear */}
        {selectedLocation && (
          <aside
            aria-label="ข้อมูลสถานที่บนมือถือ"
            className="pointer-events-auto w-full max-w-[1040px] rounded-2xl border border-white/15 bg-[#090e1a]/92 px-3 py-2 text-slate-100 shadow-[0_14px_38px_rgba(2,6,23,0.5)] md:hidden"
          >
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setMobileDetailsOpen((prev) => !prev)}
                className="flex min-h-[40px] min-w-0 flex-1 items-center gap-2 text-left"
              >
                <span
                  className="inline-block h-2.5 w-2.5 shrink-0 rounded-xs"
                  style={{ backgroundColor: selectedLocation.accentColor }}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <span className="truncate">{selectedLocation.zoneLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-display tabular-nums text-sky-300 shrink-0">
                      {formattedCounter}
                    </span>
                  </div>
                  <h2 className="font-display truncate text-sm font-bold text-white">
                    {selectedLocation.name}
                  </h2>
                </div>
                {mobileDetailsOpen ? (
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                ) : (
                  <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
                )}
              </button>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  aria-label="สถานที่ก่อนหน้า"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 active:bg-white/15"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  aria-label="สถานที่ถัดไป"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/40 bg-sky-500/20 text-sky-200 active:bg-sky-500/35"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onSelectLocation(null)}
                  aria-label="ปิดข้อมูลสถานที่"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 active:bg-white/15"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {mobileDetailsOpen && (
              <div className="mt-2 max-h-[26dvh] overflow-y-auto border-t border-white/10 pt-2 text-xs text-slate-300">
                <p className="leading-relaxed">{selectedLocation.description}</p>
                {selectedLocation.highlights.length > 0 && (
                  <ul className="mt-2 space-y-1 text-slate-200">
                    {selectedLocation.highlights.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span
                          className="inline-block h-1.5 w-1.5 shrink-0 rounded-xs"
                          style={{ backgroundColor: selectedLocation.accentColor }}
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </aside>
        )}

        {/* Collapse / Expand Handle (hidden on narrow mobile while joystick is shown) */}
        <button
          type="button"
          onClick={onToggleDock}
          className={`pointer-events-auto min-h-[38px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#090e1a]/90 px-3.5 py-1.5 text-xs font-medium text-slate-200 shadow-[0_10px_28px_rgba(2,6,23,0.45)] transition-colors duration-150 hover:border-sky-400/40 hover:text-white whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-400 ${
            walkMode && dockCollapsed ? 'hidden md:flex' : 'flex'
          }`}
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5 text-sky-300" />
              <span>เปิดแผงควบคุม</span>
              <span className="hidden text-slate-400 sm:inline">(H)</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              <span>ซ่อนแถบเมนู</span>
              <span className="hidden text-slate-400 sm:inline">(H)</span>
            </>
          )}
        </button>

        {/* Unified 2030 Spatial Bottom Dock */}
        {!dockCollapsed && (
          <nav
            aria-label="แถบควบคุมแผนที่ 3 มิติ"
            className="pointer-events-auto w-full max-w-[1060px] rounded-2xl border border-white/15 bg-[#090e1a]/92 p-2.5 text-slate-100 shadow-[0_22px_55px_rgba(2,6,23,0.62)] sm:p-3"
          >
            {/* Row 1: Primary Mode Switchers (Scrollable single-row on mobile, balanced wrap on desktop) */}
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-2 lg:flex-wrap lg:justify-between lg:overflow-visible lg:pb-2.5">
              {/* Auto Preview Modes */}
              <div
                className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] p-1 shrink-0"
                role="group"
                aria-label="โหมดพรีวิวอัตโนมัติ"
              >
                <button
                  type="button"
                  onClick={onToggleAutoTour}
                  aria-pressed={autoPreviewMode === 'tour'}
                  className={`flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 sm:min-h-[34px] ${
                    autoPreviewMode === 'tour'
                      ? 'border border-emerald-400/60 bg-emerald-500/25 text-emerald-200'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {autoPreviewMode === 'tour' ? (
                    <Pause className="h-3.5 w-3.5 text-emerald-300" />
                  ) : (
                    <Play className="h-3.5 w-3.5 text-emerald-400" />
                  )}
                  <span>{autoPreviewMode === 'tour' ? 'หยุดทัวร์' : 'พรีวิวออโต้'}</span>
                </button>

                <button
                  type="button"
                  onClick={onToggleOrbit360}
                  aria-pressed={autoPreviewMode === 'orbit360'}
                  className={`flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 sm:min-h-[34px] ${
                    autoPreviewMode === 'orbit360'
                      ? 'border border-sky-400/60 bg-sky-500/25 text-sky-200'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {autoPreviewMode === 'orbit360' ? (
                    <Pause className="h-3.5 w-3.5 text-sky-300" />
                  ) : (
                    <RotateCw className="h-3.5 w-3.5 text-sky-400" />
                  )}
                  <span>{autoPreviewMode === 'orbit360' ? 'หยุด 360°' : 'ภาพรวม 360°'}</span>
                </button>

                <button
                  type="button"
                  onClick={onToggleWalkMode}
                  aria-pressed={walkMode}
                  className={`flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 sm:min-h-[34px] ${
                    walkMode
                      ? 'border border-amber-400/65 bg-amber-500/25 text-amber-200'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Footprints className={`h-3.5 w-3.5 ${walkMode ? 'text-amber-300' : 'text-amber-400'}`} />
                  <span>{walkMode ? 'หยุดเดิน' : 'เดินสำรวจ'}</span>
                </button>
              </div>

              {/* Lighting Time-of-Day Switcher */}
              <div
                className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] p-1 shrink-0"
                role="group"
                aria-label="เลือกช่วงเวลาแสง"
              >
                <button
                  type="button"
                  onClick={() => onChangeLighting('day')}
                  aria-pressed={lightingMode === 'day'}
                  className={`flex min-h-[38px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 sm:min-h-[34px] ${
                    lightingMode === 'day'
                      ? 'border border-amber-300/60 bg-amber-400/20 text-amber-200'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" />
                  <span>กลางวัน</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLighting('evening')}
                  aria-pressed={lightingMode === 'evening'}
                  className={`flex min-h-[38px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 sm:min-h-[34px] ${
                    lightingMode === 'evening'
                      ? 'border border-orange-400/60 bg-orange-500/25 text-orange-200'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Sunset className="h-3.5 w-3.5" />
                  <span>ตอนเย็น</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLighting('night')}
                  aria-pressed={lightingMode === 'night'}
                  className={`flex min-h-[38px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 sm:min-h-[34px] ${
                    lightingMode === 'night'
                      ? 'border border-indigo-400/60 bg-indigo-500/25 text-indigo-200'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" />
                  <span>กลางคืน</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLighting('lateNight')}
                  aria-pressed={lightingMode === 'lateNight'}
                  className={`flex min-h-[38px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 sm:min-h-[34px] ${
                    lightingMode === 'lateNight'
                      ? 'border border-violet-400/60 bg-violet-500/25 text-violet-200'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <MoonStar className="h-3.5 w-3.5" />
                  <span>ดึก</span>
                </button>
              </div>

              {/* Label Visibility Switcher */}
              <div
                className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] p-1 shrink-0"
                role="group"
                aria-label="แสดงผลป้ายชื่อสถานที่"
              >
                <button
                  type="button"
                  onClick={() => onChangeLabelMode('hidden')}
                  aria-pressed={labelMode === 'hidden'}
                  className={`flex min-h-[38px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 sm:min-h-[34px] ${
                    labelMode === 'hidden'
                      ? 'border border-rose-400/60 bg-rose-500/20 text-rose-200'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <EyeOff className="h-3.5 w-3.5" />
                  <span>ปิดข้อความ</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLabelMode('priority')}
                  aria-pressed={labelMode === 'priority'}
                  className={`flex min-h-[38px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 sm:min-h-[34px] ${
                    labelMode === 'priority'
                      ? 'border border-sky-400/60 bg-sky-500/20 text-sky-200'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>ป้ายหลัก</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLabelMode('all')}
                  aria-pressed={labelMode === 'all'}
                  className={`flex min-h-[38px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 sm:min-h-[34px] ${
                    labelMode === 'all'
                      ? 'border border-sky-400/60 bg-sky-500/20 text-sky-200'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>ทั้งหมด</span>
                </button>
              </div>

              {/* Reset Overview Button */}
              <button
                type="button"
                onClick={onResetOverview}
                className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition-colors duration-150 hover:border-sky-400/50 hover:bg-white/15 whitespace-nowrap shrink-0 sm:min-h-[34px]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>ภาพรวม</span>
              </button>
            </div>

            {/* Row 2: Zone Filter Tabs */}
            <div
              className="no-scrollbar flex items-center gap-1 overflow-x-auto border-t border-white/10 pt-2"
              role="tablist"
              aria-label="เลือกโซนในโรงเรียน"
            >
              {ZONE_TABS.map((tab) => {
                const active = activeZone === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onChangeZone(tab.id)}
                    className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 sm:min-h-[32px] ${
                      active
                        ? 'border border-sky-400/55 bg-sky-500/20 text-sky-200'
                        : 'border border-transparent text-slate-400 hover:bg-white/5 hover:text-slate-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Row 3: Quick-Jump Location Strip */}
            <div className="no-scrollbar mt-2 flex snap-x items-center gap-1.5 overflow-x-auto border-t border-white/10 pt-2">
              {filteredLocations.map((loc) => {
                const isSelected = selectedLocation?.id === loc.id;
                return (
                  <button
                    key={loc.id}
                    ref={(el) => {
                      chipRefs.current[loc.id] = el;
                    }}
                    type="button"
                    onClick={() => onSelectLocation(loc.id)}
                    className={`flex min-h-[36px] snap-start items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 sm:min-h-[32px] ${
                      isSelected
                        ? 'border-sky-400/75 bg-sky-500/25 text-white'
                        : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/25 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span
                      className="inline-block h-2 w-2 shrink-0 rounded-xs"
                      style={{
                        backgroundColor: isSelected ? '#38bdf8' : loc.accentColor,
                      }}
                      aria-hidden="true"
                    />
                    <span>{loc.shortName}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </div>
    </div>
  );
};
