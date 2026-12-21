import React, { useMemo, useState } from 'react';
import {
  RefreshCw,
  FileSpreadsheet,
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  CheckCircle2,
  Clock,
  XCircle,
} from 'lucide-react';
import {
  ACADEMIC_YEARS,
  defaultPencairan,
  defaultTimeline,
  formatRupiah,
  formatShortDateId,
  PKM_SCHEMES,
  Proposal,
  ProposalKind,
  PROPOSAL_STATUSES,
  ProposalStatus,
  RESEARCH_SCHEMES,
  STIKES_PRODI_LIST,
  UserProfile,
} from '../types/portal';
import { StatusLabel, getProposalStatusTone } from './StatusLabel';
import { Modal } from './Modal';
import { exportRowsToExcel } from '../lib/exportExcel';

interface ProposalViewProps {
  kind: ProposalKind;
  profile: UserProfile;
  items: Proposal[];
  refreshing: boolean;
  onRefresh: () => Promise<void>;
  onCreate: (data: Omit<Proposal, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onUpdate: (
    id: string,
    data: Omit<Proposal, 'id' | 'ownerId' | 'kind' | 'createdAt' | 'updatedAt'>,
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const PAGE_SIZE = 8;

export function ProposalView({
  kind,
  profile,
  items,
  refreshing,
  onRefresh,
  onCreate,
  onUpdate,
  onDelete,
}: ProposalViewProps) {
  const isPenelitian = kind === 'penelitian';
  const title = isPenelitian ? 'Data Penelitian' : 'Data Pengabdian';
  const subtitle = isPenelitian
    ? 'Penelitian yang Anda ajukan'
    : 'Pengabdian yang Anda ajukan';
  const createLabel = isPenelitian ? 'Buat Penelitian' : 'Buat Pengabdian';
  const schemes = isPenelitian ? RESEARCH_SCHEMES : PKM_SCHEMES;

  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [semesterFilter, setSemesterFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Proposal | null>(null);
  const [viewing, setViewing] = useState<Proposal | null>(null);
  const [saving, setSaving] = useState(false);

  const emptyForm = () => ({
    judul: '',
    ketua: profile.displayName || '',
    nidn: profile.nidn || '',
    prodi: (profile.prodi || STIKES_PRODI_LIST[0]) as string,
    tahun: ACADEMIC_YEARS[0] as string,
    semester: 'Ganjil' as 'Ganjil' | 'Genap',
    jenis: schemes[0] as string,
    status: 'Waiting' as ProposalStatus,
    tanggalPengajuan: formatShortDateId(new Date()),
    abstrak: '',
    anggaran: 10000000,
    hasPublikasi: false,
    isCairSelesai: false,
    hasKontrak: false,
  });

  const [form, setForm] = useState(emptyForm);

  const metrics = useMemo(() => {
    return [
      { key: 'ALL', label: 'Total', count: items.length, tone: 'text-slate-900' },
      {
        key: 'Approved DPPM',
        label: 'Approved DPPM',
        count: items.filter((i) => i.status === 'Approved DPPM').length,
        tone: 'text-emerald-700',
      },
      {
        key: 'Rejected DPPM',
        label: 'Rejected DPPM',
        count: items.filter((i) => i.status === 'Rejected DPPM').length,
        tone: 'text-red-700',
      },
      {
        key: 'Waiting',
        label: 'Waiting',
        count: items.filter((i) => i.status === 'Waiting').length,
        tone: 'text-blue-700',
      },
      {
        key: 'Revision',
        label: 'Revision',
        count: items.filter((i) => i.status === 'Revision').length,
        tone: 'text-amber-700',
      },
      {
        key: 'Revised',
        label: 'Revised',
        count: items.filter((i) => i.status === 'Revised').length,
        tone: 'text-[#0F2942]',
      },
    ];
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items
      .filter((item) => {
        if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
        if (semesterFilter !== 'ALL' && item.semester !== semesterFilter) return false;
        if (
          q &&
          !(
            item.judul.toLowerCase().includes(q) ||
            item.ketua.toLowerCase().includes(q) ||
            item.nidn.toLowerCase().includes(q) ||
            item.prodi.toLowerCase().includes(q)
          )
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const cmp = a.judul.localeCompare(b.judul, 'id');
        return sortAsc ? cmp : -cmp;
      });
  }, [items, statusFilter, semesterFilter, search, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const startIdx = filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endIdx = Math.min(safePage * PAGE_SIZE, filtered.length);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm());
    setFormOpen(true);
  };

  const openEdit = (item: Proposal) => {
    setEditing(item);
    setForm({
      judul: item.judul,
      ketua: item.ketua,
      nidn: item.nidn,
      prodi: item.prodi,
      tahun: item.tahun,
      semester: item.semester,
      jenis: item.jenis,
      status: item.status,
      tanggalPengajuan: item.tanggalPengajuan,
      abstrak: item.abstrak,
      anggaran: item.anggaran,
      hasPublikasi: item.hasPublikasi,
      isCairSelesai: item.isCairSelesai,
      hasKontrak: item.hasKontrak,
    });
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        anggaran: Number(form.anggaran) || 0,
        timeline: defaultTimeline(form.status, form.tanggalPengajuan),
        pencairan: defaultPencairan(form.status),
      };
      if (editing) {
        await onUpdate(editing.id, payload);
      } else {
        await onCreate({ kind, ...payload });
      }
      setFormOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleExport = () => {
    exportRowsToExcel(
      filtered.map((item, idx) => ({
        No: idx + 1,
        [isPenelitian ? 'Judul Penelitian' : 'Judul Pengabdian']: item.judul,
        Ketua: item.ketua,
        NIDN: item.nidn,
        Prodi: item.prodi,
        Tahun: item.tahun,
        Semester: item.semester,
        Jenis: item.jenis,
        Status: item.status,
        Anggaran: item.anggaran,
        Tanggal_Pengajuan: item.tanggalPengajuan,
      })),
      title,
      `RISET_STIKES_Andalusia_${kind}_${new Date().toISOString().slice(0, 10)}.xlsx`,
    );
  };

  return (
    <div className="space-y-5">
      {/* Header & Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">{title}</h2>
          <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            title="Muat ulang data"
            aria-label="Muat ulang data"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Export Excel
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#163A5F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {createLabel}
          </button>
        </div>
      </div>

      {/* 6 Status Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {metrics.map((m) => {
          const active = statusFilter === m.key;
          return (
            <button
              key={m.key}
              type="button"
              onClick={() => {
                setStatusFilter(m.key);
                setPage(1);
              }}
              className={`text-left rounded-xl border p-4 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#EEF4FA] border-[#0F2942]'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className={`text-2xl font-bold font-mono tabular-nums ${m.tone}`}>
                {m.count}
              </div>
              <div className="text-xs font-medium text-slate-600 mt-1 truncate">
                {m.label}
              </div>
            </button>
          );
        })}
      </div>

      {/* Table Container */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari judul, nama ketua, NIDN, atau prodi..."
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={semesterFilter}
              onChange={(e) => {
                setSemesterFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter semester"
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
            >
              <option value="ALL">Semua Semester</option>
              <option value="Ganjil">Ganjil</option>
              <option value="Genap">Genap</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter status"
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
            >
              <option value="ALL">Semua Status</option>
              {PROPOSAL_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 w-12">No</th>
                <th className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() => setSortAsc((v) => !v)}
                    className="inline-flex items-center gap-1.5 hover:text-slate-900 cursor-pointer"
                  >
                    {isPenelitian ? 'Judul Penelitian' : 'Judul Pengabdian'}
                    <ArrowUpDown className="w-3.5 h-3.5" />
                  </button>
                </th>
                <th className="py-3 px-4">Ketua</th>
                <th className="py-3 px-4">Prodi</th>
                <th className="py-3 px-4 whitespace-nowrap">Tahun</th>
                <th className="py-3 px-4 whitespace-nowrap">Semester</th>
                <th className="py-3 px-4">Jenis</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {pageItems.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-14 px-4 text-center">
                    <FileText className="w-9 h-9 text-slate-300 mx-auto mb-2.5" />
                    <div className="text-sm font-medium text-slate-700">
                      Belum ada data {isPenelitian ? 'penelitian' : 'pengabdian'}
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Klik tombol “{createLabel}” untuk menambahkan usulan baru.
                    </p>
                  </td>
                </tr>
              ) : (
                pageItems.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-500">
                      {startIdx + idx}
                    </td>
                    <td className="py-3 px-4 max-w-[300px]">
                      <div className="font-semibold text-slate-900 leading-snug line-clamp-2">
                        {item.judul}
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-medium text-slate-800">{item.ketua}</div>
                      <div className="text-[11px] font-mono tabular-nums text-slate-500">
                        NIDN: {item.nidn || '-'}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-700 whitespace-nowrap">{item.prodi}</td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {item.tahun}
                    </td>
                    <td className="py-3 px-4 text-slate-700 whitespace-nowrap">{item.semester}</td>
                    <td className="py-3 px-4 text-slate-700 whitespace-nowrap">{item.jenis}</td>
                    <td className="py-3 px-4">
                      <StatusLabel label={item.status} tone={getProposalStatusTone(item.status)} />
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setViewing(item)}
                          title="Lihat detail"
                          aria-label="Lihat detail"
                          className="p-1.5 rounded-md text-[#0F2942] hover:bg-[#EEF4FA] cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          title="Edit usulan"
                          aria-label="Edit usulan"
                          className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            void onDelete(item.id);
                          }}
                          title="Hapus usulan"
                          aria-label="Hapus usulan"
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

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-slate-200 flex items-center justify-between gap-3 text-xs text-slate-600">
          <div className="font-mono tabular-nums">
            {startIdx}-{endIdx} dari {filtered.length} data
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              aria-label="Halaman sebelumnya"
              className="p-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 font-mono tabular-nums font-medium">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
              aria-label="Halaman berikutnya"
              className="p-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Form Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={
          editing
            ? `Edit Usulan ${isPenelitian ? 'Penelitian' : 'Pengabdian'}`
            : createLabel
        }
        subtitle="Lengkapi informasi usulan untuk disimpan pada portal STIKES Andalusia"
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
              form="proposal-form"
              disabled={saving}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#163A5F] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Ajukan Usulan'}
            </button>
          </>
        }
      >
        <form id="proposal-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {isPenelitian ? 'Judul Penelitian' : 'Judul Pengabdian'}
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
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Ketua Pengusul
              </label>
              <input
                type="text"
                required
                value={form.ketua}
                onChange={(e) => setForm({ ...form, ketua: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                NIDN
              </label>
              <input
                type="text"
                value={form.nidn}
                onChange={(e) => setForm({ ...form, nidn: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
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
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Jenis / Skema
              </label>
              <select
                value={form.jenis}
                onChange={(e) => setForm({ ...form, jenis: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              >
                {schemes.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tahun Akademik
              </label>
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
                Semester
              </label>
              <select
                value={form.semester}
                onChange={(e) =>
                  setForm({ ...form, semester: e.target.value as 'Ganjil' | 'Genap' })
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              >
                <option value="Ganjil">Ganjil</option>
                <option value="Genap">Genap</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Usulan Dana (IDR)
              </label>
              <input
                type="number"
                min={0}
                step={100000}
                value={form.anggaran}
                onChange={(e) => setForm({ ...form, anggaran: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Status Proses
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as ProposalStatus })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              >
                {PROPOSAL_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Ringkasan / Abstrak
            </label>
            <textarea
              rows={3}
              value={form.abstrak}
              onChange={(e) => setForm({ ...form, abstrak: e.target.value })}
              placeholder="Tuliskan tujuan, metode singkat, dan target luaran..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
            />
          </div>

          <div className="flex flex-wrap gap-5 pt-1 text-xs text-slate-700">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.hasKontrak}
                onChange={(e) => setForm({ ...form, hasKontrak: e.target.checked })}
                className="accent-[#0F2942] rounded"
              />
              Kontrak aktif/selesai
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.hasPublikasi}
                onChange={(e) => setForm({ ...form, hasPublikasi: e.target.checked })}
                className="accent-[#0F2942] rounded"
              />
              Publikasi terisi
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isCairSelesai}
                onChange={(e) => setForm({ ...form, isCairSelesai: e.target.checked })}
                className="accent-[#0F2942] rounded"
              />
              Pencairan dana selesai
            </label>
          </div>
        </form>
      </Modal>

      {/* Detail Modal */}
      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={`Detail ${isPenelitian ? 'Penelitian' : 'Pengabdian'}`}
        subtitle={viewing ? `${viewing.tahun} · ${viewing.semester} · ${viewing.jenis}` : undefined}
        size="lg"
        footer={
          viewing && (
            <>
              <button
                type="button"
                onClick={() => {
                  const current = viewing;
                  setViewing(null);
                  openEdit(current);
                }}
                className="px-4 py-2 text-xs font-semibold text-[#0F2942] bg-[#EEF4FA] rounded-lg hover:bg-[#dce8f4] cursor-pointer"
              >
                Edit Usulan
              </button>
              <button
                type="button"
                onClick={() => setViewing(null)}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#163A5F] cursor-pointer"
              >
                Tutup
              </button>
            </>
          )
        }
      >
        {viewing && (
          <div className="space-y-5">
            <div>
              <div className="mb-2">
                <StatusLabel label={viewing.status} tone={getProposalStatusTone(viewing.status)} />
              </div>
              <h3 className="text-base font-bold text-slate-900 leading-snug">
                {viewing.judul}
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div>
                <div className="text-slate-500">Ketua Pengusul</div>
                <div className="font-semibold text-slate-900 mt-0.5">
                  {viewing.ketua} ({viewing.nidn || '-'})
                </div>
              </div>
              <div>
                <div className="text-slate-500">Program Studi</div>
                <div className="font-semibold text-slate-900 mt-0.5">{viewing.prodi}</div>
              </div>
              <div>
                <div className="text-slate-500">Tanggal Pengajuan</div>
                <div className="font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
                  {viewing.tanggalPengajuan}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Usulan Dana</div>
                <div className="font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
                  {formatRupiah(viewing.anggaran)}
                </div>
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-700 mb-1.5">Abstrak / Ringkasan</div>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                {viewing.abstrak || 'Belum ada ringkasan abstrak yang dicantumkan.'}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-200">
              <div className="text-xs font-semibold text-slate-700 mb-3">Alur Proposal</div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {(
                  [
                    viewing.timeline.pengajuan,
                    viewing.timeline.statusProdi,
                    viewing.timeline.proposal,
                    viewing.timeline.statusDppm,
                    viewing.timeline.laporanAkhir,
                  ] as const
                ).map((st) => (
                  <div
                    key={st.label}
                    className="border border-slate-200 rounded-lg p-2.5 text-center bg-white"
                  >
                    <div className="flex justify-center mb-1">
                      {st.state === 'done' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : st.state === 'rejected' ? (
                        <XCircle className="w-4 h-4 text-red-600" />
                      ) : (
                        <Clock className="w-4 h-4 text-amber-600" />
                      )}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-800">{st.label}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">{st.date || '-'}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
