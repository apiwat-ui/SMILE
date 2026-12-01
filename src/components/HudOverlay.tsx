import React, { useMemo } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  Eye,
  EyeOff,
  Moon,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Sun,
  Sunset,
  X,
} from 'lucide-react';
import {
  CAMPUS_LOCATIONS,
  CampusLocation,
  CampusZone,
  ZONE_TABS,
} from '../data/campusLocations';
import { AutoPreviewMode, LabelMode, LightingMode } from './SchoolMapCanvas';

interface HudOverlayProps {
  selectedLocation: CampusLocation | null;
  activeZone: CampusZone;
  labelMode: LabelMode;
  lightingMode: LightingMode;
  autoPreviewMode: AutoPreviewMode;
  dockCollapsed: boolean;
  onSelectLocation: (id: string | null) => void;
  onChangeZone: (zone: CampusZone) => void;
  onChangeLabelMode: (mode: LabelMode) => void;
  onChangeLighting: (mode: LightingMode) => void;
  onToggleAutoTour: () => void;
  onToggleOrbit360: () => void;
  onToggleDock: () => void;
  onResetOverview: () => void;
}

export const HudOverlay: React.FC<HudOverlayProps> = ({
  selectedLocation,
  activeZone,
  labelMode,
  lightingMode,
  autoPreviewMode,
  dockCollapsed,
  onSelectLocation,
  onChangeZone,
  onChangeLabelMode,
  onChangeLighting,
  onToggleAutoTour,
  onToggleOrbit360,
  onToggleDock,
  onResetOverview,
}) => {
  const filteredLocations = useMemo(() => {
    if (activeZone === 'all') return CAMPUS_LOCATIONS;
    return CAMPUS_LOCATIONS.filter((l) => l.zone === activeZone);
  }, [activeZone]);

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

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-4">
      {/* Top Row: Minimal Brand Title (Top-Left) + Selected Building Info Card (Top-Right, only when selected) */}
      <div className="flex items-start justify-between gap-4">
        <div className="pointer-events-auto flex items-center gap-3 rounded-xl border border-slate-200 bg-white/95 px-4 py-2.5 shadow-sm">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-700 text-white">
            <Compass className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-bold tracking-tight text-slate-900 whitespace-nowrap">
              โรงเรียนนางรอง
            </h1>
            <p className="text-xs text-slate-500 whitespace-nowrap">
              แผนที่ 3 มิติ · ลากเพื่อหมุน · คลิกป้ายหรืออาคาร
            </p>
          </div>
        </div>

        {selectedLocation && (
          <aside
            aria-label="ข้อมูลสถานที่"
            className="pointer-events-auto w-full max-w-xs rounded-xl border border-slate-200 bg-white/95 p-4 shadow-lg sm:max-w-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <span>{selectedLocation.zoneLabel}</span>
                  {selectedLocation.floors && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{selectedLocation.floors}</span>
                    </>
                  )}
                </div>
                <h2 className="mt-0.5 text-base font-bold text-slate-900">
                  {selectedLocation.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onSelectLocation(null)}
                aria-label="ปิดข้อมูลสถานที่"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {selectedLocation.description}
            </p>

            {selectedLocation.highlights.length > 0 && (
              <ul className="mt-3 space-y-1 border-t border-slate-100 pt-2.5 text-xs text-slate-700">
                {selectedLocation.highlights.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span
                      className="inline-block h-1.5 w-1.5 shrink-0 rounded-sm"
                      style={{ backgroundColor: selectedLocation.accentColor }}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={onResetOverview}
                className="flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-200 whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>ภาพรวม</span>
              </button>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>ก่อนหน้า</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  className="flex items-center gap-1 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-800 whitespace-nowrap"
                >
                  <span>ถัดไป</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="pointer-events-none flex flex-col items-center">
        <button
          type="button"
          onClick={onToggleDock}
          className="pointer-events-auto mb-1.5 flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white/95 px-3 py-1 text-xs font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 whitespace-nowrap"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              <span>แสดงแถบควบคุม (H)</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              <span>ซ่อนแถบ (H)</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="pointer-events-auto w-full max-w-[940px] rounded-xl border border-slate-200 bg-white/95 p-2.5 shadow-lg">
            {/* Top toolbar: Zone tabs + Utility controls */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1"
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
                      className={`rounded-md px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-white text-blue-800 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <div
                  className="flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5"
                  role="group"
                  aria-label="แสดงผลป้ายชื่อสถานที่"
                >
                  <button
                    type="button"
                    onClick={() => onChangeLabelMode('priority')}
                    aria-pressed={labelMode === 'priority'}
                    className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      labelMode === 'priority'
                        ? 'bg-white text-blue-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>ป้ายหลัก</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeLabelMode('all')}
                    aria-pressed={labelMode === 'all'}
                    className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      labelMode === 'all'
                        ? 'bg-white text-blue-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span>ทั้งหมด</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeLabelMode('hidden')}
                    aria-pressed={labelMode === 'hidden'}
                    className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      labelMode === 'hidden'
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <EyeOff className="h-3.5 w-3.5" />
                    <span>ปิดข้อความ</span>
                  </button>
                </div>

                <div
                  className="flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5"
                  role="group"
                  aria-label="เลือกช่วงเวลาแสง"
                >
                  <button
                    type="button"
                    onClick={() => onChangeLighting('day')}
                    aria-pressed={lightingMode === 'day'}
                    className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      lightingMode === 'day'
                        ? 'bg-white text-amber-600 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Sun className="h-3.5 w-3.5" />
                    <span>กลางวัน</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeLighting('evening')}
                    aria-pressed={lightingMode === 'evening'}
                    className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      lightingMode === 'evening'
                        ? 'bg-white text-orange-600 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Sunset className="h-3.5 w-3.5" />
                    <span>ตอนเย็น</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeLighting('night')}
                    aria-pressed={lightingMode === 'night'}
                    className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      lightingMode === 'night'
                        ? 'bg-slate-900 text-amber-300 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Moon className="h-3.5 w-3.5" />
                    <span>กลางคืน</span>
                  </button>
                </div>

                <div
                  className="flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5"
                  role="group"
                  aria-label="โหมดพรีวิวอัตโนมัติ"
                >
                  <button
                    type="button"
                    onClick={onToggleAutoTour}
                    aria-pressed={autoPreviewMode === 'tour'}
                    className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      autoPreviewMode === 'tour'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    {autoPreviewMode === 'tour' ? (
                      <Pause className="h-3.5 w-3.5" />
                    ) : (
                      <Play className="h-3.5 w-3.5 text-emerald-600" />
                    )}
                    <span>{autoPreviewMode === 'tour' ? 'หยุดทัวร์' : 'พรีวิวออโต้'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onToggleOrbit360}
                    aria-pressed={autoPreviewMode === 'orbit360'}
                    className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      autoPreviewMode === 'orbit360'
                        ? 'bg-blue-700 text-white shadow-sm'
                        : 'text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    {autoPreviewMode === 'orbit360' ? (
                      <Pause className="h-3.5 w-3.5" />
                    ) : (
                      <RotateCw className="h-3.5 w-3.5 text-blue-700" />
                    )}
                    <span>{autoPreviewMode === 'orbit360' ? 'หยุด 360°' : 'ภาพรวม 360°'}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onResetOverview}
                  className="flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>ภาพรวม</span>
                </button>
              </div>
            </div>

            {/* Bottom strip: Quick-jump building buttons for active zone */}
            <div className="no-scrollbar mt-2 flex items-center gap-1.5 overflow-x-auto border-t border-slate-100 pt-2">
              {filteredLocations.map((loc) => {
                const isSelected = selectedLocation?.id === loc.id;
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => onSelectLocation(loc.id)}
                    className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'border-blue-700 bg-blue-700 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-900'
                    }`}
                  >
                    <span
                      className="inline-block h-2 w-2 shrink-0 rounded-sm"
                      style={{
                        backgroundColor: isSelected ? '#fde68a' : loc.accentColor,
                      }}
                      aria-hidden="true"
                    />
                    <span>{loc.shortName}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
