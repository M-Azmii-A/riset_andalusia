import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  BookSubmission,
  defaultPencairan,
  defaultTimeline,
  formatShortDateId,
  Proposal,
  ProposalKind,
  Publication,
  Recognition,
  ReviewAssignment,
  sanitizeUrl,
  SupportTicket,
  TicketMessage,
  UserProfile,
} from '../types/portal';

function clamp(val: string, maxLen: number): string {
  return String(val ?? '').trim().slice(0, maxLen);
}

function clampNum(val: number, min: number, max: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return min;
  return Math.min(Math.max(n, min), max);
}

export async function getOrCreateUserProfile(authUser: {
  uid: string;
  displayName: string | null;
  email: string | null;
}): Promise<UserProfile> {
  const path = `users/${authUser.uid}`;
  try {
    const ref = doc(db, 'users', authUser.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return { id: snap.id, ...(snap.data() as Omit<UserProfile, 'id'>) };
    }
    const payload = {
      ownerId: authUser.uid,
      displayName: clamp(authUser.displayName || 'Dosen STIKES Andalusia', 160),
      role: 'Dosen' as const,
      nidn: '',
      email: clamp(authUser.email || 'dosen@stikesandalusia.ac.id', 160),
      phone: '',
      jabatanFungsional: 'Asisten Ahli',
      skJabatan: '',
      prodi: 'S1 Keperawatan',
      scholarId: '',
      mfaEnabled: false,
      hasSeeded: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, payload);
    return {
      id: authUser.uid,
      ...payload,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserProfile(
  uid: string,
  updates: Pick<
    UserProfile,
    | 'displayName'
    | 'nidn'
    | 'email'
    | 'phone'
    | 'jabatanFungsional'
    | 'skJabatan'
    | 'prodi'
    | 'scholarId'
    | 'mfaEnabled'
  >,
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: clamp(updates.displayName, 160) || 'Dosen STIKES Andalusia',
      nidn: clamp(updates.nidn, 40),
      email: clamp(updates.email, 160) || 'dosen@stikesandalusia.ac.id',
      phone: clamp(updates.phone, 40),
      jabatanFungsional: clamp(updates.jabatanFungsional, 100),
      skJabatan: clamp(updates.skJabatan, 100),
      prodi: clamp(updates.prodi, 100) || 'S1 Keperawatan',
      scholarId: clamp(updates.scholarId, 80),
      mfaEnabled: Boolean(updates.mfaEnabled),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchAllPortalData(uid: string): Promise<{
  proposals: Proposal[];
  books: BookSubmission[];
  publications: Publication[];
  recognitions: Recognition[];
  reviews: ReviewAssignment[];
  tickets: SupportTicket[];
}> {
  const loadScoped = async <T extends { id: string }>(colName: string): Promise<T[]> => {
    try {
      const q = query(
        collection(db, colName),
        where('ownerId', '==', uid),
        limit(100),
      );
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ ...d.data(), id: d.id }) as T);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, colName);
    }
  };

  const [proposals, books, publications, recognitions, reviews, tickets] = await Promise.all([
    loadScoped<Proposal>('proposals'),
    loadScoped<BookSubmission>('books'),
    loadScoped<Publication>('publications'),
    loadScoped<Recognition>('recognitions'),
    loadScoped<ReviewAssignment>('reviews'),
    loadScoped<SupportTicket>('tickets'),
  ]);

  return { proposals, books, publications, recognitions, reviews, tickets };
}

