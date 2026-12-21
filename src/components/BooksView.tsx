import React, { useMemo, useState } from 'react';
import {
  RefreshCw,
  Plus,
  Search,
  BookOpen,
  Eye,
  Pencil,
  Trash2,
  CheckCircle2,
  Clock,
  AlertCircle,
} from 'lucide-react';
import {
  ACADEMIC_YEARS,
  BOOK_CATEGORIES,
  BOOK_STATUS_LIST,
  BookStatus,
  BookSubmission,
  formatShortDateId,
  PUBLISHER_TYPES,
  STIKES_PRODI_LIST,
  UserProfile,
} from '../types/portal';
import { StatusLabel, getBookStatusTone } from './StatusLabel';
import { Modal } from './Modal';

interface BooksViewProps {
  profile: UserProfile;
  items: BookSubmission[];
  refreshing: boolean;
  onRefresh: () => Promise<void>;
  onCreate: (data: Omit<BookSubmission, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onUpdate: (
    id: string,
    data: Omit<BookSubmission, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const BOOK_FLOW: BookStatus[] = [
  'On Process Kaprodi',
  'On Process KPPMF',
  'On Process DPPM',
  'On Process DAU',
  'Selesai DAU',
];

export function BooksView({
  profile,
  items,
  refreshing,
  onRefresh,
  onCreate,
  onUpdate,
  onDelete,
}: BooksViewProps) {
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<BookSubmission | null>(null);
  const [viewing, setViewing] = useState<BookSubmission | null>(null);
  const [saving, setSaving] = useState(false);

  const emptyForm = () => ({
    judul: '',
    kategori: BOOK_CATEGORIES[0] as string,
    jenisPenerbit: PUBLISHER_TYPES[0] as string,
    penerbit: '',
    isbn: '',
    pengusul: profile.displayName || '',
    prodi: (profile.prodi || STIKES_PRODI_LIST[0]) as string,
    tahun: ACADEMIC_YEARS[0] as string,
    tglPengajuan: formatShortDateId(new Date()),
    status: 'On Process Kaprodi' as BookStatus,
    catatanRevisi: '',
  });

  const [form, setForm] = useState(emptyForm);

  // 7 status summary metrics matching documentation
  const metrics = useMemo(
    () => [
      { key: 'ALL', label: 'Total', count: items.length, tone: 'text-slate-900' },
      {
        key: 'On Process Kaprodi',
        label: 'On Process Kaprodi',
        count: items.filter((b) => b.status === 'On Process Kaprodi').length,
        tone: 'text-blue-700',
      },
      {
        key: 'Revision Prodi/KPPMF',
        label: 'Revision Prodi/KPPMF',
        count: items.filter((b) => b.status === 'Revision Prodi/KPPMF').length,
        tone: 'text-amber-700',
      },
      {
        key: 'On Process KPPMF',
        label: 'On Process KPPMF',
        count: items.filter((b) => b.status === 'On Process KPPMF').length,
        tone: 'text-blue-700',
      },
      {
        key: 'On Process DPPM',
        label: 'On Process DPPM',
        count: items.filter((b) => b.status === 'On Process DPPM').length,
        tone: 'text-[#0F2942]',
      },
      {
        key: 'On Process DAU',
        label: 'On Process DAU',
        count: items.filter((b) => b.status === 'On Process DAU').length,
        tone: 'text-[#0F2942]',
      },
      {
        key: 'Selesai DAU',
        label: 'Selesai DAU',
        count: items.filter((b) => b.status === 'Selesai DAU').length,
        tone: 'text-emerald-700',
      },
    ],
    [items],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((b) => {
      if (statusFilter !== 'ALL' && b.status !== statusFilter) return false;
      if (
        q &&
        !(
          b.judul.toLowerCase().includes(q) ||
          b.pengusul.toLowerCase().includes(q) ||
          b.kategori.toLowerCase().includes(q) ||
          b.prodi.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [items, statusFilter, search]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm());
    setFormOpen(true);
  };

  const openEdit = (b: BookSubmission) => {
    setEditing(b);
    setForm({
      judul: b.judul,
      kategori: b.kategori,
      jenisPenerbit: b.jenisPenerbit,
      penerbit: b.penerbit,
      isbn: b.isbn,
      pengusul: b.pengusul,
      prodi: b.prodi,
      tahun: b.tahun,
      tglPengajuan: b.tglPengajuan,
      status: b.status,
      catatanRevisi: b.catatanRevisi,
    });
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await onUpdate(editing.id, form);
      } else {
        await onCreate(form);
      }
      setFormOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const getStepIndex = (status: BookStatus) => {
    if (status === 'Revision Prodi/KPPMF') return 1;
    return BOOK_FLOW.indexOf(status);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Data Buku</h2>
          <p className="text-sm text-slate-500 mt-0.5">Pengajuan buku yang Anda buat</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            aria-label="Muat ulang data buku"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#163A5F] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Ajukan Buku
          </button>
        </div>
      </div>

      {/* 7 Status Summary Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-3">
        {metrics.map((m) => {
          const active = statusFilter === m.key;
          return (
            <button
              key={m.key}
              type="button"
              onClick={() => setStatusFilter(m.key)}
              className={`text-left rounded-xl border p-3.5 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#EEF4FA] border-[#0F2942]'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className={`text-xl font-bold font-mono tabular-nums ${m.tone}`}>
                {m.count}
              </div>
              <div className="text-[11px] font-medium text-slate-600 mt-1 leading-tight">
                {m.label}
              </div>
            </button>
          );
        })}
      </div>

      {/* Books Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul buku, pengusul, kategori, atau prodi..."
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter status buku"
            className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
          >
            <option value="ALL">Semua Status</option>
            {BOOK_STATUS_LIST.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Judul Buku</th>
                <th className="py-3 px-4">Kategori</th>
                <th className="py-3 px-4">Jenis Penerbit</th>
                <th className="py-3 px-4">Pengusul</th>
                <th className="py-3 px-4">Prodi</th>
                <th className="py-3 px-4 whitespace-nowrap">Tahun</th>
                <th className="py-3 px-4 whitespace-nowrap">Tgl Pengajuan</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-14 px-4 text-center">
                    <BookOpen className="w-9 h-9 text-slate-300 mx-auto mb-2.5" />
                    <div className="text-sm font-medium text-slate-700">
                      Belum ada data buku
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Klik tombol “Ajukan Buku” untuk memulai proses verifikasi karya buku Anda.
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 max-w-[260px]">
                      <div className="font-semibold text-slate-900 leading-snug line-clamp-2">
                        {b.judul}
                      </div>
                      {(b.penerbit || b.isbn) && (
                        <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                          {[b.penerbit, b.isbn && `ISBN ${b.isbn}`].filter(Boolean).join(' · ')}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-700 whitespace-nowrap">{b.kategori}</td>
                    <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                      {b.jenisPenerbit}
                    </td>
                    <td className="py-3 px-4 text-slate-800 whitespace-nowrap">{b.pengusul}</td>
                    <td className="py-3 px-4 text-slate-700 whitespace-nowrap">{b.prodi}</td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {b.tahun}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                      {b.tglPengajuan}
                    </td>
                    <td className="py-3 px-4">
                      <StatusLabel label={b.status} tone={getBookStatusTone(b.status)} />
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setViewing(b)}
                          title="Lihat detail"
                          aria-label="Lihat detail buku"
                          className="p-1.5 rounded-md text-[#0F2942] hover:bg-[#EEF4FA] cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(b)}
                          title="Edit buku"
                          aria-label="Edit buku"
                          className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            void onDelete(b.id);
                          }}
                          title="Hapus buku"
                          aria-label="Hapus buku"
                          className="p-1.5 rounded-md text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Form Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit Pengajuan Buku' : 'Ajukan Buku Baru'}
        subtitle="Isi detail naskah buku untuk verifikasi berjenjang Kaprodi, KPPMF, DPPM, dan DAU"
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              form="book-form"
              disabled={saving}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#163A5F] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Kirim Pengajuan'}
            </button>
          </>
        }
      >
        <form id="book-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Judul Buku
            </label>
            <input
              type="text"
              required
              minLength={3}
              value={form.judul}
              onChange={(e) => setForm({ ...form, judul: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
              <select
                value={form.kategori}
                onChange={(e) => setForm({ ...form, kategori: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              >
                {BOOK_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Jenis Penerbit
              </label>
              <select
                value={form.jenisPenerbit}
                onChange={(e) => setForm({ ...form, jenisPenerbit: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              >
                {PUBLISHER_TYPES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Penerbit
              </label>
              <input
                type="text"
                value={form.penerbit}
                onChange={(e) => setForm({ ...form, penerbit: e.target.value })}
                placeholder="Andalusia Medika Press"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">ISBN</label>
              <input
                type="text"
                value={form.isbn}
                onChange={(e) => setForm({ ...form, isbn: e.target.value })}
                placeholder="978-623-xxxx-xx-x"
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Pengusul</label>
              <input
                type="text"
                required
                value={form.pengusul}
                onChange={(e) => setForm({ ...form, pengusul: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Program Studi
              </label>
              <select
                value={form.prodi}
                onChange={(e) => setForm({ ...form, prodi: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              >
                {STIKES_PRODI_LIST.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tahun</label>
              <select
                value={form.tahun}
                onChange={(e) => setForm({ ...form, tahun: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              >
                {ACADEMIC_YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Status Verifikasi
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as BookStatus })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              >
                {BOOK_STATUS_LIST.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Catatan Revisi / Keterangan
            </label>
            <textarea
              rows={2}
              value={form.catatanRevisi}
              onChange={(e) => setForm({ ...form, catatanRevisi: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
            />
          </div>
        </form>
      </Modal>

      {/* Detail Modal */}
      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title="Detail Pengajuan Buku"
        subtitle={viewing ? `${viewing.kategori} · ${viewing.tahun}` : undefined}
        size="lg"
      >
        {viewing && (
          <div className="space-y-5">
            <div>
              <StatusLabel label={viewing.status} tone={getBookStatusTone(viewing.status)} />
              <h3 className="text-base font-bold text-slate-900 mt-2">{viewing.judul}</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div>
                <div className="text-slate-500">Pengusul</div>
                <div className="font-semibold text-slate-900 mt-0.5">{viewing.pengusul}</div>
              </div>
              <div>
                <div className="text-slate-500">Program Studi</div>
                <div className="font-semibold text-slate-900 mt-0.5">{viewing.prodi}</div>
              </div>
              <div>
                <div className="text-slate-500">Penerbit</div>
                <div className="font-semibold text-slate-900 mt-0.5">
                  {viewing.penerbit || '-'} ({viewing.jenisPenerbit})
                </div>
              </div>
              <div>
                <div className="text-slate-500">ISBN</div>
                <div className="font-mono font-semibold text-slate-900 mt-0.5">
                  {viewing.isbn || '-'}
                </div>
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-700 mb-3">
                Tahapan Verifikasi Berjenjang
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {BOOK_FLOW.map((step, idx) => {
                  const currentIdx = getStepIndex(viewing.status);
                  const isRevision = viewing.status === 'Revision Prodi/KPPMF' && idx === 1;
                  const done = idx < currentIdx || viewing.status === 'Selesai DAU';
                  const active = idx === currentIdx && viewing.status !== 'Selesai DAU';
                  return (
                    <div
                      key={step}
                      className={`border rounded-lg p-2.5 text-center ${
                        done
                          ? 'bg-emerald-50 border-emerald-200'
                          : isRevision
                            ? 'bg-amber-50 border-amber-200'
                            : active
                              ? 'bg-blue-50 border-blue-200'
                              : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex justify-center mb-1">
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : isRevision ? (
                          <AlertCircle className="w-4 h-4 text-amber-600" />
                        ) : (
                          <Clock className={`w-4 h-4 ${active ? 'text-blue-600' : 'text-slate-300'}`} />
                        )}
                      </div>
                      <div className="text-[11px] font-semibold text-slate-800 leading-tight">
                        {step.replace('On Process ', '')}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {viewing.catatanRevisi && (
              <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                <div className="font-semibold mb-1">Catatan Verifikasi</div>
                <p>{viewing.catatanRevisi}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
