import React, { useMemo, useState } from 'react';
import {
  RefreshCw,
  FileSpreadsheet,
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  ExternalLink,
  Newspaper,
  ArrowUpDown,
} from 'lucide-react';
import {
  formatShortDateId,
  Publication,
  PUBLICATION_INDEXES,
  sanitizeUrl,
  UserProfile,
} from '../types/portal';
import { Modal } from './Modal';
import { StatusLabel } from './StatusLabel';
import { exportRowsToExcel } from '../lib/exportExcel';

interface PublicationsViewProps {
  profile: UserProfile;
  items: Publication[];
  refreshing: boolean;
  onRefresh: () => Promise<void>;
  onCreate: (data: Omit<Publication, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onUpdate: (
    id: string,
    data: Omit<Publication, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function PublicationsView({
  profile,
  items,
  refreshing,
  onRefresh,
  onCreate,
  onUpdate,
  onDelete,
}: PublicationsViewProps) {
  const [search, setSearch] = useState('');
  const [jenisFilter, setJenisFilter] = useState<string>('ALL');
  const [sortAsc, setSortAsc] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Publication | null>(null);
  const [viewing, setViewing] = useState<Publication | null>(null);
  const [saving, setSaving] = useState(false);

  const emptyForm = () => ({
    judul: '',
    namaJurnal: '',
    volume: '',
    nomor: '',
    halaman: '',
    tahun: String(new Date().getFullYear()),
    jenis: 'Penelitian' as 'Penelitian' | 'Pengabdian',
    indeksasi: PUBLICATION_INDEXES[2] as string,
    tanggalTerbit: formatShortDateId(new Date()),
    link: '',
    penulis: profile.displayName || '',
    doi: '',
  });

  const [form, setForm] = useState(emptyForm);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items
      .filter((p) => {
        if (jenisFilter !== 'ALL' && p.jenis !== jenisFilter) return false;
        if (
          q &&
          !(
            p.judul.toLowerCase().includes(q) ||
            p.namaJurnal.toLowerCase().includes(q) ||
            p.indeksasi.toLowerCase().includes(q) ||
            p.penulis.toLowerCase().includes(q)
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
  }, [items, search, jenisFilter, sortAsc]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm());
    setFormOpen(true);
  };

  const openEdit = (p: Publication) => {
    setEditing(p);
    setForm({
      judul: p.judul,
      namaJurnal: p.namaJurnal,
      volume: p.volume,
      nomor: p.nomor,
      halaman: p.halaman,
      tahun: p.tahun,
      jenis: p.jenis,
      indeksasi: p.indeksasi,
      tanggalTerbit: p.tanggalTerbit,
      link: p.link,
      penulis: p.penulis,
      doi: p.doi,
    });
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, link: sanitizeUrl(form.link) };
      if (editing) {
        await onUpdate(editing.id, payload);
      } else {
        await onCreate(payload);
      }
      setFormOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleExport = () => {
    exportRowsToExcel(
      filtered.map((p, idx) => ({
        No: idx + 1,
        Judul_Publikasi: p.judul,
        Jurnal_Prosiding: p.namaJurnal,
        Volume: p.volume,
        Nomor: p.nomor,
        Halaman: p.halaman,
        Tahun: p.tahun,
        Jenis: p.jenis,
        Indeksasi: p.indeksasi,
        Tanggal_Terbit: p.tanggalTerbit,
        Penulis: p.penulis,
        DOI: p.doi,
        Link: p.link,
      })),
      'Publikasi',
      `RISET_STIKES_Andalusia_Publikasi_${new Date().toISOString().slice(0, 10)}.xlsx`,
    );
  };

  return (
    <div className="space-y-5">
      {/* Header & Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Jurnal & Publikasi</h2>
          <p className="text-sm text-slate-500 mt-0.5">Kelola publikasi saya</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            aria-label="Muat ulang data publikasi"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Export Excel
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#163A5F] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Tambah Jurnal
          </button>
        </div>
      </div>

      {/* Table Card */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul artikel, nama jurnal, indeksasi, atau penulis..."
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
            />
          </div>
          <select
            value={jenisFilter}
            onChange={(e) => setJenisFilter(e.target.value)}
            aria-label="Filter jenis publikasi"
            className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
          >
            <option value="ALL">Semua Jenis</option>
            <option value="Penelitian">Penelitian</option>
            <option value="Pengabdian">Pengabdian</option>
          </select>
        </div>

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
                    Judul Publikasi
                    <ArrowUpDown className="w-3.5 h-3.5" />
                  </button>
                </th>
                <th className="py-3 px-4 whitespace-nowrap">Jenis</th>
                <th className="py-3 px-4">Indeksasi</th>
                <th className="py-3 px-4 whitespace-nowrap">Tanggal</th>
                <th className="py-3 px-4 text-center whitespace-nowrap">Link</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-14 px-4 text-center">
                    <Newspaper className="w-9 h-9 text-slate-300 mx-auto mb-2.5" />
                    <div className="text-sm font-medium text-slate-700">
                      Belum ada data publikasi ilmiah
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Tambahkan artikel jurnal, prosiding, atau buku ajar melalui tombol “Tambah Jurnal”.
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((p, idx) => {
                  const meta = [
                    p.namaJurnal,
                    p.volume && `Vol. ${p.volume}`,
                    p.nomor && `No. ${p.nomor}`,
                    p.halaman && `Hal. ${p.halaman}`,
                    p.tahun,
                  ]
                    .filter(Boolean)
                    .join(' · ');
                  const safeLink = sanitizeUrl(p.link);

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 font-mono tabular-nums text-slate-500">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-4 max-w-[380px]">
                        <div className="font-semibold text-slate-900 leading-snug line-clamp-2">
                          {p.judul}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                          {meta}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <StatusLabel
                          label={p.jenis}
                          tone={p.jenis === 'Penelitian' ? 'navy' : 'amber'}
                          withIcon={false}
                        />
                      </td>
                      <td className="py-3 px-4">
                        <StatusLabel label={p.indeksasi} tone="green" withIcon={false} />
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                        {p.tanggalTerbit || '-'}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {safeLink ? (
                          <a
                            href={safeLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Buka tautan jurnal"
                            className="inline-flex items-center justify-center p-1.5 rounded-md text-blue-700 hover:bg-blue-50"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        ) : (
                          <span className="text-slate-300">-</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setViewing(p)}
                            title="Lihat detail"
                            aria-label="Lihat detail publikasi"
                            className="p-1.5 rounded-md text-[#0F2942] hover:bg-[#EEF4FA] cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(p)}
                            title="Edit publikasi"
                            aria-label="Edit publikasi"
                            className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100 cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              void onDelete(p.id);
                            }}
                            title="Hapus publikasi"
                            aria-label="Hapus publikasi"
                            className="p-1.5 rounded-md text-red-600 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Form Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit Publikasi' : 'Tambah Jurnal / Publikasi'}
        subtitle="Simpan metadata karya ilmiah pada repositori RISET STIKES Andalusia"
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
              form="pub-form"
              disabled={saving}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#163A5F] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Simpan Publikasi'}
            </button>
          </>
        }
      >
        <form id="pub-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Judul Publikasi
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
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Jurnal / Prosiding / Penerbit
              </label>
              <input
                type="text"
                required
                value={form.namaJurnal}
                onChange={(e) => setForm({ ...form, namaJurnal: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Jenis Sumber Kegiatan
              </label>
              <select
                value={form.jenis}
                onChange={(e) =>
                  setForm({ ...form, jenis: e.target.value as 'Penelitian' | 'Pengabdian' })
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              >
                <option value="Penelitian">Penelitian</option>
                <option value="Pengabdian">Pengabdian</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Indeksasi / Akreditasi
              </label>
              <select
                value={form.indeksasi}
                onChange={(e) => setForm({ ...form, indeksasi: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              >
                {PUBLICATION_INDEXES.map((i) => (
                  <option key={i} value={i}>
                    {i}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Vol.</label>
                <input
                  type="text"
                  value={form.volume}
                  onChange={(e) => setForm({ ...form, volume: e.target.value })}
                  className="w-full px-2.5 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">No.</label>
                <input
                  type="text"
                  value={form.nomor}
                  onChange={(e) => setForm({ ...form, nomor: e.target.value })}
                  className="w-full px-2.5 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tahun</label>
                <input
                  type="text"
                  value={form.tahun}
                  onChange={(e) => setForm({ ...form, tahun: e.target.value })}
                  className="w-full px-2.5 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Halaman</label>
                <input
                  type="text"
                  value={form.halaman}
                  onChange={(e) => setForm({ ...form, halaman: e.target.value })}
                  placeholder="12-20"
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tgl Terbit
                </label>
                <input
                  type="text"
                  value={form.tanggalTerbit}
                  onChange={(e) => setForm({ ...form, tanggalTerbit: e.target.value })}
                  placeholder="13 Sep 2026"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
                />
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Penulis</label>
              <input
                type="text"
                value={form.penulis}
                onChange={(e) => setForm({ ...form, penulis: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">DOI</label>
              <input
                type="text"
                value={form.doi}
                onChange={(e) => setForm({ ...form, doi: e.target.value })}
                placeholder="10.xxxx/..."
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tautan Jurnal (https://...)
              </label>
              <input
                type="url"
                value={form.link}
                onChange={(e) => setForm({ ...form, link: e.target.value })}
                placeholder="https://jurnal.stikesandalusia.ac.id/..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* Detail Modal */}
      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title="Detail Publikasi"
        subtitle={viewing ? `${viewing.jenis} · ${viewing.tanggalTerbit}` : undefined}
      >
        {viewing && (
          <div className="space-y-4">
            <StatusLabel label={viewing.indeksasi} tone="green" />
            <h3 className="text-base font-bold text-slate-900 leading-snug">{viewing.judul}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div>
                <div className="text-slate-500">Jurnal / Prosiding</div>
                <div className="font-semibold text-slate-900 mt-0.5">{viewing.namaJurnal}</div>
              </div>
              <div>
                <div className="text-slate-500">Penulis</div>
                <div className="font-semibold text-slate-900 mt-0.5">{viewing.penulis || '-'}</div>
              </div>
              <div>
                <div className="text-slate-500">Volume / Nomor / Halaman</div>
                <div className="font-mono font-semibold text-slate-900 mt-0.5">
                  Vol. {viewing.volume || '-'} · No. {viewing.nomor || '-'} · Hal.{' '}
                  {viewing.halaman || '-'} ({viewing.tahun})
                </div>
              </div>
              <div>
                <div className="text-slate-500">DOI</div>
                <div className="font-mono font-semibold text-slate-900 mt-0.5 break-all">
                  {viewing.doi || '-'}
                </div>
              </div>
            </div>
            {sanitizeUrl(viewing.link) && (
              <a
                href={sanitizeUrl(viewing.link)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#163A5F]"
              >
                <ExternalLink className="w-4 h-4" />
                Kunjungi Halaman Jurnal
              </a>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