export async function createProposal(
  uid: string,
  data: Omit<Proposal, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  const colPath = 'proposals';
  try {
    const docRef = await addDoc(collection(db, colPath), {
      ownerId: uid,
      kind: data.kind,
      judul: clamp(data.judul, 320),
      ketua: clamp(data.ketua, 160),
      nidn: clamp(data.nidn, 40),
      prodi: clamp(data.prodi, 100),
      tahun: clamp(data.tahun, 20),
      semester: data.semester,
      jenis: clamp(data.jenis, 100),
      status: data.status,
      tanggalPengajuan: clamp(data.tanggalPengajuan, 40),
      abstrak: clamp(data.abstrak, 2000),
      anggaran: clampNum(data.anggaran, 0, 10000000000),
      timeline: data.timeline,
      pencairan: data.pencairan,
      hasPublikasi: Boolean(data.hasPublikasi),
      isCairSelesai: Boolean(data.isCairSelesai),
      hasKontrak: Boolean(data.hasKontrak),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, colPath);
  }
}

export async function updateProposal(
  id: string,
  data: Omit<Proposal, 'id' | 'ownerId' | 'kind' | 'createdAt' | 'updatedAt'>,
): Promise<void> {
  const path = `proposals/${id}`;
  try {
    await updateDoc(doc(db, 'proposals', id), {
      judul: clamp(data.judul, 320),
      ketua: clamp(data.ketua, 160),
      nidn: clamp(data.nidn, 40),
      prodi: clamp(data.prodi, 100),
      tahun: clamp(data.tahun, 20),
      semester: data.semester,
      jenis: clamp(data.jenis, 100),
      status: data.status,
      tanggalPengajuan: clamp(data.tanggalPengajuan, 40),
      abstrak: clamp(data.abstrak, 2000),
      anggaran: clampNum(data.anggaran, 0, 10000000000),
      timeline: data.timeline,
      pencairan: data.pencairan,
      hasPublikasi: Boolean(data.hasPublikasi),
      isCairSelesai: Boolean(data.isCairSelesai),
      hasKontrak: Boolean(data.hasKontrak),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProposal(id: string): Promise<void> {
  const path = `proposals/${id}`;
  try {
    await deleteDoc(doc(db, 'proposals', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createBook(
  uid: string,
  data: Omit<BookSubmission, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  const colPath = 'books';
  try {
    const docRef = await addDoc(collection(db, colPath), {
      ownerId: uid,
      judul: clamp(data.judul, 300),
      kategori: clamp(data.kategori, 80),
      jenisPenerbit: clamp(data.jenisPenerbit, 80),
      penerbit: clamp(data.penerbit, 160),
      isbn: clamp(data.isbn, 60),
      pengusul: clamp(data.pengusul, 160),
      prodi: clamp(data.prodi, 100),
      tahun: clamp(data.tahun, 20),
      tglPengajuan: clamp(data.tglPengajuan, 40),
      status: data.status,
      catatanRevisi: clamp(data.catatanRevisi, 1000),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, colPath);
  }
}

export async function updateBook(
  id: string,
  data: Omit<BookSubmission, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
): Promise<void> {
  const path = `books/${id}`;
  try {
    await updateDoc(doc(db, 'books', id), {
      judul: clamp(data.judul, 300),
      kategori: clamp(data.kategori, 80),
      jenisPenerbit: clamp(data.jenisPenerbit, 80),
      penerbit: clamp(data.penerbit, 160),
      isbn: clamp(data.isbn, 60),
      pengusul: clamp(data.pengusul, 160),
      prodi: clamp(data.prodi, 100),
      tahun: clamp(data.tahun, 20),
      tglPengajuan: clamp(data.tglPengajuan, 40),
      status: data.status,
      catatanRevisi: clamp(data.catatanRevisi, 1000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteBook(id: string): Promise<void> {
  const path = `books/${id}`;
  try {
    await deleteDoc(doc(db, 'books', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createPublication(
  uid: string,
  data: Omit<Publication, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  const colPath = 'publications';
  try {
    const docRef = await addDoc(collection(db, colPath), {
      ownerId: uid,
      judul: clamp(data.judul, 320),
      namaJurnal: clamp(data.namaJurnal, 200),
      volume: clamp(data.volume, 30),
      nomor: clamp(data.nomor, 30),
      halaman: clamp(data.halaman, 40),
      tahun: clamp(data.tahun, 10),
      jenis: data.jenis,
      indeksasi: clamp(data.indeksasi, 120),
      tanggalTerbit: clamp(data.tanggalTerbit, 40),
      link: sanitizeUrl(data.link),
      penulis: clamp(data.penulis, 300),
      doi: clamp(data.doi, 160),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, colPath);
  }
}

export async function updatePublication(
  id: string,
  data: Omit<Publication, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
): Promise<void> {
  const path = `publications/${id}`;
  try {
    await updateDoc(doc(db, 'publications', id), {
      judul: clamp(data.judul, 320),
      namaJurnal: clamp(data.namaJurnal, 200),
      volume: clamp(data.volume, 30),
      nomor: clamp(data.nomor, 30),
      halaman: clamp(data.halaman, 40),
      tahun: clamp(data.tahun, 10),
      jenis: data.jenis,
      indeksasi: clamp(data.indeksasi, 120),
      tanggalTerbit: clamp(data.tanggalTerbit, 40),
      link: sanitizeUrl(data.link),
      penulis: clamp(data.penulis, 300),
      doi: clamp(data.doi, 160),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deletePublication(id: string): Promise<void> {
  const path = `publications/${id}`;
  try {
    await deleteDoc(doc(db, 'publications', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createRecognition(
  uid: string,
  data: Omit<Recognition, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  const colPath = 'recognitions';
  try {
    const docRef = await addDoc(collection(db, colPath), {
      ownerId: uid,
      tipe: data.tipe,
      kategori: clamp(data.kategori, 100),
      milik: clamp(data.milik, 100),
      judul: clamp(data.judul, 300),
      prodi: clamp(data.prodi, 100),
      tahun: clamp(data.tahun, 10),
      nomorSertifikat: clamp(data.nomorSertifikat, 120),
      keterangan: clamp(data.keterangan, 1000),
      link: sanitizeUrl(data.link),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, colPath);
  }
}

export async function updateRecognition(
  id: string,
  data: Omit<Recognition, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
): Promise<void> {
  const path = `recognitions/${id}`;
  try {
    await updateDoc(doc(db, 'recognitions', id), {
      tipe: data.tipe,
      kategori: clamp(data.kategori, 100),
      milik: clamp(data.milik, 100),
      judul: clamp(data.judul, 300),
      prodi: clamp(data.prodi, 100),
      tahun: clamp(data.tahun, 10),
      nomorSertifikat: clamp(data.nomorSertifikat, 120),
      keterangan: clamp(data.keterangan, 1000),
      link: sanitizeUrl(data.link),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteRecognition(id: string): Promise<void> {
  const path = `recognitions/${id}`;
  try {
    await deleteDoc(doc(db, 'recognitions', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createReviewAssignment(
  uid: string,
  data: Omit<ReviewAssignment, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  const colPath = 'reviews';
  try {
    const docRef = await addDoc(collection(db, colPath), {
      ownerId: uid,
      judulProposal: clamp(data.judulProposal, 320),
      pengusul: clamp(data.pengusul, 160),
      prodi: clamp(data.prodi, 100),
      skema: clamp(data.skema, 100),
      tanggalTugas: clamp(data.tanggalTugas, 40),
      tenggat: clamp(data.tenggat, 40),
      status: data.status,
      rekomendasi: data.rekomendasi,
      skorSubstansi: clampNum(data.skorSubstansi, 0, 100),
      skorMetodologi: clampNum(data.skorMetodologi, 0, 100),
      skorLuaran: clampNum(data.skorLuaran, 0, 100),
      catatan: clamp(data.catatan, 2000),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, colPath);
  }
}

export async function submitReviewEvaluation(
  id: string,
  data: Pick<
    ReviewAssignment,
    'status' | 'rekomendasi' | 'skorSubstansi' | 'skorMetodologi' | 'skorLuaran' | 'catatan'
  >,
): Promise<void> {
  const path = `reviews/${id}`;
  try {
    await updateDoc(doc(db, 'reviews', id), {
      status: data.status,
      rekomendasi: data.rekomendasi,
      skorSubstansi: clampNum(data.skorSubstansi, 0, 100),
      skorMetodologi: clampNum(data.skorMetodologi, 0, 100),
      skorLuaran: clampNum(data.skorLuaran, 0, 100),
      catatan: clamp(data.catatan, 2000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createTicket(
  uid: string,
  data: Omit<SupportTicket, 'id' | 'ownerId' | 'messageCount' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  const colPath = 'tickets';
  try {
    const docRef = await addDoc(collection(db, colPath), {
      ownerId: uid,
      judul: clamp(data.judul, 240),
      deskripsi: clamp(data.deskripsi, 2000),
      kategori: data.kategori,
      tujuan: data.tujuan,
      status: data.status,
      namaPengirim: clamp(data.namaPengirim, 160),
      namaLampiran: clamp(data.namaLampiran, 200),
      tanggalLabel: clamp(data.tanggalLabel, 40),
      messageCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, colPath);
  }
}

export async function updateTicketStatus(
  id: string,
  status: SupportTicket['status'],
): Promise<void> {
  const path = `tickets/${id}`;
  try {
    await updateDoc(doc(db, 'tickets', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteTicket(id: string): Promise<void> {
  const path = `tickets/${id}`;
  try {
    await deleteDoc(doc(db, 'tickets', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchTicketMessages(ticketId: string): Promise<TicketMessage[]> {
  const path = `tickets/${ticketId}/messages`;
  try {
    const q = query(
      collection(db, 'tickets', ticketId, 'messages'),
      orderBy('createdAt', 'asc'),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<TicketMessage, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function sendTicketMessage(
  uid: string,
  ticketId: string,
  senderName: string,
  senderRole: 'Dosen' | 'Unit Terkait',
  body: string,
): Promise<void> {
  const path = `tickets/${ticketId}/messages`;
  try {
    const batch = writeBatch(db);
    const msgRef = doc(collection(db, 'tickets', ticketId, 'messages'));
    batch.set(msgRef, {
      ownerId: uid,
      senderName: clamp(senderName, 160),
      senderRole,
      body: clamp(body, 2000),
      createdAt: serverTimestamp(),
    });
    batch.update(doc(db, 'tickets', ticketId), {
      messageCount: increment(1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Seeds exactly 10 realistic STIKES Andalusia records in one batch
 * strictly upon explicit user action and guarded by user.hasSeeded.
 */
export async function seedSamplePortalData(profile: UserProfile): Promise<void> {
  const uid = profile.ownerId;
  const nama = profile.displayName || 'Ns. Rahma Sari, S.Kep., M.Kep.';
  const nidn = profile.nidn || '0412088901';
  const prodi = profile.prodi || 'S1 Keperawatan';
  const today = formatShortDateId(new Date());

  try {
    const batch = writeBatch(db);

    const makeProposal = (
      kind: ProposalKind,
      judul: string,
      jenis: string,
      status: Proposal['status'],
      tahun: string,
      semester: 'Ganjil' | 'Genap',
      tgl: string,
      anggaran: number,
      abstrak: string,
      hasPublikasi: boolean,
      isCairSelesai: boolean,
      hasKontrak: boolean,
    ) => {
      const ref = doc(collection(db, 'proposals'));
      batch.set(ref, {
        ownerId: uid,
        kind,
        judul,
        ketua: nama,
        nidn,
        prodi,
        tahun,
        semester,
        jenis,
        status,
        tanggalPengajuan: tgl,
        abstrak,
        anggaran,
        timeline: defaultTimeline(status, tgl),
        pencairan: defaultPencairan(status),
        hasPublikasi,
        isCairSelesai,
        hasKontrak,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    };

    // 2 Penelitian + 2 Pengabdian
    makeProposal(
      'penelitian',
      'Efektivitas Edukasi Digital Pencegahan Stunting pada Ibu Hamil Trimester II di Wilayah Kerja Puskesmas Andalus',
      'Penelitian Terapan Kesehatan',
      'Approved DPPM',
      '2026/2027',
      'Ganjil',
      '12 Sep 2026',
      18500000,
      'Penelitian kuasi-eksperimen yang mengevaluasi peningkatan literasi gizi dan kepatuhan konsumsi tablet tambah darah menggunakan modul edukasi terstruktur.',
      true,
      true,
      true,
    );
    makeProposal(
      'penelitian',
      'Analisis Faktor Risiko Hipertensi Tidak Terkontrol pada Lansia Peserta Prolanis Berbasis Pendekatan Keperawatan Komunitas',
      'Penelitian Dasar Internal',
      'Waiting',
      '2026/2027',
      'Ganjil',
      today,
      12000000,
      'Studi potong lintang pada 120 lansia untuk memetakan kepatuhan pengobatan, pola konsumsi natrium, serta dukungan keluarga.',
      false,
      false,
      false,
    );
    makeProposal(
      'pengabdian',
      'Pelatihan Deteksi Dini Kegawatdaruratan Maternal dan Bantuan Hidup Dasar bagi Kader Posyandu Melati',
      'Proposal Pengabdian',
      'Approved DPPM',
      '2026/2027',
      'Ganjil',
      '04 Sep 2026',
      11500000,
      'Penguatan kapasitas kader kesehatan melalui simulasi klinis terpandu dan pendampingan lapangan selama satu semester.',
      true,
      true,
      true,
    );
    makeProposal(
      'pengabdian',
      'Edukasi Penggunaan Antibiotik Rasional dan DAGUSIBU untuk Ibu Rumah Tangga di Kelurahan Cendana',
      'PkM Kemitraan Masyarakat',
      'Revision',
      '2025/2026',
      'Genap',
      '18 Apr 2026',
      9000000,
      'Program peningkatan literasi farmasi komunitas untuk menekan resistensi antimikroba akibat swamedikasi yang tidak tepat.',
      false,
      false,
      true,
    );

    // 1 Buku
    batch.set(doc(collection(db, 'books')), {
      ownerId: uid,
      judul: 'Buku Ajar Keperawatan Medikal Bedah: Pendekatan Asuhan Klinis Berbasis Bukti',
      kategori: 'Buku Ajar',
      jenisPenerbit: 'Penerbit Nasional (IKAPI)',
      penerbit: 'Andalusia Medika Press',
      isbn: '978-623-8812-45-9',
      pengusul: nama,
      prodi,
      tahun: '2026/2027',
      tglPengajuan: '20 Sep 2026',
      status: 'On Process DPPM',
      catatanRevisi: 'Lengkapi daftar tilik tinjauan pustaka edisi terbaru pada Bab 4.',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // 2 Publikasi
    batch.set(doc(collection(db, 'publications')), {
      ownerId: uid,
      judul: 'Pengaruh Intervensi Senam Kaki Diabetik terhadap Sensitivitas Perifer Pasien Diabetes Melitus Tipe 2',
      namaJurnal: 'Jurnal Keperawatan Andalusia',
      volume: '14',
      nomor: '2',
      halaman: '112–121',
      tahun: '2026',
      jenis: 'Penelitian',
      indeksasi: 'Jurnal Nasional Terakreditasi SINTA 3',
      tanggalTerbit: '13 Sep 2026',
      link: 'https://scholar.google.com',
      penulis: `${nama}, dr. Hendra Wijaya`,
      doi: '10.31290/jka.v14i2.2026',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(collection(db, 'publications')), {
      ownerId: uid,
      judul: 'Pemberdayaan Kader Kesehatan dalam Skrining Dini Risiko Preeklamsia di Tingkat Desa',
      namaJurnal: 'Prosiding Seminar Nasional Kesehatan Masyarakat Andalusia',
      volume: '6',
      nomor: '1',
      halaman: '45–53',
      tahun: '2026',
      jenis: 'Pengabdian',
      indeksasi: 'Prosiding Terindeks',
      tanggalTerbit: '28 Agu 2026',
      link: 'https://scholar.google.com',
      penulis: `${nama}, Bdn. Siti Aisyah, M.Keb.`,
      doi: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // 1 Rekognisi / Buku / HKI
    batch.set(doc(collection(db, 'recognitions')), {
      ownerId: uid,
      tipe: 'hki',
      kategori: 'Hak Cipta — Modul Edukasi',
      milik: 'Pribadi / Tim Dosen',
      judul: 'Modul Interaktif Pencegahan Stunting Berbasis Keluarga STIKES Andalusia',
      prodi,
      tahun: '2026',
      nomorSertifikat: 'EC00202641982',
      keterangan: 'Hak cipta terdaftar di DJKI Kementerian Hukum sebagai luaran penelitian terapan.',
      link: 'https://pdki-indonesia.dgip.go.id',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // 1 Review Assignment
    batch.set(doc(collection(db, 'reviews')), {
      ownerId: uid,
      judulProposal: 'Formulasi Gel Ekstrak Daun Binahong untuk Penyembuhan Luka Sayat Ringan',
      pengusul: 'apt. Dimas Pratama, M.Farm.',
      prodi: 'S1 Farmasi',
      skema: 'Penelitian Terapan Kesehatan',
      tanggalTugas: '25 Sep 2026',
      tenggat: '15 Okt 2026',
      status: 'aktif',
      rekomendasi: 'Menunggu',
      skorSubstansi: 0,
      skorMetodologi: 0,
      skorLuaran: 0,
      catatan: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // 1 Support Ticket (10th doc)
    batch.set(doc(collection(db, 'tickets')), {
      ownerId: uid,
      judul: 'Konfirmasi unggah dokumen kontrak Pengabdian semester Ganjil',
      deskripsi: 'Mohon bantuan verifikasi berkas kontrak Pengabdian yang telah ditandatangani Ketua LPPM agar status pencairan Proposal 1 dapat berlanjut.',
      kategori: 'Pengabdian',
      tujuan: 'DPPM',
      status: 'diproses',
      namaPengirim: nama,
      namaLampiran: 'kontrak_pkm_2026.pdf',
      tanggalLabel: '27 Sep 2026',
      messageCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // Mark user as seeded
    batch.update(doc(db, 'users', uid), {
      hasSeeded: true,
      nidn,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_seed');
  }
}
