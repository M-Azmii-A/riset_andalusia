import { useEffect, useRef, useState } from 'react';
import { PanelLeft, ShieldCheck, User, LogOut, ChevronDown, CalendarClock } from 'lucide-react';
import { NavPage, UserProfile } from '../types/portal';

interface TopBarProps {
  activePage: NavPage;
  profile: UserProfile;
  photoUrl?: string | null;
  onToggleSidebar: () => void;
  onOpenProfileModal: (tab: 'profil' | 'keamanan') => void;
  onSignOut: () => void;
}

const pageTitles: Record<NavPage, { title: string; breadcrumb: string }> = {
  dashboard: { title: 'Dashboard', breadcrumb: 'Beranda' },
  penelitian: { title: 'Data Penelitian', breadcrumb: 'Dashboard > Penelitian' },
  pengabdian: { title: 'Data Pengabdian', breadcrumb: 'Dashboard > Pengabdian' },
  buku: { title: 'Data Buku', breadcrumb: 'Dashboard > Buku' },
  review: { title: 'Review Proposal', breadcrumb: 'Dashboard > Review' },
  publikasi: { title: 'Jurnal & Publikasi', breadcrumb: 'Dashboard > Publikasi' },
  rekognisi: { title: 'Rekognisi, Buku & HKI', breadcrumb: 'Dashboard > Rekognisi' },
  tiket: { title: 'Tiket Keluhan', breadcrumb: 'Dashboard > Tiket' },
};

function getInitials(name: string): string {
  const cleaned = name
    .replace(/^(Dr\.|Ns\.|Bdn\.|apt\.|Prof\.)\s*/gi, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'DS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function TopBar({
  activePage,
  profile,
  photoUrl,
  onToggleSidebar,
  onOpenProfileModal,
  onSignOut,
}: TopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const info = pageTitles[activePage];

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  return (
    <div className="sticky top-0 z-30 shrink-0">
      {/* Top Notification Bar (Yellow) */}
      <div className="bg-[#FEF3C7] border-b border-[#F5B800]/60 px-4 sm:px-6 py-1.5">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-[#713F12]">
          <div className="flex items-center gap-2 min-w-0">
            <CalendarClock className="w-3.5 h-3.5 shrink-0 text-[#92400E]" />
            <span className="font-semibold whitespace-nowrap">Jadwal Periode TA 2026/2027 (Ganjil):</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 tabular-nums font-medium">
            <span>Penelitian: Dibuka s.d. 30 Nov 2026</span>
            <span aria-hidden="true" className="text-[#D97706]">·</span>
            <span>Pengabdian: Dibuka s.d. 30 Nov 2026</span>
            <span aria-hidden="true" className="text-[#D97706] hidden sm:inline">·</span>
            <span className="hidden sm:inline">Proposal: Ditutup 15 Des 2026</span>
            <span aria-hidden="true" className="text-[#D97706] hidden md:inline">·</span>
            <span className="hidden md:inline">Lap. Akhir: 20 Feb 2027</span>
          </div>
        </div>
      </div>

      {/* Main Header Navigation */}
      <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Tampilkan atau ciutkan sidebar"
            className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2942]"
          >
            <PanelLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate leading-tight">
              {info.title}
            </h1>
            {activePage !== 'dashboard' && (
              <div className="text-[11px] text-slate-500 truncate">{info.breadcrumb}</div>
            )}
          </div>
        </div>

        {/* Profile dropdown */}
        <div className="relative shrink-0" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-2.5 pl-2 pr-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2942]"
            aria-expanded={menuOpen}
          >
            {photoUrl ? (
              <img
                src={photoUrl}
                alt={profile.displayName}
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-[#0F2942] text-[#F5B800] text-xs font-bold flex items-center justify-center shrink-0">
                {getInitials(profile.displayName)}
              </div>
            )}
            <div className="hidden sm:block text-left max-w-[190px]">
              <div className="text-xs font-semibold text-slate-900 truncate">
                {profile.displayName}
              </div>
              <div className="text-[11px] text-slate-500 leading-tight">{profile.role}</div>
            </div>
            <ChevronDown className="w-4 h-4 text-slate-500 shrink-0 hidden sm:block" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-50">
              <div className="px-3.5 py-2 border-b border-slate-100 sm:hidden">
                <div className="text-xs font-semibold text-slate-900 truncate">
                  {profile.displayName}
                </div>
                <div className="text-[11px] text-slate-500">{profile.role}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenProfileModal('profil');
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <User className="w-4 h-4 text-slate-500" />
                Profil Akademik Dosen
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenProfileModal('keamanan');
                }}
                className="w-full flex items-center justify-between gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-slate-500" />
                  Keamanan & MFA
                </span>
                <span
                  className={`text-[10px] font-semibold ${
                    profile.mfaEnabled ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {profile.mfaEnabled ? 'Aktif' : 'Nonaktif'}
                </span>
              </button>
              <div className="my-1 border-t border-slate-100" />
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onSignOut();
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Keluar
              </button>
            </div>
          )}
        </div>
      </header>
    </div>
  );
}
