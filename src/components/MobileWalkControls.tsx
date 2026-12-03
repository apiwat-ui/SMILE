import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, Footprints, Hand, Zap } from 'lucide-react';
import { WalkActionPrompt } from '../three/walkInteractions';
import { WalkInputState } from './SchoolMapCanvas';

interface MobileWalkControlsProps {
  walkMode: boolean;
  walkInputRef: React.MutableRefObject<WalkInputState>;
  walkPrompt: WalkActionPrompt | null;
}

const MAX_RADIUS = 42;
const DEADZONE = 0.12;

export const MobileWalkControls: React.FC<MobileWalkControlsProps> = ({
  walkMode,
  walkInputRef,
  walkPrompt,
}) => {
  const [isMobileOrTouch, setIsMobileOrTouch] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(pointer: coarse)').matches ||
      navigator.maxTouchPoints > 0 ||
      window.innerWidth < 768
    );
  });

  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [joyActive, setJoyActive] = useState(false);
  const [sprintActive, setSprintActive] = useState(false);
  const [jumpPressed, setJumpPressed] = useState(false);
  const [actionPressed, setActionPressed] = useState(false);

  const joyPadRef = useRef<HTMLDivElement | null>(null);
  const joyPointerIdRef = useRef<number | null>(null);
  const sprintPointerIdRef = useRef<number | null>(null);
  const sprintDownAtRef = useRef<number>(0);
  const sprintLockedRef = useRef<boolean>(false);

  useEffect(() => {
    const check = () => {
      setIsMobileOrTouch(
        window.matchMedia('(pointer: coarse)').matches ||
          navigator.maxTouchPoints > 0 ||
          window.innerWidth < 768
      );
    };
    const mql = window.matchMedia('(pointer: coarse)');
    window.addEventListener('resize', check);
    mql.addEventListener?.('change', check);
    return () => {
      window.removeEventListener('resize', check);
      mql.removeEventListener?.('change', check);
    };
  }, []);

  // Reset mobile walk state whenever exiting walk mode
  useEffect(() => {
    if (!walkMode) {
      joyPointerIdRef.current = null;
      sprintPointerIdRef.current = null;
      sprintLockedRef.current = false;
      setJoyActive(false);
      setKnobOffset({ x: 0, y: 0 });
      setSprintActive(false);
      setJumpPressed(false);
      setActionPressed(false);
      walkInputRef.current.joyX = 0;
      walkInputRef.current.joyY = 0;
      walkInputRef.current.mobileSprint = false;
      walkInputRef.current.jumpBufferedUntil = 0;
    }
  }, [walkMode, walkInputRef]);

  if (!walkMode) return null;

  const updateJoystickFromClient = (clientX: number, clientY: number) => {
    const pad = joyPadRef.current;
    if (!pad) return;
    const rect = pad.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_RADIUS) {
      const scale = MAX_RADIUS / dist;
      dx *= scale;
      dy *= scale;
    }
    setKnobOffset({ x: dx, y: dy });

    const normX = dx / MAX_RADIUS;
    const normY = -dy / MAX_RADIUS; // Screen UP (negative dy) = walk forward (+1)
    const mag = Math.hypot(normX, normY);
    if (mag < DEADZONE) {
      walkInputRef.current.joyX = 0;
      walkInputRef.current.joyY = 0;
    } else {
      const scaled = (mag - DEADZONE) / (1 - DEADZONE);
      walkInputRef.current.joyX = (normX / mag) * Math.min(1, scaled);
      walkInputRef.current.joyY = (normY / mag) * Math.min(1, scaled);
    }
  };

  const resetJoystick = () => {
    joyPointerIdRef.current = null;
    setJoyActive(false);
    setKnobOffset({ x: 0, y: 0 });
    walkInputRef.current.joyX = 0;
    walkInputRef.current.joyY = 0;
  };

  if (!isMobileOrTouch) {
    // Desktop compact bottom-left keybind legend (keeps 3D viewport center unobstructed)
    return (
      <div className="pointer-events-none fixed bottom-4 left-4 z-30 hidden md:flex items-center gap-2.5 rounded-2xl border border-white/15 bg-[#090e1a]/90 px-3.5 py-2 text-xs text-slate-200 shadow-[0_14px_36px_rgba(2,6,23,0.5)]">
        <Footprints className="h-4 w-4 shrink-0 text-sky-400" />
        <span className="font-semibold text-white">โหมดเดินสำรวจ:</span>
        <span className="text-slate-300">
          <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-sky-200">WASD</kbd> เดิน
        </span>
        <span className="text-slate-300">
          <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-amber-200">Shift</kbd> วิ่ง
        </span>
        <span className="text-slate-300">
          <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-emerald-200">Space</kbd> กระโดด
        </span>
        <span className="text-slate-300">
          <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-rose-200">E</kbd> นั่ง/กีฬา/ขับ-ซ้อนรถ/กินผัก-อาหาร
        </span>
      </div>
    );
  }

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex items-end justify-between px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6"
      aria-label="ปุ่มควบคุมตัวละครบนมือถือ"
    >
      {/* Left Thumb: Virtual Analog Joystick */}
      <div
        ref={joyPadRef}
        role="application"
        aria-label="จอยสติ๊กเดินหน้าถอยหลังซ้ายขวา"
        onPointerDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (joyPointerIdRef.current !== null) return;
          joyPointerIdRef.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          setJoyActive(true);
          updateJoystickFromClient(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (e.pointerId !== joyPointerIdRef.current) return;
          e.preventDefault();
          updateJoystickFromClient(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          if (e.pointerId !== joyPointerIdRef.current) return;
          e.preventDefault();
          resetJoystick();
        }}
        onPointerCancel={(e) => {
          if (e.pointerId !== joyPointerIdRef.current) return;
          resetJoystick();
        }}
        className={`pointer-events-auto relative flex h-32 w-32 touch-none select-none items-center justify-center rounded-full border-2 shadow-[0_14px_38px_rgba(2,6,23,0.6)] transition-colors duration-150 ${
          joyActive
            ? 'border-sky-400/75 bg-[#090e1a]/90'
            : 'border-white/25 bg-[#090e1a]/80'
        }`}
      >
        <span className="pointer-events-none absolute top-2 text-[10px] font-bold text-slate-400">▲</span>
        <span className="pointer-events-none absolute bottom-2 text-[10px] font-bold text-slate-400">▼</span>
        <span className="pointer-events-none absolute left-2.5 text-[10px] font-bold text-slate-400">◀</span>
        <span className="pointer-events-none absolute right-2.5 text-[10px] font-bold text-slate-400">▶</span>

        <div className="pointer-events-none h-20 w-20 rounded-full border border-white/10" />

        <div
          style={{
            transform: `translate3d(${knobOffset.x.toFixed(1)}px, ${knobOffset.y.toFixed(1)}px, 0)`,
          }}
          className={`pointer-events-none absolute flex h-14 w-14 items-center justify-center rounded-full border-2 shadow-lg ${
            joyActive
              ? 'border-sky-300 bg-sky-500/80 text-white'
              : 'border-white/40 bg-slate-700/90 text-slate-100'
          }`}
        >
          <div className="h-4 w-4 rounded-full bg-white/80" />
        </div>
      </div>

      {/* Right Thumb: Contextual Action + Sprint + Jump */}
      <div className="pointer-events-auto flex flex-col items-end gap-2.5 touch-none select-none">
        {walkPrompt && (
          walkPrompt.kind === 'vehicle-full' ? (
            <div className="flex min-h-[46px] items-center gap-2 rounded-2xl border-2 border-rose-400/70 bg-[#090e1a]/95 px-4 py-2 text-xs font-bold text-rose-200 shadow-[0_12px_30px_rgba(2,6,23,0.65)]">
              <span>{walkPrompt.label}</span>
            </div>
          ) : (
            <button
              type="button"
              aria-label={walkPrompt.label}
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setActionPressed(true);
                walkInputRef.current.actionTrigger += 1;
              }}
              onPointerUp={(e) => {
                e.preventDefault();
                setActionPressed(false);
              }}
              onPointerCancel={() => setActionPressed(false)}
              className={`flex min-h-[46px] items-center gap-2 rounded-2xl border-2 px-4 py-2 text-xs font-bold shadow-[0_12px_30px_rgba(2,6,23,0.65)] transition-transform duration-75 ${
                actionPressed
                  ? 'scale-95 border-emerald-300 bg-emerald-500 text-slate-950'
                  : 'border-emerald-400/80 bg-[#090e1a]/95 text-emerald-200'
              }`}
            >
              <Hand className="h-4 w-4 shrink-0" />
              <span>{walkPrompt.label.replace(/\s*\(E[^)]*\)/, '')}</span>
            </button>
          )
        )}

        <div className="flex items-end gap-3">
          {/* Sprint Button */}
          <button
            type="button"
            aria-pressed={sprintActive}
            aria-label="วิ่ง"
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (sprintPointerIdRef.current !== null) return;
              sprintPointerIdRef.current = e.pointerId;
              sprintDownAtRef.current = performance.now();
              e.currentTarget.setPointerCapture(e.pointerId);
              walkInputRef.current.mobileSprint = true;
              setSprintActive(true);
            }}
            onPointerUp={(e) => {
              if (e.pointerId !== sprintPointerIdRef.current) return;
              e.preventDefault();
              sprintPointerIdRef.current = null;
              const heldMs = performance.now() - sprintDownAtRef.current;
              if (heldMs < 240) {
                const nextLock = !sprintLockedRef.current;
                sprintLockedRef.current = nextLock;
                walkInputRef.current.mobileSprint = nextLock;
                setSprintActive(nextLock);
              } else {
                sprintLockedRef.current = false;
                walkInputRef.current.mobileSprint = false;
                setSprintActive(false);
              }
            }}
            onPointerCancel={(e) => {
              if (e.pointerId !== sprintPointerIdRef.current) return;
              sprintPointerIdRef.current = null;
              sprintLockedRef.current = false;
              walkInputRef.current.mobileSprint = false;
              setSprintActive(false);
            }}
            className={`flex h-[68px] w-[68px] touch-none select-none flex-col items-center justify-center gap-1 rounded-2xl border-2 text-xs font-bold shadow-[0_12px_30px_rgba(2,6,23,0.55)] transition-colors duration-100 ${
              sprintActive
                ? 'border-amber-300 bg-amber-500/85 text-slate-950'
                : 'border-white/25 bg-[#090e1a]/88 text-amber-200 active:bg-amber-500/40'
            }`}
          >
            <Zap className={`h-5 w-5 ${sprintActive ? 'fill-slate-950 text-slate-950' : 'text-amber-400'}`} />
            <span>วิ่ง</span>
          </button>

          {/* Jump Button */}
          <button
            type="button"
            aria-label="กระโดด"
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              e.currentTarget.setPointerCapture(e.pointerId);
              setJumpPressed(true);
              walkInputRef.current.jumpBufferedUntil = performance.now() + 160;
            }}
            onPointerUp={(e) => {
              e.preventDefault();
              setJumpPressed(false);
            }}
            onPointerCancel={() => {
              setJumpPressed(false);
            }}
            className={`flex h-20 w-20 touch-none select-none flex-col items-center justify-center gap-1 rounded-2xl border-2 text-xs font-bold shadow-[0_14px_34px_rgba(2,6,23,0.6)] transition-transform duration-75 ${
              jumpPressed
                ? 'scale-95 border-sky-300 bg-sky-500 text-white'
                : 'border-sky-400/60 bg-[#090e1a]/90 text-sky-200'
            }`}
          >
            <ArrowUp className="h-6 w-6" />
            <span>กระโดด</span>
          </button>
        </div>
      </div>
    </div>
  );
};

