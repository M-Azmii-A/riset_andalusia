import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  RefreshCw,
  Paperclip,
  Eye,
  MessageCircle,
  Send,
  ChevronLeft,
  ChevronRight,
  Inbox,
} from 'lucide-react';
import {
  formatShortDateId,
  SupportTicket,
  TICKET_CATEGORIES,
  TICKET_UNITS,
  TicketCategory,
  TicketMessage,
  TicketStatus,
  TicketUnit,
  UserProfile,
} from '../types/portal';
import { fetchTicketMessages, sendTicketMessage } from '../lib/firestoreService';
import { Modal } from './Modal';
import { StatusLabel, getTicketStatusText, getTicketStatusTone } from './StatusLabel';

interface TicketsViewProps {
  profile: UserProfile;
  items: SupportTicket[];
  refreshing: boolean;
  onRefresh: () => Promise<void>;
  onCreate: (
    data: Omit<SupportTicket, 'id' | 'ownerId' | 'messageCount' | 'createdAt' | 'updatedAt'>,
  ) => Promise<void>;
  onUpdateStatus: (id: string, status: TicketStatus) => Promise<void>;
}

const PAGE_SIZE = 8;

export function TicketsView({
  profile,
  items,
  refreshing,
  onRefresh,
  onCreate,
  onUpdateStatus,
}: TicketsViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    judul: '',
    deskripsi: '',
    kategori: 'Penelitian' as TicketCategory,
    tujuan: 'DPPM' as TicketUnit,
    namaLampiran: '',
  });

  const [viewing, setViewing] = useState<SupportTicket | null>(null);
  const [chatTicket, setChatTicket] = useState<SupportTicket | null>(null);
  const [messages, setMessages] = useState<TicketMessage[]>([]);
  const [loadingChat, setLoadingChat] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);

  const counts = useMemo(
    () => ({
      menunggu: items.filter((t) => t.status === 'menunggu').length,
      diproses: items.filter((t) => t.status === 'diproses').length,
      selesai: items.filter((t) => t.status === 'selesai').length,
    }),
    [items],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((t) => {
      if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
      if (categoryFilter !== 'ALL' && t.kategori !== categoryFilter) return false;
      if (
        q &&
        !(
          t.judul.toLowerCase().includes(q) ||
          t.namaPengirim.toLowerCase().includes(q) ||
          t.kategori.toLowerCase().includes(q) ||
          t.tujuan.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [items, search, statusFilter, categoryFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const startIdx = filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endIdx = Math.min(safePage * PAGE_SIZE, filtered.length);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onCreate({
        judul: form.judul,
        deskripsi: form.deskripsi,
        kategori: form.kategori,
        tujuan: form.tujuan,
        status: 'menunggu',
        namaPengirim: profile.displayName || 'Dosen',
        namaLampiran: form.namaLampiran,
        tanggalLabel: formatShortDateId(new Date()),
      });
      setForm({
        judul: '',
        deskripsi: '',
        kategori: 'Penelitian',
        tujuan: 'DPPM',
        namaLampiran: '',
      });
      setCreateOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const openChat = async (ticket: SupportTicket) => {
    setChatTicket(ticket);
    setLoadingChat(true);
    setMessages([]);
    try {
      const list = await fetchTicketMessages(ticket.id);
      setMessages(list);
    } finally {
      setLoadingChat(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatTicket || !replyText.trim()) return;
    setSendingMsg(true);
    try {
      const text = replyText.trim();
      await sendTicketMessage(
        profile.ownerId,
        chatTicket.id,
        profile.displayName || 'Dosen',
        'Dosen',
        text,
      );
      setReplyText('');
      const refreshed = await fetchTicketMessages(chatTicket.id);
      setMessages(refreshed);
      await onRefresh();
    } finally {
      setSendingMsg(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header & CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Tiket Keluhan</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Sampaikan keluhan Anda, kami akan segera merespons
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#163A5F] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Buat Tiket
        </button>
      </div>

      {/* 3 Status Summary Cards (Blue / Orange / Green accents) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => {
            setStatusFilter(statusFilter === 'menunggu' ? 'ALL' : 'menunggu');
            setPage(1);
          }}
          className={`text-left rounded-xl border p-5 transition-colors cursor-pointer ${
            statusFilter === 'menunggu'
              ? 'bg-blue-50 border-blue-400'
              : 'bg-white border-slate-200 hover:border-blue-300'
          }`}
        >
          <div className="text-xs font-semibold text-blue-700">Menunggu</div>
          <div className="text-3xl font-bold font-mono tabular-nums text-blue-800 mt-1">
            {counts.menunggu}
          </div>
          <div className="text-xs text-slate-500 mt-1">Menunggu respons unit terkait</div>
        </button>

        <button
          type="button"
          onClick={() => {
            setStatusFilter(statusFilter === 'diproses' ? 'ALL' : 'diproses');
            setPage(1);
          }}
          className={`text-left rounded-xl border p-5 transition-colors cursor-pointer ${
            statusFilter === 'diproses'
              ? 'bg-amber-50 border-amber-400'
              : 'bg-white border-slate-200 hover:border-amber-300'
          }`}
        >
          <div className="text-xs font-semibold text-amber-700">Diproses</div>
          <div className="text-3xl font-bold font-mono tabular-nums text-amber-800 mt-1">
            {counts.diproses}
          </div>
          <div className="text-xs text-slate-500 mt-1">Sedang ditangani unit tujuan</div>
        </button>

        <button
          type="button"
          onClick={() => {
            setStatusFilter(statusFilter === 'selesai' ? 'ALL' : 'selesai');
            setPage(1);
          }}
          className={`text-left rounded-xl border p-5 transition-colors cursor-pointer ${
            statusFilter === 'selesai'
              ? 'bg-emerald-50 border-emerald-400'
              : 'bg-white border-slate-200 hover:border-emerald-300'
          }`}
        >
          <div className="text-xs font-semibold text-emerald-700">Selesai</div>
          <div className="text-3xl font-bold font-mono tabular-nums text-emerald-800 mt-1">
            {counts.selesai}
          </div>
          <div className="text-xs text-slate-500 mt-1">Permasalahan telah terselesaikan</div>
        </button>
      </div>

      {/* Table Section */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {/* Search & Filter Bar */}
        <div className="p-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari judul / nama..."
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter status tiket"
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
            >
              <option value="ALL">Semua Status</option>
              <option value="menunggu">Menunggu</option>
              <option value="diproses">Diproses</option>
              <option value="selesai">Selesai</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter kategori tiket"
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
            >
              <option value="ALL">Semua Kategori</option>
              {TICKET_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              aria-label="Muat ulang tiket"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Tickets Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[720px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Keluhan</th>
                <th className="py-3 px-4">Kategori</th>
                <th className="py-3 px-4">Tujuan</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 whitespace-nowrap">Tanggal</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {pageItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-14 px-4 text-center">
                    <Inbox className="w-9 h-9 text-slate-300 mx-auto mb-2.5" />
                    <div className="text-sm font-medium text-slate-700">
                      Belum ada tiket keluhan
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Klik tombol “Buat Tiket” jika Anda mengalami kendala administratif atau teknis.
                    </p>
                  </td>
                </tr>
              ) : (
                pageItems.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 max-w-[340px]">
                      <div className="font-semibold text-slate-900 flex items-center gap-1.5 leading-snug">
                        <span className="line-clamp-1">{t.judul}</span>
                        {t.namaLampiran && (
                          <span title={`Lampiran: ${t.namaLampiran}`}>
                            <Paperclip className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                        {t.namaPengirim}
                        {t.messageCount > 0 ? ` · ${t.messageCount} pesan` : ''}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <StatusLabel label={t.kategori} tone="slate" withIcon={false} />
                    </td>
                    <td className="py-3 px-4">
                      <StatusLabel label={t.tujuan} tone="navy" withIcon={false} />
                    </td>
                    <td className="py-3 px-4">
                      <StatusLabel
                        label={getTicketStatusText(t.status)}
                        tone={getTicketStatusTone(t.status)}
                      />
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                      {t.tanggalLabel}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewing(t)}
                          title="Lihat detail tiket"
                          aria-label="Lihat detail tiket"
                          className="p-1.5 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            void openChat(t);
                          }}
                          title="Buka percakapan"
                          aria-label="Buka percakapan tiket"
                          className="p-1.5 rounded-md bg-[#0F2942] text-white hover:bg-[#163A5F] cursor-pointer"
                        >
                          <MessageCircle className="w-4 h-4" />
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
            {startIdx}-{endIdx} dari {filtered.length} tiket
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

      {/* Create Ticket Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Buat Tiket Keluhan Baru"
        subtitle="Sampaikan pertanyaan administratif atau kendala teknis kepada unit tujuan"
        footer={
          <>
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              form="ticket-form"
              disabled={saving}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#163A5F] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Mengirim...' : 'Kirim Tiket'}
            </button>
          </>
        }
      >
        <form id="ticket-form" onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Subjek / Judul Keluhan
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
                onChange={(e) => setForm({ ...form, kategori: e.target.value as TicketCategory })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              >
                {TICKET_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Unit Tujuan
              </label>
              <select
                value={form.tujuan}
                onChange={(e) => setForm({ ...form, tujuan: e.target.value as TicketUnit })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              >
                {TICKET_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Deskripsi Keluhan
            </label>
            <textarea
              rows={4}
              required
              minLength={3}
              value={form.deskripsi}
              onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nama File Lampiran (opsional)
            </label>
            <input
              type="text"
              value={form.namaLampiran}
              onChange={(e) => setForm({ ...form, namaLampiran: e.target.value })}
              placeholder="Contoh: bukti_transfer_pkm.pdf"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
            />
          </div>
        </form>
      </Modal>

      {/* Detail Modal */}
      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title="Detail Tiket Keluhan"
        subtitle={viewing ? `${viewing.kategori} · Tujuan: ${viewing.tujuan}` : undefined}
        footer={
          viewing && (
            <>
              <select
                value={viewing.status}
                onChange={async (e) => {
                  const st = e.target.value as TicketStatus;
                  await onUpdateStatus(viewing.id, st);
                  setViewing({ ...viewing, status: st });
                }}
                aria-label="Ubah status tiket"
                className="px-3 py-2 text-xs font-semibold border border-slate-300 rounded-lg bg-white"
              >
                <option value="menunggu">Status: Menunggu</option>
                <option value="diproses">Status: Diproses</option>
                <option value="selesai">Status: Selesai</option>
              </select>
              <button
                type="button"
                onClick={() => {
                  const target = viewing;
                  setViewing(null);
                  void openChat(target);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#163A5F] cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Ruang Percakapan
              </button>
            </>
          )
        }
      >
        {viewing && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusLabel
                label={getTicketStatusText(viewing.status)}
                tone={getTicketStatusTone(viewing.status)}
              />
              <span className="text-xs font-mono text-slate-500">{viewing.tanggalLabel}</span>
            </div>
            <h3 className="text-base font-bold text-slate-900">{viewing.judul}</h3>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap bg-slate-50 border border-slate-200 rounded-lg p-4">
              {viewing.deskripsi}
            </p>
            {viewing.namaLampiran && (
              <div className="inline-flex items-center gap-2 text-xs text-slate-700 bg-white border border-slate-200 rounded-lg px-3 py-2">
                <Paperclip className="w-4 h-4 text-slate-500" />
                <span className="font-mono">{viewing.namaLampiran}</span>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Conversation Modal */}
      <Modal
        open={Boolean(chatTicket)}
        onClose={() => setChatTicket(null)}
        title={chatTicket ? `Percakapan: ${chatTicket.judul}` : 'Percakapan'}
        subtitle={
          chatTicket
            ? `Unit ${chatTicket.tujuan} · Status ${getTicketStatusText(chatTicket.status)}`
            : undefined
        }
        size="lg"
      >
        {chatTicket && (
          <div className="flex flex-col h-[420px]">
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {/* Opening ticket description bubble */}
              <div className="bg-[#EEF4FA] border border-[#C9DCEE] rounded-lg p-3.5 max-w-[90%] ml-auto">
                <div className="text-[11px] font-semibold text-[#0F2942] mb-1">
                  {chatTicket.namaPengirim} · {chatTicket.tanggalLabel}
                </div>
                <p className="text-xs sm:text-sm text-slate-800 whitespace-pre-wrap">
                  {chatTicket.deskripsi}
                </p>
              </div>

              {loadingChat ? (
                <div className="text-xs text-slate-500 text-center py-6">
                  Memuat riwayat percakapan...
                </div>
              ) : messages.length === 0 ? (
                <div className="text-xs text-slate-500 text-center py-6">
                  Belum ada pesan tindak lanjut. Kirim pesan di bawah untuk memulai diskusi.
                </div>
              ) : (
                messages.map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-lg p-3.5 max-w-[85%] border ${
                      m.senderRole === 'Dosen'
                        ? 'bg-[#EEF4FA] border-[#C9DCEE] ml-auto'
                        : 'bg-slate-50 border-slate-200 mr-auto'
                    }`}
                  >
                    <div className="text-[11px] font-semibold text-slate-700 mb-1">
                      {m.senderName} · {m.senderRole}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-800 whitespace-pre-wrap">
                      {m.body}
                    </p>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleSendMessage}
              className="mt-4 pt-3 border-t border-slate-200 flex items-center gap-2 shrink-0"
            >
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Tulis pesan tindak lanjut..."
                className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              />
              <button
                type="submit"
                disabled={sendingMsg || !replyText.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#163A5F] disabled:opacity-50 cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
                Kirim
              </button>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
}
