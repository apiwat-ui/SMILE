import React from 'react';

interface FirestoreErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class FirestoreErrorBoundary extends React.Component<
  { children: React.ReactNode },
  FirestoreErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): FirestoreErrorBoundaryState {
    let displayMsg = 'เกิดข้อผิดพลาดในการเชื่อมต่อระบบบัญชีและข้อมูล';
    try {
      const parsed = JSON.parse(error.message) as { error?: string; operationType?: string };
      if (parsed && typeof parsed.error === 'string') {
        if (parsed.error.includes('Quota exceeded')) {
          displayMsg =
            'โควตาการใช้งานฐานข้อมูลวันนี้เต็มแล้ว กรุณาลองใหม่อีกครั้งในวันถัดไป';
        } else if (parsed.error.includes('Missing or insufficient permissions')) {
          displayMsg = 'สิทธิ์การเข้าถึงข้อมูลไม่ถูกต้อง กรุณาเข้าสู่ระบบด้วย Gmail อีกครั้ง';
        }
      }
    } catch {
      if (error.message) {
        displayMsg = error.message;
      }
    }
    return { hasError: true, message: displayMsg };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-[100dvh] w-screen items-center justify-center bg-slate-950 p-6 text-slate-100">
          <div className="max-w-md rounded-2xl border border-rose-400/40 bg-[#090e1a] p-6 text-center shadow-2xl">
            <h1 className="font-display text-lg font-bold text-white">
              ไม่สามารถดำเนินการข้อมูลบัญชีได้
            </h1>
            <p className="mt-2 text-sm text-slate-300">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-xl border border-sky-400/60 bg-sky-500/20 px-4 py-2 text-sm font-semibold text-sky-200 hover:bg-sky-500/30 hover:text-white"
            >
              โหลดหน้าใหม่
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
