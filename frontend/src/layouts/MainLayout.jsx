import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { CheckCircle2, AlertTriangle, Info } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { useApp } from '../context/AppContext';

export default function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { toast } = useApp();

  return (
    <div className="flex min-h-screen w-full overflow-x-hidden bg-[#050811] text-slate-100">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar onOpenSidebar={() => setSidebarOpen(true)} />

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>

        <footer className="border-t border-slate-800/70 px-4 py-5 text-xs text-slate-500 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
            <p>
              <span className="font-semibold text-slate-300">Krikbuzz Live</span> · AI-Powered Cricket
              Match Centre (India AI Open Round 2 Prototype)
            </p>
            <p className="text-slate-500">
              All scores, commentary, and stats shown are simulated demo data.
            </p>
          </div>
        </footer>
      </div>

      {/* Global Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-2.5 rounded-xl border border-slate-700/80 bg-[#0d1426]/95 px-4 py-3 text-xs font-medium text-white shadow-2xl backdrop-blur-md"
        >
          {toast.type === 'success' && (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00e676]" />
          )}
          {toast.type === 'warn' && (
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
          )}
          {toast.type === 'info' && <Info className="h-4 w-4 shrink-0 text-sky-400" />}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
