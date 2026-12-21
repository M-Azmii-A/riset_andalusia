import {
  ShieldAlert,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Clock,
  XCircle,
  BookOpen,
  FlaskConical,
  HandHeart,
  Newspaper,
  Award,
  Pencil,
  Database,
} from 'lucide-react';
import {
  BookSubmission,
  NavPage,
  Proposal,
  ProposalTimeline,
  Publication,
  StageState,
  TrackState,
  UserProfile,
} from '../types/portal';

interface DashboardViewProps {
  profile: UserProfile;
  photoUrl?: string | null;
  proposals: Proposal[];
  books: BookSubmission[];
  publications: Publication[];
  onNavigate: (page: NavPage) => void;
  onOpenProfileModal: (tab: 'profil' | 'keamanan') => void;
  onSeedSampleData: () => Promise<void>;
  seeding: boolean;
}

function getInitials(name: string): string {
  const cleaned = name
    .replace(/^(Dr\.|Ns\.|Bdn\.|apt\.|Prof\.)\s*/gi, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'DS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function StageNode({ state }: { state: StageState }) {
  if (state === 'done') {
    return (
      <div className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
        <CheckCircle2 className="w-4 h-4" />
      </div>
    );
  }
  if (state === 'rejected') {
    return (
      <div className="w-7 h-7 rounded-full bg-red-600 text-white flex items-center justify-center shrink-0">
        <XCircle className="w-4 h-4" />
      </div>
    );
  }
  if (state === 'active') {
    return (
      <div className="w-7 h-7 rounded-full bg-[#F5B800] text-[#0F2942] flex items-center justify-center shrink-0">
        <Clock className="w-4 h-4" />
      </div>
    );
  }
  return (
    <div className="w-7 h-7 rounded-full bg-slate-100 border border-slate-300 text-slate-400 flex items-center justify-center shrink-0">
      <Clock className="w-3.5 h-3.5" />
    </div>
  );
}

function TrackStep({ label, state }: { label: string; state: TrackState }) {
  const cls =
    state === 'done'
      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
      : state === 'active'
        ? 'bg-amber-50 border-amber-200 text-amber-900'
        : 'bg-slate-50 border-slate-200 text-slate-500';
  return (
    <span
      className={`inline-flex items-center justify-center gap-1 px-2 py-1 text-[11px] font-semibold rounded border whitespace-nowrap ${cls}`}
    >
      {state === 'done' && <CheckCircle2 className="w-3 h-3 shrink-0" />}
      {label}
    </span>
  );
}

function LatestProposalCard({
  title,
  item,
  emptyText,
  actionLabel,
  onAction,
}: {
  title: string;
  item: Proposal | undefined;
  emptyText: string;
  actionLabel: string;
  onAction: () => void;
}) {
  const stages: (keyof ProposalTimeline)[] = [
    'pengajuan',
    'statusProdi',
    'proposal',
    'statusDppm',
    'laporanAkhir',
  ];

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col">
      <div className="flex items-center justify-between gap-3 pb-3 mb-4 border-b border-slate-100">
        <h3 className="text-sm font-bold text-slate-900">{title}</h3>
        <button
          type="button"
          onClick={onAction}
          className="text-xs font-semibold text-[#163A5F] hover:text-[#0F2942] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          {actionLabel}
        </button>
      </div>

      {!item ? (
        <div className="flex-1 flex flex-col items-center justify-center py-8 text-center">
          <p className="text-sm text-slate-500">{emptyText}</p>
          <button
            type="button"
            onClick={onAction}
            className="mt-3 px-3.5 py-2 text-xs font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#163A5F] cursor-pointer"
          >
            Ajukan Sekarang
          </button>
        </div>
      ) : (
        <div className="space-y-5 flex-1">
          <div>
            <div className="text-xs text-slate-500 mb-1 tabular-nums">
              {item.tahun} · {item.semester} · {item.jenis}
            </div>
            <p className="text-sm font-semibold text-slate-900 leading-snug line-clamp-2">
              {item.judul}
            </p>
          </div>

          {/* 5-stage Proposal Timeline */}
          <div>
            <div className="text-xs font-semibold text-slate-700 mb-3">
              Alur Proposal
            </div>
            <div className="grid grid-cols-5 gap-2">
              {stages.map((key, idx) => {
                const st = item.timeline[key];
                return (
                  <div key={key} className="relative flex flex-col items-center text-center">
                    {idx < stages.length - 1 && (
                      <div
                        className={`hidden sm:block absolute top-3.5 left-[calc(50%+16px)] right-[calc(-50%+16px)] h-px ${
                          st.state === 'done' ? 'bg-emerald-400' : 'bg-slate-200'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <StageNode state={st.state} />
                    <div className="text-[11px] font-semibold text-slate-800 mt-1.5 leading-tight">
                      {st.label}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5 tabular-nums leading-tight">
                      {st.date || '-'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Funding Tracker */}
          <div className="pt-4 border-t border-slate-100">
            <div className="text-xs font-semibold text-slate-700 mb-2.5">
              Pencairan
            </div>
            <div className="space-y-2">
              {(
                [
                  { label: 'Publikasi', track: item.pencairan.publikasi },
                  { label: 'Proposal 1', track: item.pencairan.proposal1 },
                  { label: 'Proposal 2', track: item.pencairan.proposal2 },
                ] as const
              ).map((row) => (
                <div
                  key={row.label}
                  className="flex flex-wrap items-center justify-between gap-2"
                >
                  <span className="text-xs font-medium text-slate-700 w-24 shrink-0">
                    {row.label}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <TrackStep label="DPPM" state={row.track.dppm} />
                    <span className="text-slate-300 text-xs" aria-hidden="true">→</span>
                    <TrackStep label="DAU" state={row.track.dau} />
                    <span className="text-slate-300 text-xs" aria-hidden="true">→</span>
                    <TrackStep label="Cair" state={row.track.cair} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export function DashboardView({
  profile,
  photoUrl,
  proposals,
  books,
  publications,
  onNavigate,
  onOpenProfileModal,
  onSeedSampleData,
  seeding,
}: DashboardViewProps) {
  const penelitian = proposals.filter((p) => p.kind === 'penelitian');
  const pengabdian = proposals.filter((p) => p.kind === 'pengabdian');

  const computeStats = (items: Proposal[], kind: 'Penelitian' | 'Pengabdian') => ({
    submitted: items.length,
    approvedProdi: items.filter((i) => i.timeline.statusProdi.state === 'done').length,
    approvedDppm: items.filter((i) => i.status === 'Approved DPPM').length,
    proposal: items.filter((i) => i.timeline.proposal.state === 'done').length,
    kontrak: items.filter((i) => i.hasKontrak).length,
    lapAkhir: items.filter((i) => i.timeline.laporanAkhir.state === 'done').length,
    publikasiCount: publications.filter((p) => p.jenis === kind).length,
    pencairanSelesai: items.filter((i) => i.isCairSelesai).length,
  });

  const statPenelitian = computeStats(penelitian, 'Penelitian');
  const statPengabdian = computeStats(pengabdian, 'Pengabdian');

  const activeBook = books[0];
  const canOfferSeed =
    !profile.hasSeeded &&
    proposals.length === 0 &&
    books.length === 0 &&
    publications.length === 0;

  return (
    <div className="space-y-6">
      {/* 1. Welcome Banner & Quick Actions */}
      <section className="relative overflow-hidden rounded-xl bg-[#0F2942] text-white p-6 sm:p-8 border border-[#1E3A5F]">
        <svg
          className="absolute right-0 top-0 h-full w-1/2 opacity-[0.12] pointer-events-none"
          viewBox="0 0 400 220"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <circle cx="310" cy="70" r="95" stroke="#F5B800" strokeWidth="1.5" />
          <circle cx="310" cy="70" r="55" stroke="#FFFFFF" strokeWidth="1" strokeDasharray="4 6" />
          <circle cx="195" cy="180" r="68" stroke="#FFFFFF" strokeWidth="1" />
          <path d="M210 110L310 70L360 155L250 180Z" stroke="#F5B800" strokeWidth="1.2" />
          <circle cx="210" cy="110" r="4" fill="#F5B800" />
          <circle cx="310" cy="70" r="5" fill="#F5B800" />
          <circle cx="360" cy="155" r="4" fill="#FFFFFF" />
          <circle cx="250" cy="180" r="4" fill="#FFFFFF" />
        </svg>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl">
            <h2
              className="text-xl sm:text-2xl font-bold tracking-tight text-white"
              style={{ textWrap: 'balance' }}
            >
              Halo, {profile.displayName}!
            </h2>
            <p className="text-sm text-slate-200 mt-1.5 leading-relaxed">
              Selamat datang di Portal RISET STIKES Andalusia. Pantau usulan Tridharma, progres pencairan, publikasi ilmiah, dan layanan bantuan akademik dalam satu tempat.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('penelitian')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#F5B800] hover:bg-[#E0A600] text-[#0F2942] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <FlaskConical className="w-4 h-4 shrink-0" />
              Penelitian
            </button>
            <button
              type="button"
              onClick={() => onNavigate('pengabdian')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#F5B800] hover:bg-[#E0A600] text-[#0F2942] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <HandHeart className="w-4 h-4 shrink-0" />
              Pengabdian
            </button>
            <button
              type="button"
              onClick={() => onNavigate('publikasi')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#F5B800] hover:bg-[#E0A600] text-[#0F2942] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Newspaper className="w-4 h-4 shrink-0" />
              Publikasi
            </button>
            <button
              type="button"
              onClick={() => onNavigate('rekognisi')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#F5B800] hover:bg-[#E0A600] text-[#0F2942] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Award className="w-4 h-4 shrink-0" />
              Rekognisi
            </button>
          </div>
        </div>
      </section>

      {/* Optional one-click sample seed for new users */}
      {canOfferSeed && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#EEF4FA] text-[#0F2942] flex items-center justify-center shrink-0">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Ruang Kerja Masih Kosong
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Anda dapat langsung membuat pengajuan baru atau memuat satu kali 10 data contoh STIKES Andalusia untuk meninjau seluruh alur kerja portal.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onSeedSampleData}
            disabled={seeding}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#163A5F] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {seeding ? 'Memuat Data...' : 'Muat Data Contoh'}
          </button>
        </section>
      )}

      {/* 2. Security Alert (MFA) */}
      {!profile.mfaEnabled ? (
        <section className="bg-[#FFFBEB] border border-[#F5B800]/60 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-semibold text-[#78350F]">
                Rekomendasi Keamanan: Aktifkan Multi-Factor Authentication (MFA)
              </div>
              <p className="text-xs text-[#92400E] mt-0.5">
                Lindungi akun Anda dari phishing, pencurian kata sandi, dan akses tidak sah melalui menu <strong>keamanan</strong> pada avatar profil Anda.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenProfileModal('keamanan')}
            className="px-3.5 py-2 text-xs font-semibold text-[#78350F] bg-[#FEF3C7] border border-[#F5B800] rounded-lg hover:bg-[#FDE68A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Buka Keamanan
          </button>
        </section>
      ) : (
        <section className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
            <div className="text-xs sm:text-sm font-medium text-emerald-900">
              Keamanan akun terjaga: Multi-Factor Authentication (MFA) telah ditandai aktif pada profil Anda.
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenProfileModal('keamanan')}
            className="text-xs font-semibold text-emerald-800 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Kelola
          </button>
        </section>
      )}

      {/* 3. Progress Buku */}
      <section className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-[#EEF4FA] text-[#0F2942] flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-slate-900">Progress Buku</h3>
            <p className="text-xs text-slate-600 mt-0.5 truncate tabular-nums">
              Semester aktif Ganjil · TA 2026/2027 ·{' '}
              {books.length === 0
                ? 'Belum ada pengajuan buku'
                : `${books.length} pengajuan (${activeBook?.status || '-'})`}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('buku')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#163A5F] hover:text-[#0F2942] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          Lihat Detail
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </section>

      {/* 4. Status Usulan Terakhir (2 columns) */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-slate-900">Status Usulan Terakhir</h2>
          <span className="text-xs text-slate-500 tabular-nums">TA 2026/2027</span>
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-stretch">
          <LatestProposalCard
            title="Penelitian"
            item={penelitian[0]}
            emptyText="Belum ada usulan penelitian yang diajukan."
            actionLabel="Kelola Penelitian"
            onAction={() => onNavigate('penelitian')}
          />
          <LatestProposalCard
            title="Pengabdian"
            item={pengabdian[0]}
            emptyText="Belum ada usulan pengabdian kepada masyarakat yang diajukan."
            actionLabel="Kelola Pengabdian"
            onAction={() => onNavigate('pengabdian')}
          />
        </div>
      </div>

      {/* 5. Ringkasan Statistik */}
      <section>
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <h2 className="text-base font-bold text-slate-900">Ringkasan Statistik</h2>
          <div className="text-xs text-slate-600 tabular-nums">
            <span className="font-semibold text-slate-900">{proposals.length} total</span>
            <span aria-hidden="true"> · </span>
            <span>{penelitian.length} penelitian</span>
            <span aria-hidden="true"> · </span>
            <span>{pengabdian.length} pengabdian</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {[
            { label: 'Penelitian', stats: statPenelitian },
            { label: 'Pengabdian', stats: statPengabdian },
          ].map(({ label, stats }) => (
            <div
              key={label}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
                <h3 className="text-sm font-bold text-slate-900">{label}</h3>
                <span className="text-xs font-mono text-slate-500 tabular-nums">
                  {stats.submitted} usulan
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-4">
                {[
                  { name: 'Submitted', value: stats.submitted },
                  { name: 'Approved Prodi', value: stats.approvedProdi },
                  { name: 'Approved DPPM', value: stats.approvedDppm },
                  { name: 'Proposal', value: stats.proposal },
                  { name: 'Kontrak', value: stats.kontrak },
                  { name: 'Lap. Akhir', value: stats.lapAkhir },
                ].map((metric) => (
                  <div key={metric.name} className="bg-slate-50 border border-slate-200/70 rounded-lg px-3.5 py-2.5">
                    <div className="text-xl font-bold text-[#0F2942] font-mono tabular-nums leading-tight">
                      {metric.value}
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">{metric.name}</div>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 tabular-nums">
                <span>
                  Publikasi terisi: <strong className="text-slate-900">{stats.publikasiCount}</strong>
                </span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span>
                  Pencairan selesai: <strong className="text-emerald-700">{stats.pencairanSelesai}</strong>
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Kartu Profil Dosen */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="bg-[#F5B800] px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            {photoUrl ? (
              <img
                src={photoUrl}
                alt={profile.displayName}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-full object-cover border-2 border-white shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-[#0F2942] text-[#F5B800] text-xl font-bold flex items-center justify-center border-2 border-white shrink-0">
                {getInitials(profile.displayName)}
              </div>
            )}
            <div className="min-w-0">
              <h3 className="text-lg font-bold text-[#0F2942] truncate">
                {profile.displayName}
              </h3>
              <div className="text-xs sm:text-sm font-medium text-[#0F2942]/85 mt-0.5">
                Program Studi {profile.prodi} · {profile.role}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenProfileModal('profil')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#163A5F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
            Edit Profil
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-5">
          {[
            { label: 'NIDN', value: profile.nidn || 'Belum diisi', mono: true },
            { label: 'Email', value: profile.email || '-', mono: false },
            { label: 'Phone Number', value: profile.phone || 'Belum diisi', mono: true },
            { label: 'Jabatan Fungsional', value: profile.jabatanFungsional || '-', mono: false },
            { label: 'SK Jabatan Fungsional', value: profile.skJabatan || 'Belum diisi', mono: false },
            { label: 'Prodi', value: profile.prodi || '-', mono: false },
            { label: 'Scholar ID', value: profile.scholarId || 'Belum diisi', mono: true },
          ].map((field) => (
            <div key={field.label} className="min-w-0">
              <div className="text-xs text-slate-500">{field.label}</div>
              <div
                className={`text-sm font-semibold text-slate-900 mt-0.5 break-words ${
                  field.mono ? 'font-mono tabular-nums' : ''
                }`}
              >
                {field.value}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
