import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  RefreshCw,
  FileSpreadsheet,
  Plus,
  ChevronDown,
  Search,
  Inbox,
  Eye,
  Pencil,
  Trash2,
  ExternalLink,
} from 'lucide-react';
import {
  Recognition,
  RecognitionType,
  sanitizeUrl,
  STIKES_PRODI_LIST,
  UserProfile,
} from '../types/portal';
import { Modal } from './Modal';
import { exportRowsToExcel } from '../lib/exportExcel';

interface RecognitionsViewProps {
  profile: UserProfile;
  items: Recognition[];
  refreshing: boolean;
  onRefresh: () => Promise<void>;
  onCreate: (data: Omit<Recognition, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onUpdate: (
    id: string,
    data: Omit<Recognition, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const typeLabel: Record<RecognitionType, string> = {
  rekognisi: 'Rekognisi',
  buku: 'Buku',
  hki: 'HKI',
};

const defaultCategories: Record<RecognitionType, string[]> = {
  rekognisi: ['Visiting Lecturer', 'Keynote Speaker', 'Reviewer Jurnal', 'Tenaga Ahli'],
  buku: ['Buku Ajar', 'Buku Referensi', 'Monograf', 'Book Chapter'],
  hki: ['Hak Cipta — Modul Edukasi', 'Hak Cipta — Aplikasi', 'Paten Sederhana', 'Desain Industri'],
};

export function RecognitionsView({
  profile,
  items,
  refreshing,
  onRefresh,
  onCreate,
  onUpdate,
  onDelete,
}: RecognitionsViewProps) {
  const [activeTab, setActiveTab] = useState<RecognitionType>('rekognisi');
  const [search, setSearch] = useState('');
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const addRef = useRef<HTMLDivElement>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Recognition | null>(null);
  const [viewing, setViewing] = useState<Recognition | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    tipe: 'rekognisi' as RecognitionType,
    kategori: defaultCategories.rekognisi[0],
    milik: 'Pribadi / Tim Dosen',
    judul: '',
    prodi: profile.prodi || STIKES_PRODI_LIST[0],
    tahun: String(new Date().getFullYear()),
    nomorSertifikat: '',
    keterangan: '',
    link: '',
  });

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (addRef.current && !addRef.current.contains(e.target as Node)) {
        setAddMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const counts = useMemo(
    () => ({
      rekognisi: items.filter((i) => i.tipe === 'rekognisi').length,
      buku: items.filter((i) => i.tipe === 'buku').length,
      hki: items.filter((i) => i.tipe === 'hki').length,
    }),
    [items],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((i) => {
      if (i.tipe !== activeTab) return false;
      if (
        q &&
        !(
          i.judul.toLowerCase().includes(q) ||
          i.kategori.toLowerCase().includes(q) ||
          i.prodi.toLowerCase().includes(q) ||
          i.nomorSertifikat.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [items, activeTab, search]);

  const openCreate = (tipe: RecognitionType) => {
    setAddMenuOpen(false);
    setEditing(null);
    setActiveTab(tipe);
    setForm({
      tipe,
      kategori: defaultCategories[tipe][0],
      milik: 'Pribadi / Tim Dosen',
      judul: '',
      prodi: profile.prodi || STIKES_PRODI_LIST[0],
      tahun: String(new Date().getFullYear()),
      nomorSertifikat: '',
      keterangan: '',
      link: '',
    });
    setFormOpen(true);
  };

  const openEdit = (item: Recognition) => {
    setEditing(item);
    setForm({
      tipe: item.tipe,
      kategori: item.kategori,
      milik: item.milik,
      judul: item.judul,
      prodi: item.prodi,
      tahun: item.tahun,
      nomorSertifikat: item.nomorSertifikat,
      keterangan: item.keterangan,
      link: item.link,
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
      items.map((i, idx) => ({
        No: idx + 1,
        Tipe: typeLabel[i.tipe],
        Kategori: i.kategori,
        Milik: i.milik,
        Judul: i.judul,
        Prodi: i.prodi,
        Tahun: i.tahun,
        Nomor_Sertifikat: i.nomorSertifikat,
        Keterangan: i.keterangan,
        Link: i.link,
      })),
      'Rekognisi Buku HKI',
      `RISET_STIKES_Andalusia_Rekognisi_${new Date().toISOString().slice(0, 10)}.xlsx`,
    );
  };

  return (
    <div className="space-y-5">
      {/* Header & Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Rekognisi, Buku & HKI</h2>
          <p className="text-sm text-slate-500 mt-0.5 tabular-nums">
            {items.length} data · {counts.rekognisi} rekognisi · {counts.buku} buku · {counts.hki}{' '}
            HKI
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            aria-label="Muat ulang data rekognisi"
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

          <div className="relative" ref={addRef}>
            <button
              type="button"
              onClick={() => setAddMenuOpen((v) => !v)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#163A5F] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Tambah Data
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {addMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-44 bg-white border border-slate-200 rounded-lg shadow-lg py-1 z-30">
                {(['rekognisi', 'buku', 'hki'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => openCreate(t)}
                    className="w-full text-left px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Tambah {typeLabel[t]}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 pt-3 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 sm:pb-0">
          <div className="flex items-center gap-1 overflow-x-auto">
            {(['rekognisi', 'buku', 'hki'] as const).map((t) => {
              const active = activeTab === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setActiveTab(t)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#0F2942] text-[#0F2942]'
                      : 'border-transparent text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <span>{typeLabel[t]}</span>
                  <span
                    className={`font-mono tabular-nums text-[11px] px-1.5 py-0.5 rounded ${
                      active ? 'bg-[#EEF4FA] text-[#0F2942]' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {counts[t]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64 sm:pb-2.5">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 sm:top-[calc(50%-5px)] pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul atau kategori..."
              className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 w-12">No</th>
                <th className="py-3 px-4">Tipe</th>
                <th className="py-3 px-4">Kategori</th>
                <th className="py-3 px-4">Milik</th>
                <th className="py-3 px-4">Judul</th>
                <th className="py-3 px-4">Prodi</th>
                <th className="py-3 px-4 whitespace-nowrap">Tahun</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-14 px-4 text-center">
                    <Inbox className="w-9 h-9 text-slate-300 mx-auto mb-2.5" />
                    <div className="text-sm font-medium text-slate-700">Tidak ada data</div>
                    <p className="text-xs text-slate-500 mt-1">
                      Klik tombol “Tambah Data” untuk menambahkan {typeLabel[activeTab]}.
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-700 whitespace-nowrap">
                      {typeLabel[item.tipe]}
                    </td>
                    <td className="py-3 px-4 text-slate-700 whitespace-nowrap">{item.kategori}</td>
                    <td className="py-3 px-4 text-slate-700 whitespace-nowrap">{item.milik}</td>
                    <td className="py-3 px-4 max-w-[280px]">
                      <div className="font-semibold text-slate-900 line-clamp-2 leading-snug">
                        {item.judul}
                      </div>
                      {item.nomorSertifikat && (
                        <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                          No: {item.nomorSertifikat}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-700 whitespace-nowrap">{item.prodi}</td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {item.tahun}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setViewing(item)}
                          title="Lihat detail"
                          aria-label="Lihat detail rekognisi"
                          className="p-1.5 rounded-md text-[#0F2942] hover:bg-[#EEF4FA] cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          title="Edit"
                          aria-label="Edit rekognisi"
                          className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            void onDelete(item.id);
                          }}
                          title="Hapus"
                          aria-label="Hapus rekognisi"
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
        title={editing ? `Edit ${typeLabel[form.tipe]}` : `Tambah ${typeLabel[form.tipe]}`}
        subtitle="Kelola portofolio pengakuan akademik, luaran buku, dan HKI"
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
              form="rec-form"
              disabled={saving}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#163A5F] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Menyimpan...' : 'Simpan Data'}
            </button>
          </>
        }
      >
        <form id="rec-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tipe</label>
              <select
                value={form.tipe}
                onChange={(e) => {
                  const t = e.target.value as RecognitionType;
                  setForm({ ...form, tipe: t, kategori: defaultCategories[t][0] });
                }}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              >
                <option value="rekognisi">Rekognisi</option>
                <option value="buku">Buku</option>
                <option value="hki">HKI</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
              <input
                type="text"
                list="rec-categories"
                required
                value={form.kategori}
                onChange={(e) => setForm({ ...form, kategori: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              />
              <datalist id="rec-categories">
                {defaultCategories[form.tipe].map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Judul Karya</label>
            <input
              type="text"
              required
              minLength={3}
              value={form.judul}
              onChange={(e) => setForm({ ...form, judul: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Milik</label>
              <select
                value={form.milik}
                onChange={(e) => setForm({ ...form, milik: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              >
                <option value="Pribadi / Tim Dosen">Pribadi / Tim Dosen</option>
                <option value="Institusi">Institusi</option>
                <option value="Kolaborasi Mahasiswa">Kolaborasi Mahasiswa</option>
              </select>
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
              <input
                type="text"
                required
                value={form.tahun}
                onChange={(e) => setForm({ ...form, tahun: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nomor Sertifikat / Pencatatan
              </label>
              <input
                type="text"
                value={form.nomorSertifikat}
                onChange={(e) => setForm({ ...form, nomorSertifikat: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tautan Bukti (https://...)
              </label>
              <input
                type="url"
                value={form.link}
                onChange={(e) => setForm({ ...form, link: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Keterangan</label>
            <textarea
              rows={3}
              value={form.keterangan}
              onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
            />
          </div>
        </form>
      </Modal>

      {/* Detail Modal */}
      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing ? `Detail ${typeLabel[viewing.tipe]}` : 'Detail'}
        subtitle={viewing ? `${viewing.kategori} · ${viewing.tahun}` : undefined}
      >
        {viewing && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900">{viewing.judul}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div>
                <div className="text-slate-500">Milik</div>
                <div className="font-semibold text-slate-900 mt-0.5">{viewing.milik}</div>
              </div>
              <div>
                <div className="text-slate-500">Program Studi</div>
                <div className="font-semibold text-slate-900 mt-0.5">{viewing.prodi}</div>
              </div>
              <div>
                <div className="text-slate-500">Nomor Sertifikat / HKI</div>
                <div className="font-mono font-semibold text-slate-900 mt-0.5">
                  {viewing.nomorSertifikat || '-'}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Tahun</div>
                <div className="font-mono font-semibold text-slate-900 mt-0.5">{viewing.tahun}</div>
              </div>
            </div>
            <p className="text-sm text-slate-700 whitespace-pre-wrap">
              {viewing.keterangan || 'Tidak ada keterangan tambahan.'}
            </p>
            {sanitizeUrl(viewing.link) && (
              <a
                href={sanitizeUrl(viewing.link)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#163A5F]"
              >
                <ExternalLink className="w-4 h-4" />
                Lihat Bukti Dokumen
              </a>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
