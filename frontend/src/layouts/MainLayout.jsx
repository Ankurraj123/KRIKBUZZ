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
    <div className="flex min-h-screen w-full overflow-x-hidden bg-[#101418] text-[#e6edf3]">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar onOpenSidebar={() => setSidebarOpen(true)} />

        <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>

        <footer className="border-t border-[#26303b] px-4 py-6 text-xs text-[#6b7785] sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
            <p>
              <span className="font-semibold text-[#9aa6b2]">Krikbuzz</span> — Live cricket scores,
              commentary, predictions, and fan discussions.
            </p>
            <p>Demo & simulated matches are labeled clearly inside the app.</p>
          </div>
        </footer>
      </div>

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-2.5 rounded-lg border border-[#34404d] bg-[#1c242c] px-4 py-3 text-xs font-medium text-white shadow-lg"
        >
          {toast.type === 'success' && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#4ade80]" />}
          {toast.type === 'warn' && <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />}
          {toast.type === 'info' && <Info className="h-4 w-4 shrink-0 text-sky-400" />}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
