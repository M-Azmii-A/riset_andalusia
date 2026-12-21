import { ShieldCheck, BookOpen, Users, FileCheck2, AlertCircle } from 'lucide-react';
import { BrandEmblem } from './BrandEmblem';

interface LoginViewProps {
  onSignIn: () => Promise<void>;
  loading: boolean;
  error: string | null;
}

export function LoginView({ onSignIn, loading, error }: LoginViewProps) {
  return (
    <div className="min-h-screen bg-[#F4F6F9] flex flex-col lg:flex-row">
      {/* Left institutional panel */}
      <div className="lg:w-[54%] bg-[#0F2942] text-white relative overflow-hidden flex flex-col justify-between p-8 sm:p-12 lg:p-16">
        <svg
          className="absolute inset-0 w-full h-full opacity-[0.07] pointer-events-none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <pattern id="grid-andalusia" width="48" height="48" patternUnits="userSpaceOnUse">
              <path d="M 48 0 L 0 0 0 48" fill="none" stroke="white" strokeWidth="1" />
              <circle cx="24" cy="24" r="2" fill="#F5B800" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid-andalusia)" />
        </svg>

        <div className="relative z-10 flex items-center gap-3.5">
          <BrandEmblem size={44} />
          <div>
            <div className="text-lg font-bold tracking-tight leading-tight text-white">
              RISET STIKES Andalusia
            </div>
            <div className="text-xs text-slate-300 mt-0.5">
              Lembaga Penelitian dan Pengabdian kepada Masyarakat
            </div>
          </div>
        </div>

        <div className="relative z-10 my-10 lg:my-0 max-w-xl">
          <h1
            className="text-3xl sm:text-4xl font-bold leading-tight text-white tracking-tight"
            style={{ textWrap: 'balance' }}
          >
            Sistem Informasi Terpadu Tridharma Perguruan Tinggi
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed mt-4">
            Kelola usulan Penelitian, Pengabdian kepada Masyarakat, pengajuan Buku, proses Review Proposal, repositori Publikasi, Rekognisi & HKI, serta layanan Tiket Keluhan dalam satu portal resmi STIKES Andalusia.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
            <div className="bg-white/5 border border-white/10 rounded-lg p-4">
              <FileCheck2 className="w-5 h-5 text-[#F5B800] mb-2" />
              <div className="text-sm font-semibold text-white">Alur Verifikasi Transparan</div>
              <div className="text-xs text-slate-300 mt-1">
                Pantau progres Prodi, KPPMF, DPPM, dan DAU hingga pencairan selesai.
              </div>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-lg p-4">
              <BookOpen className="w-5 h-5 text-[#F5B800] mb-2" />
              <div className="text-sm font-semibold text-white">Repositori & Ekspor Excel</div>
              <div className="text-xs text-slate-300 mt-1">
                Arsip publikasi ilmiah, buku ajar, HKI, dan ekspor laporan langsung ke .xlsx.
              </div>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-lg p-4">
              <Users className="w-5 h-5 text-[#F5B800] mb-2" />
              <div className="text-sm font-semibold text-white">Review Proposal Terstruktur</div>
              <div className="text-xs text-slate-300 mt-1">
                Rubrik penilaian substansi, metodologi, dan luaran bagi tim reviewer.
              </div>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-lg p-4">
              <ShieldCheck className="w-5 h-5 text-[#F5B800] mb-2" />
              <div className="text-sm font-semibold text-white">Keamanan Akun & Tiket</div>
              <div className="text-xs text-slate-300 mt-1">
                Proteksi data akademik pribadi dosen dan layanan bantuan terintegrasi.
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-slate-400">
          © 2026 STIKES Andalusia · Portal Resmi LPPM / DPPM
        </div>
      </div>

      {/* Right login card */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-16">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-900">Masuk ke Portal Dosen</h2>
            <p className="text-sm text-slate-600 mt-1.5">
              Gunakan akun Google institusi atau akun terdaftar Anda untuk mengakses seluruh layanan RISET STIKES Andalusia.
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 p-3.5 mb-5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="button"
            onClick={onSignIn}
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-3 px-4 py-3 rounded-lg bg-[#0F2942] hover:bg-[#163A5F] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0F2942]"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#FFFFFF"
                d="M21.35 11.1H12v2.98h5.36c-.23 1.24-.94 2.29-2 3v2.49h3.23c1.89-1.74 2.98-4.3 2.98-7.35 0-.71-.06-1.39-.22-1.12z"
                opacity="0.95"
              />
              <path
                fill="#F5B800"
                d="M12 22c2.7 0 4.96-.9 6.61-2.43l-3.23-2.49c-.9.6-2.04.96-3.38.96-2.6 0-4.8-1.76-5.59-4.12H3.07v2.58C4.71 19.76 8.09 22 12 22z"
              />
              <path
                fill="#E2E8F0"
                d="M6.41 13.92A6.01 6.01 0 0 1 6.1 12c0-.67.12-1.32.31-1.92V7.5H3.07A9.99 9.99 0 0 0 2 12c0 1.61.39 3.14 1.07 4.5l3.34-2.58z"
              />
              <path
                fill="#FFFFFF"
                d="M12 5.96c1.47 0 2.79.5 3.83 1.5l2.87-2.87C16.95 2.99 14.7 2 12 2 8.09 2 4.71 4.24 3.07 7.5l3.34 2.58C7.2 7.72 9.4 5.96 12 5.96z"
              />
            </svg>
            {loading ? 'Menghubungkan...' : 'Masuk dengan Akun Google'}
          </button>

          <div className="mt-6 pt-5 border-t border-slate-200 text-xs text-slate-500 leading-relaxed">
            Tahun Akademik aktif: <span className="font-mono font-medium text-slate-700 tabular-nums">Ganjil 2026/2027</span>
            <br />
            Data usulan, publikasi, dan tiket Anda tersimpan secara privat dan terenkripsi pada layanan cloud institusi.
          </div>
        </div>
      </div>
    </div>
  );
}
