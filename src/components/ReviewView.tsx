import React, { useMemo, useState } from 'react';
import { RefreshCw, Inbox, ClipboardCheck, CheckCircle2, Clock } from 'lucide-react';
import { ReviewAssignment, ReviewRecommendation } from '../types/portal';
import { Modal } from './Modal';
import { StatusLabel } from './StatusLabel';

interface ReviewViewProps {
  items: ReviewAssignment[];
  refreshing: boolean;
  onRefresh: () => Promise<void>;
  onSubmitReview: (
    id: string,
    data: Pick<
      ReviewAssignment,
      'status' | 'rekomendasi' | 'skorSubstansi' | 'skorMetodologi' | 'skorLuaran' | 'catatan'
    >,
  ) => Promise<void>;
}

export function ReviewView({
  items,
  refreshing,
  onRefresh,
  onSubmitReview,
}: ReviewViewProps) {
  const [tab, setTab] = useState<'aktif' | 'selesai' | 'semua'>('aktif');
  const [selected, setSelected] = useState<ReviewAssignment | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    rekomendasi: 'Setujui' as ReviewRecommendation,
    skorSubstansi: 80,
    skorMetodologi: 80,
    skorLuaran: 80,
    catatan: '',
    markDone: true,
  });

  const activeCount = items.filter((r) => r.status === 'aktif').length;

  const filtered = useMemo(() => {
    if (tab === 'semua') return items;
    return items.filter((r) => r.status === tab);
  }, [items, tab]);

  const openReviewModal = (item: ReviewAssignment) => {
    setSelected(item);
    setForm({
      rekomendasi: item.rekomendasi === 'Menunggu' ? 'Setujui' : item.rekomendasi,
      skorSubstansi: item.skorSubstansi || 80,
      skorMetodologi: item.skorMetodologi || 80,
      skorLuaran: item.skorLuaran || 80,
      catatan: item.catatan || '',
      markDone: true,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      await onSubmitReview(selected.id, {
        status: form.markDone ? 'selesai' : 'aktif',
        rekomendasi: form.rekomendasi,
        skorSubstansi: Number(form.skorSubstansi) || 0,
        skorMetodologi: Number(form.skorMetodologi) || 0,
        skorLuaran: Number(form.skorLuaran) || 0,
        catatan: form.catatan,
      });
      setSelected(null);
    } finally {
      setSaving(false);
    }
  };

  const avgScore = (r: ReviewAssignment) =>
    Math.round((r.skorSubstansi + r.skorMetodologi + r.skorLuaran) / 3);

  return (
    <div className="space-y-5">
      {/* Header & Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Review Proposal</h2>
          <p className="text-sm text-slate-500 mt-0.5 tabular-nums">
            {items.length} tugas · {activeCount} belum selesai
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg">
            {(
              [
                { id: 'aktif', label: 'Aktif' },
                { id: 'selesai', label: 'Selesai' },
                { id: 'semua', label: 'Semua' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === t.id
                    ? 'bg-[#0F2942] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            aria-label="Muat ulang daftar tugas review"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {filtered.length === 0 ? (
        <section className="bg-white border border-slate-200 rounded-xl py-16 px-6 text-center">
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
            <Inbox className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-semibold text-slate-800">
            Belum ada proposal yang ditugaskan kepada Anda
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Saat DPPM STIKES Andalusia menugaskan proposal pada tab {tab === 'aktif' ? 'Aktif' : tab === 'selesai' ? 'Selesai' : 'Semua'}, daftar penugasan akan muncul di sini.
          </p>
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filtered.map((item) => (
            <section
              key={item.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
                  <StatusLabel
                    label={item.status === 'selesai' ? 'Selesai' : 'Menunggu Reviu'}
                    tone={item.status === 'selesai' ? 'green' : 'blue'}
                  />
                  <span>{item.prodi}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.skema}</span>
                  <span aria-hidden="true">·</span>
                  <span>Tenggat: {item.tenggat || '-'}</span>
                </div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                  {item.judulProposal}
                </h3>
                <div className="text-xs text-slate-600">
                  Pengusul: <strong className="text-slate-800">{item.pengusul}</strong>
                  {item.status === 'selesai' && (
                    <>
                      <span aria-hidden="true"> · </span>
                      <span>
                        Rekomendasi: <strong>{item.rekomendasi}</strong>
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono tabular-nums">
                        Skor rata-rata: <strong>{avgScore(item)}</strong>
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="shrink-0">
                <button
                  type="button"
                  onClick={() => openReviewModal(item)}
                  className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    item.status === 'selesai'
                      ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      : 'bg-[#0F2942] text-white hover:bg-[#163A5F]'
                  }`}
                >
                  {item.status === 'selesai' ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Lihat Hasil Reviu
                    </>
                  ) : (
                    <>
                      <ClipboardCheck className="w-4 h-4" />
                      Mulai Penilaian
                    </>
                  )}
                </button>
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Evaluation Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={
          selected?.status === 'selesai'
            ? 'Hasil Penilaian Proposal'
            : 'Formulir Penilaian Reviewer'
        }
        subtitle={selected ? `${selected.pengusul} · ${selected.prodi}` : undefined}
        size="lg"
        footer={
          selected && (
            <>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                {selected.status === 'selesai' ? 'Tutup' : 'Batal'}
              </button>
              {selected.status !== 'selesai' && (
                <button
                  type="submit"
                  form="review-form"
                  disabled={saving}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#163A5F] disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Penilaian'}
                </button>
              )}
            </>
          )
        }
      >
        {selected && (
          <form id="review-form" onSubmit={handleSave} className="space-y-5">
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-500 mb-1">{selected.skema}</div>
              <div className="text-sm font-bold text-slate-900 leading-snug">
                {selected.judulProposal}
              </div>
            </div>

            {selected.status === 'selesai' ? (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-lg border border-slate-200">
                    <div className="text-xs text-slate-500">Substansi</div>
                    <div className="text-xl font-bold font-mono tabular-nums text-[#0F2942] mt-1">
                      {selected.skorSubstansi}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg border border-slate-200">
                    <div className="text-xs text-slate-500">Metodologi</div>
                    <div className="text-xl font-bold font-mono tabular-nums text-[#0F2942] mt-1">
                      {selected.skorMetodologi}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg border border-slate-200">
                    <div className="text-xs text-slate-500">Luaran</div>
                    <div className="text-xl font-bold font-mono tabular-nums text-[#0F2942] mt-1">
                      {selected.skorLuaran}
                    </div>
                  </div>
                </div>
                <div className="text-sm">
                  <span className="text-slate-500">Rekomendasi:</span>{' '}
                  <strong className="text-slate-900">{selected.rekomendasi}</strong>
                </div>
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-700 whitespace-pre-wrap">
                  {selected.catatan || 'Tidak ada catatan tambahan.'}
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Clock className="w-3.5 h-3.5" />
                  Penilaian yang telah selesai dikunci secara permanen untuk menjaga integritas reviu.
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Skor Substansi (0–100)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      required
                      value={form.skorSubstansi}
                      onChange={(e) =>
                        setForm({ ...form, skorSubstansi: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Skor Metodologi (0–100)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      required
                      value={form.skorMetodologi}
                      onChange={(e) =>
                        setForm({ ...form, skorMetodologi: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Skor Target Luaran (0–100)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      required
                      value={form.skorLuaran}
                      onChange={(e) =>
                        setForm({ ...form, skorLuaran: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Rekomendasi Reviewer
                  </label>
                  <select
                    value={form.rekomendasi}
                    onChange={(e) =>
                      setForm({ ...form, rekomendasi: e.target.value as ReviewRecommendation })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
                  >
                    <option value="Setujui">Setujui</option>
                    <option value="Revisi">Revisi</option>
                    <option value="Tolak">Tolak</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Catatan & Masukan Perbaikan
                  </label>
                  <textarea
                    rows={4}
                    value={form.catatan}
                    onChange={(e) => setForm({ ...form, catatan: e.target.value })}
                    placeholder="Berikan catatan evaluasi yang konstruktif untuk pengusul..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
                  />
                </div>

                <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.markDone}
                    onChange={(e) => setForm({ ...form, markDone: e.target.checked })}
                    className="accent-[#0F2942] rounded"
                  />
                  Tandai tugas reviu sebagai <strong>Selesai</strong> (final & terkunci)
                </label>
              </div>
            )}
          </form>
        )}
      </Modal>
    </div>
  );
}
