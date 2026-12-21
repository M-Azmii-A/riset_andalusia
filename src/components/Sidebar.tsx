import { useState } from 'react';
import {
  LayoutDashboard,
  FileText,
  ChevronDown,
  FlaskConical,
  HandHeart,
  BookOpen,
  ClipboardCheck,
  Newspaper,
  Award,
  MessageSquareWarning,
  LogOut,
  X,
} from 'lucide-react';
import { BrandEmblem } from './BrandEmblem';
import { NavPage } from '../types/portal';

interface SidebarProps {
  activePage: NavPage;
  onSelectPage: (page: NavPage) => void;
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSignOut: () => void;
  counts: {
    reviewAktif: number;
    tiketAktif: number;
  };
}

export function Sidebar({
  activePage,
  onSelectPage,
  collapsed,
  mobileOpen,
  onCloseMobile,
  onSignOut,
  counts,
}: SidebarProps) {
  const isPengajuanActive =
    activePage === 'penelitian' || activePage === 'pengabdian' || activePage === 'buku';
  const [pengajuanOpen, setPengajuanOpen] = useState(true);

  const handleNav = (page: NavPage) => {
    onSelectPage(page);
    onCloseMobile();
  };

  const navItemClass = (active: boolean) =>
    `w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B800] ${
      active
        ? 'bg-[#F5B800] text-[#0F2942] font-semibold'
        : 'text-slate-200 hover:bg-white/10 hover:text-white'
    }`;

  const renderContent = (isMobileDrawer: boolean) => {
    const narrow = collapsed && !isMobileDrawer;

    return (
      <div className="h-full flex flex-col bg-[#0F2942] text-white border-r border-[#1E3A5F]">
        {/* Brand lockup */}
        <div
          className={`h-16 flex items-center ${narrow ? 'justify-center px-2' : 'justify-between px-4'} border-b border-white/10 shrink-0`}
        >
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className="flex items-center gap-3 min-w-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B800] rounded-lg"
          >
            <BrandEmblem size={34} className="shrink-0" />
            {!narrow && (
              <div className="text-left min-w-0">
                <div className="text-sm font-bold tracking-tight text-white truncate">
                  RISET
                </div>
                <div className="text-[11px] text-slate-300 truncate leading-tight">
                  STIKES Andalusia
                </div>
              </div>
            )}
          </button>
          {isMobileDrawer && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Tutup navigasi"
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation list */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Navigasi utama">
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className={navItemClass(activePage === 'dashboard')}
            title={narrow ? 'Dashboard' : undefined}
          >
            <LayoutDashboard className="w-4 h-4 shrink-0" />
            {!narrow && <span>Dashboard</span>}
          </button>

          {/* Pengajuan Dropdown */}
          <div>
            <button
              type="button"
              onClick={() => {
                if (narrow) {
                  handleNav('penelitian');
                } else {
                  setPengajuanOpen((v) => !v);
                }
              }}
              aria-expanded={!narrow && pengajuanOpen}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B800] ${
                isPengajuanActive && (narrow || !pengajuanOpen)
                  ? 'bg-[#F5B800] text-[#0F2942] font-semibold'
                  : 'text-slate-200 hover:bg-white/10 hover:text-white'
              }`}
              title={narrow ? 'Pengajuan' : undefined}
            >
              <span className="flex items-center gap-3 min-w-0">
                <FileText className="w-4 h-4 shrink-0" />
                {!narrow && <span>Pengajuan</span>}
              </span>
              {!narrow && (
                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
                    pengajuanOpen ? 'rotate-180' : ''
                  }`}
                />
              )}
            </button>

            {!narrow && pengajuanOpen && (
              <div className="mt-1 ml-4 pl-3 border-l border-white/15 space-y-1">
                <button
                  type="button"
                  onClick={() => handleNav('penelitian')}
                  className={navItemClass(activePage === 'penelitian')}
                >
                  <FlaskConical className="w-4 h-4 shrink-0" />
                  <span>Penelitian</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('pengabdian')}
                  className={navItemClass(activePage === 'pengabdian')}
                >
                  <HandHeart className="w-4 h-4 shrink-0" />
                  <span>Pengabdian</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('buku')}
                  className={navItemClass(activePage === 'buku')}
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>Buku</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleNav('review')}
            className={navItemClass(activePage === 'review')}
            title={narrow ? 'Review Proposal' : undefined}
          >
            <ClipboardCheck className="w-4 h-4 shrink-0" />
            {!narrow && (
              <span className="flex-1 flex items-center justify-between gap-2 min-w-0">
                <span className="truncate">Review Proposal</span>
                {counts.reviewAktif > 0 && (
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      activePage === 'review' ? 'text-[#0F2942]' : 'text-[#F5B800]'
                    }`}
                  >
                    {counts.reviewAktif}
                  </span>
                )}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleNav('publikasi')}
            className={navItemClass(activePage === 'publikasi')}
            title={narrow ? 'Publikasi Terdahulu' : undefined}
          >
            <Newspaper className="w-4 h-4 shrink-0" />
            {!narrow && <span>Publikasi Terdahulu</span>}
          </button>

          <button
            type="button"
            onClick={() => handleNav('rekognisi')}
            className={navItemClass(activePage === 'rekognisi')}
            title={narrow ? 'Rekognisi' : undefined}
          >
            <Award className="w-4 h-4 shrink-0" />
            {!narrow && <span>Rekognisi</span>}
          </button>

          <button
            type="button"
            onClick={() => handleNav('tiket')}
            className={navItemClass(activePage === 'tiket')}
            title={narrow ? 'Tiket Keluhan' : undefined}
          >
            <MessageSquareWarning className="w-4 h-4 shrink-0" />
            {!narrow && (
              <span className="flex-1 flex items-center justify-between gap-2 min-w-0">
                <span className="truncate">Tiket Keluhan</span>
                {counts.tiketAktif > 0 && (
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      activePage === 'tiket' ? 'text-[#0F2942]' : 'text-[#F5B800]'
                    }`}
                  >
                    {counts.tiketAktif}
                  </span>
                )}
              </span>
            )}
          </button>
        </nav>

        {/* Bottom sign out */}
        <div className="px-3 py-3 border-t border-white/10 shrink-0">
          <button
            type="button"
            onClick={onSignOut}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-200 hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B800]"
            title={narrow ? 'Keluar' : undefined}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!narrow && <span>Keluar</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-[width] duration-150 ${
          collapsed ? 'w-[72px]' : 'w-[256px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderContent(false)}</div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#091B2D]/60"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-[268px] max-w-[85vw] h-full z-10">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
