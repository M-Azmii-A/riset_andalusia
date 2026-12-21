export type NavPage =
  | 'dashboard'
  | 'penelitian'
  | 'pengabdian'
  | 'buku'
  | 'review'
  | 'publikasi'
  | 'rekognisi'
  | 'tiket';

export type ProposalKind = 'penelitian' | 'pengabdian';

export type ProposalStatus =
  | 'Approved DPPM'
  | 'Rejected DPPM'
  | 'Waiting'
  | 'Revision'
  | 'Revised';

export type StageState = 'done' | 'active' | 'pending' | 'rejected';
export type TrackState = 'done' | 'active' | 'pending';

export interface ProposalStage {
  label: string;
  state: StageState;
  date?: string;
}

export interface ProposalTimeline {
  pengajuan: ProposalStage;
  statusProdi: ProposalStage;
  proposal: ProposalStage;
  statusDppm: ProposalStage;
  laporanAkhir: ProposalStage;
}

export interface FundingTrack {
  dppm: TrackState;
  dau: TrackState;
  cair: TrackState;
}

export interface ProposalPencairan {
  publikasi: FundingTrack;
  proposal1: FundingTrack;
  proposal2: FundingTrack;
}

export interface UserProfile {
  id: string;
  ownerId: string;
  displayName: string;
  role: 'Dosen' | 'Reviewer' | 'Kaprodi';
  nidn: string;
  email: string;
  phone: string;
  jabatanFungsional: string;
  skJabatan: string;
  prodi: string;
  scholarId: string;
  mfaEnabled: boolean;
  hasSeeded: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Proposal {
  id: string;
  ownerId: string;
  kind: ProposalKind;
  judul: string;
  ketua: string;
  nidn: string;
  prodi: string;
  tahun: string;
  semester: 'Ganjil' | 'Genap';
  jenis: string;
  status: ProposalStatus;
  tanggalPengajuan: string;
  abstrak: string;
  anggaran: number;
  timeline: ProposalTimeline;
  pencairan: ProposalPencairan;
  hasPublikasi: boolean;
  isCairSelesai: boolean;
  hasKontrak: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type BookStatus =
  | 'On Process Kaprodi'
  | 'Revision Prodi/KPPMF'
  | 'On Process KPPMF'
  | 'On Process DPPM'
  | 'On Process DAU'
  | 'Selesai DAU';

export interface BookSubmission {
  id: string;
  ownerId: string;
  judul: string;
  kategori: string;
  jenisPenerbit: string;
  penerbit: string;
  isbn: string;
  pengusul: string;
  prodi: string;
  tahun: string;
  tglPengajuan: string;
  status: BookStatus;
  catatanRevisi: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Publication {
  id: string;
  ownerId: string;
  judul: string;
  namaJurnal: string;
  volume: string;
  nomor: string;
  halaman: string;
  tahun: string;
  jenis: 'Penelitian' | 'Pengabdian';
  indeksasi: string;
  tanggalTerbit: string;
  link: string;
  penulis: string;
  doi: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type RecognitionType = 'rekognisi' | 'buku' | 'hki';

export interface Recognition {
  id: string;
  ownerId: string;
  tipe: RecognitionType;
  kategori: string;
  milik: string;
  judul: string;
  prodi: string;
  tahun: string;
  nomorSertifikat: string;
  keterangan: string;
  link: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ReviewStatus = 'aktif' | 'selesai';
export type ReviewRecommendation = 'Menunggu' | 'Setujui' | 'Revisi' | 'Tolak';

export interface ReviewAssignment {
  id: string;
  ownerId: string;
  judulProposal: string;
  pengusul: string;
  prodi: string;
  skema: string;
  tanggalTugas: string;
  tenggat: string;
  status: ReviewStatus;
  rekomendasi: ReviewRecommendation;
  skorSubstansi: number;
  skorMetodologi: number;
  skorLuaran: number;
  catatan: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type TicketCategory =
  | 'Penelitian'
  | 'Pengabdian'
  | 'Buku'
  | 'Publikasi'
  | 'Rekognisi'
  | 'Akun & MFA'
  | 'Teknis Sistem';

export type TicketUnit = 'Prodi' | 'KPPMF' | 'DPPM' | 'DAU' | 'IT Helpdesk';
export type TicketStatus = 'menunggu' | 'diproses' | 'selesai';

export interface SupportTicket {
  id: string;
  ownerId: string;
  judul: string;
  deskripsi: string;
  kategori: TicketCategory;
  tujuan: TicketUnit;
  status: TicketStatus;
  namaPengirim: string;
  namaLampiran: string;
  tanggalLabel: string;
  messageCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TicketMessage {
  id: string;
  ownerId: string;
  senderName: string;
  senderRole: 'Dosen' | 'Unit Terkait';
  body: string;
  createdAt?: unknown;
}

export const STIKES_PRODI_LIST = [
  'S1 Keperawatan',
  'Profesi Ners',
  'S1 Kebidanan',
  'D3 Kebidanan',
  'S1 Farmasi',
  'S1 Kesehatan Masyarakat',
] as const;

export const JABATAN_FUNGSIONAL_LIST = [
  'Tenaga Pengajar',
  'Asisten Ahli',
  'Lektor',
  'Lektor Kepala',
  'Guru Besar',
] as const;

export const ACADEMIC_YEARS = ['2026/2027', '2025/2026', '2024/2025', '2023/2024'] as const;

export const RESEARCH_SCHEMES = [
  'Penelitian Dasar Internal',
  'Penelitian Terapan Kesehatan',
  'Penelitian Kolaborasi Klinis',
  'Penelitian Pemula',
] as const;

export const PKM_SCHEMES = [
  'Proposal Pengabdian',
  'PkM Kemitraan Masyarakat',
  'PkM Berbasis Riset',
  'PkM Desa Binaan Kesehatan',
] as const;

export const BOOK_CATEGORIES = [
  'Buku Ajar',
  'Buku Referensi',
  'Monograf',
  'Book Chapter',
  'Modul Praktikum',
] as const;

export const BOOK_STATUS_LIST: BookStatus[] = [
  'On Process Kaprodi',
  'Revision Prodi/KPPMF',
  'On Process KPPMF',
  'On Process DPPM',
  'On Process DAU',
  'Selesai DAU',
];

export const PUBLISHER_TYPES = [
  'Penerbit Nasional (IKAPI)',
  'Penerbit Universitas',
  'Penerbit Internasional',
  'Penerbit Mandiri Ber-ISBN',
] as const;

export const PUBLICATION_INDEXES = [
  'Jurnal Internasional Bereputasi (Scopus)',
  'Jurnal Nasional Terakreditasi SINTA 2',
  'Jurnal Nasional Terakreditasi SINTA 3',
  'Jurnal Nasional Terakreditasi SINTA 4',
  'Nasional e-ISSN',
  'Prosiding Terindeks',
] as const;

export const TICKET_CATEGORIES: TicketCategory[] = [
  'Penelitian',
  'Pengabdian',
  'Buku',
  'Publikasi',
  'Rekognisi',
  'Akun & MFA',
  'Teknis Sistem',
];

export const TICKET_UNITS: TicketUnit[] = ['Prodi', 'KPPMF', 'DPPM', 'DAU', 'IT Helpdesk'];

export const PROPOSAL_STATUSES: ProposalStatus[] = [
  'Approved DPPM',
  'Rejected DPPM',
  'Waiting',
  'Revision',
  'Revised',
];

export function formatRupiah(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number.isFinite(value) ? value : 0);
}

export function sanitizeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed.slice(0, 500);
  return '';
}

export function formatShortDateId(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function defaultTimeline(status: ProposalStatus, dateLabel: string): ProposalTimeline {
  if (status === 'Approved DPPM') {
    return {
      pengajuan: { label: 'Pengajuan', state: 'done', date: dateLabel },
      statusProdi: { label: 'Status Prodi', state: 'done', date: 'Disetujui' },
      proposal: { label: 'Proposal', state: 'done', date: 'Terunggah' },
      statusDppm: { label: 'Status DPPM', state: 'done', date: 'Disetujui' },
      laporanAkhir: { label: 'Laporan Akhir', state: 'active', date: 'Menunggu' },
    };
  }
  if (status === 'Rejected DPPM') {
    return {
      pengajuan: { label: 'Pengajuan', state: 'done', date: dateLabel },
      statusProdi: { label: 'Status Prodi', state: 'done', date: 'Disetujui' },
      proposal: { label: 'Proposal', state: 'done', date: 'Terunggah' },
      statusDppm: { label: 'Status DPPM', state: 'rejected', date: 'Ditolak' },
      laporanAkhir: { label: 'Laporan Akhir', state: 'pending', date: '-' },
    };
  }
  if (status === 'Revision') {
    return {
      pengajuan: { label: 'Pengajuan', state: 'done', date: dateLabel },
      statusProdi: { label: 'Status Prodi', state: 'done', date: 'Disetujui' },
      proposal: { label: 'Proposal', state: 'done', date: 'Perlu Revisi' },
      statusDppm: { label: 'Status DPPM', state: 'active', date: 'Revisi' },
      laporanAkhir: { label: 'Laporan Akhir', state: 'pending', date: '-' },
    };
  }
  if (status === 'Revised') {
    return {
      pengajuan: { label: 'Pengajuan', state: 'done', date: dateLabel },
      statusProdi: { label: 'Status Prodi', state: 'done', date: 'Disetujui' },
      proposal: { label: 'Proposal', state: 'done', date: 'Direvisi' },
      statusDppm: { label: 'Status DPPM', state: 'active', date: 'Peninjauan' },
      laporanAkhir: { label: 'Laporan Akhir', state: 'pending', date: '-' },
    };
  }
  return {
    pengajuan: { label: 'Pengajuan', state: 'done', date: dateLabel },
    statusProdi: { label: 'Status Prodi', state: 'active', date: 'Menunggu' },
    proposal: { label: 'Proposal', state: 'pending', date: 'Belum' },
    statusDppm: { label: 'Status DPPM', state: 'pending', date: 'Menunggu' },
    laporanAkhir: { label: 'Laporan Akhir', state: 'pending', date: '-' },
  };
}

export function defaultPencairan(status: ProposalStatus): ProposalPencairan {
  if (status === 'Approved DPPM') {
    return {
      publikasi: { dppm: 'done', dau: 'active', cair: 'pending' },
      proposal1: { dppm: 'done', dau: 'done', cair: 'done' },
      proposal2: { dppm: 'done', dau: 'active', cair: 'pending' },
    };
  }
  return {
    publikasi: { dppm: 'pending', dau: 'pending', cair: 'pending' },
    proposal1: { dppm: 'pending', dau: 'pending', cair: 'pending' },
    proposal2: { dppm: 'pending', dau: 'pending', cair: 'pending' },
  };
}
