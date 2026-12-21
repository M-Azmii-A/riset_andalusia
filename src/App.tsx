import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { auth, googleProvider } from './lib/firebase';
import {
  createBook,
  createProposal,
  createPublication,
  createRecognition,
  createTicket,
  deleteBook,
  deleteProposal,
  deletePublication,
  deleteRecognition,
  fetchAllPortalData,
  getOrCreateUserProfile,
  seedSamplePortalData,
  submitReviewEvaluation,
  updateBook,
  updateProposal,
  updatePublication,
  updateRecognition,
  updateTicketStatus,
  updateUserProfile,
} from './lib/firestoreService';
import {
  BookSubmission,
  NavPage,
  Proposal,
  Publication,
  Recognition,
  ReviewAssignment,
  SupportTicket,
  UserProfile,
} from './types/portal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoginView } from './components/LoginView';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { DashboardView } from './components/DashboardView';
import { ProposalView } from './components/ProposalView';
import { BooksView } from './components/BooksView';
import { ReviewView } from './components/ReviewView';
import { PublicationsView } from './components/PublicationsView';
import { RecognitionsView } from './components/RecognitionsView';
import { TicketsView } from './components/TicketsView';
import { ProfileModal } from './components/ProfileModal';

function PortalShell() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [books, setBooks] = useState<BookSubmission[]>([]);
  const [publications, setPublications] = useState<Publication[]>([]);
  const [recognitions, setRecognitions] = useState<Recognition[]>([]);
  const [reviews, setReviews] = useState<ReviewAssignment[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);

  const [activePage, setActivePage] = useState<NavPage>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [profileModal, setProfileModal] = useState<{
    open: boolean;
    tab: 'profil' | 'keamanan';
  }>({ open: false, tab: 'profil' });

  const [toast, setToast] = useState<{
    message: string;
    tone: 'success' | 'error';
  } | null>(null);

  const showToast = useCallback((message: string, tone: 'success' | 'error' = 'success') => {
    setToast({ message, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  }, []);

  const loadWorkspace = useCallback(async (authUser: User, isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoadingData(true);
    try {
      const [userProf, data] = await Promise.all([
        getOrCreateUserProfile({
          uid: authUser.uid,
          displayName: authUser.displayName,
          email: authUser.email,
        }),
        fetchAllPortalData(authUser.uid),
      ]);
      setProfile(userProf);
      setProposals(data.proposals);
      setBooks(data.books);
      setPublications(data.publications);
      setRecognitions(data.recognitions);
      setReviews(data.reviews);
      setTickets(data.tickets);
    } catch (err) {
      console.error(err);
      showToast('Gagal memuat data portal dari server.', 'error');
    } finally {
      setLoadingData(false);
      setRefreshing(false);
    }
  }, [showToast]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
      if (u) {
        void loadWorkspace(u);
      } else {
        setProfile(null);
        setProposals([]);
        setBooks([]);
        setPublications([]);
        setRecognitions([]);
        setReviews([]);
        setTickets([]);
      }
    });
    return unsubscribe;
  }, [loadWorkspace]);

  const handleSignIn = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal masuk dengan Google.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Tidak dapat menyelesaikan proses masuk. Pastikan pop-up diizinkan lalu coba lagi.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setActivePage('dashboard');
  };

  const handleRefresh = async () => {
    if (!user) return;
    await loadWorkspace(user, true);
    showToast('Data terbaru telah dimuat ulang.');
  };

  const handleToggleSidebar = () => {
    if (window.innerWidth < 1024) {
      setMobileMenuOpen((v) => !v);
    } else {
      setSidebarCollapsed((v) => !v);
    }
  };

  const handleSeed = async () => {
    if (!user || !profile) return;
    setSeeding(true);
    try {
      await seedSamplePortalData(profile);
      await loadWorkspace(user, true);
      showToast('10 data contoh STIKES Andalusia berhasil dimuat.');
    } finally {
      setSeeding(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F4F6F9] flex items-center justify-center">
        <div className="text-sm font-medium text-slate-600">Menyiapkan portal...</div>
      </div>
    );
  }

  if (!user) {
    return <LoginView onSignIn={handleSignIn} loading={signingIn} error={authError} />;
  }

  if (!profile || loadingData) {
    return (
      <div className="min-h-screen bg-[#F4F6F9] flex items-center justify-center p-6">
        <div className="bg-white border border-slate-200 rounded-xl px-8 py-6 text-center">
          <div className="w-7 h-7 border-2 border-[#0F2942] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <div className="text-sm font-semibold text-slate-800">
            Memuat data RISET STIKES Andalusia...
          </div>
        </div>
      </div>
    );
  }

  const reviewAktifCount = reviews.filter((r) => r.status === 'aktif').length;
  const tiketAktifCount = tickets.filter((t) => t.status !== 'selesai').length;

  return (
    <div className="min-h-screen flex bg-[#F4F6F9] text-slate-900">
      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onSignOut={() => {
          void handleSignOut();
        }}
        counts={{ reviewAktif: reviewAktifCount, tiketAktif: tiketAktifCount }}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          activePage={activePage}
          profile={profile}
          photoUrl={user.photoURL}
          onToggleSidebar={handleToggleSidebar}
          onOpenProfileModal={(tab) => setProfileModal({ open: true, tab })}
          onSignOut={() => {
            void handleSignOut();
          }}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1440px] w-full mx-auto">
          {activePage === 'dashboard' && (
            <DashboardView
              profile={profile}
              photoUrl={user.photoURL}
              proposals={proposals}
              books={books}
              publications={publications}
              onNavigate={setActivePage}
              onOpenProfileModal={(tab) => setProfileModal({ open: true, tab })}
              onSeedSampleData={handleSeed}
              seeding={seeding}
            />
          )}

          {activePage === 'penelitian' && (
            <ProposalView
              kind="penelitian"
              profile={profile}
              items={proposals.filter((p) => p.kind === 'penelitian')}
              refreshing={refreshing}
              onRefresh={handleRefresh}
              onCreate={async (data) => {
                await createProposal(user.uid, data);
                await loadWorkspace(user, true);
                showToast('Usulan penelitian berhasil diajukan.');
              }}
              onUpdate={async (id, data) => {
                await updateProposal(id, data);
                await loadWorkspace(user, true);
                showToast('Usulan penelitian berhasil diperbarui.');
              }}
              onDelete={async (id) => {
                await deleteProposal(id);
                await loadWorkspace(user, true);
                showToast('Usulan penelitian telah dihapus.');
              }}
            />
          )}

          {activePage === 'pengabdian' && (
            <ProposalView
              kind="pengabdian"
              profile={profile}
              items={proposals.filter((p) => p.kind === 'pengabdian')}
              refreshing={refreshing}
              onRefresh={handleRefresh}
              onCreate={async (data) => {
                await createProposal(user.uid, data);
                await loadWorkspace(user, true);
                showToast('Usulan pengabdian berhasil diajukan.');
              }}
              onUpdate={async (id, data) => {
                await updateProposal(id, data);
                await loadWorkspace(user, true);
                showToast('Usulan pengabdian berhasil diperbarui.');
              }}
              onDelete={async (id) => {
                await deleteProposal(id);
                await loadWorkspace(user, true);
                showToast('Usulan pengabdian telah dihapus.');
              }}
            />
          )}

          {activePage === 'buku' && (
            <BooksView
              profile={profile}
              items={books}
              refreshing={refreshing}
              onRefresh={handleRefresh}
              onCreate={async (data) => {
                await createBook(user.uid, data);
                await loadWorkspace(user, true);
                showToast('Pengajuan buku berhasil dikirim.');
              }}
              onUpdate={async (id, data) => {
                await updateBook(id, data);
                await loadWorkspace(user, true);
                showToast('Data buku berhasil diperbarui.');
              }}
              onDelete={async (id) => {
                await deleteBook(id);
                await loadWorkspace(user, true);
                showToast('Pengajuan buku telah dihapus.');
              }}
            />
          )}

          {activePage === 'review' && (
            <ReviewView
              items={reviews}
              refreshing={refreshing}
              onRefresh={handleRefresh}
              onSubmitReview={async (id, data) => {
                await submitReviewEvaluation(id, data);
                await loadWorkspace(user, true);
                showToast('Hasil reviu proposal berhasil disimpan.');
              }}
            />
          )}

          {activePage === 'publikasi' && (
            <PublicationsView
              profile={profile}
              items={publications}
              refreshing={refreshing}
              onRefresh={handleRefresh}
              onCreate={async (data) => {
                await createPublication(user.uid, data);
                await loadWorkspace(user, true);
                showToast('Data publikasi berhasil ditambahkan.');
              }}
              onUpdate={async (id, data) => {
                await updatePublication(id, data);
                await loadWorkspace(user, true);
                showToast('Data publikasi berhasil diperbarui.');
              }}
              onDelete={async (id) => {
                await deletePublication(id);
                await loadWorkspace(user, true);
                showToast('Data publikasi telah dihapus.');
              }}
            />
          )}

          {activePage === 'rekognisi' && (
            <RecognitionsView
              profile={profile}
              items={recognitions}
              refreshing={refreshing}
              onRefresh={handleRefresh}
              onCreate={async (data) => {
                await createRecognition(user.uid, data);
                await loadWorkspace(user, true);
                showToast('Data berhasil ditambahkan.');
              }}
              onUpdate={async (id, data) => {
                await updateRecognition(id, data);
                await loadWorkspace(user, true);
                showToast('Data berhasil diperbarui.');
              }}
              onDelete={async (id) => {
                await deleteRecognition(id);
                await loadWorkspace(user, true);
                showToast('Data telah dihapus.');
              }}
            />
          )}

          {activePage === 'tiket' && (
            <TicketsView
              profile={profile}
              items={tickets}
              refreshing={refreshing}
              onRefresh={handleRefresh}
              onCreate={async (data) => {
                await createTicket(user.uid, data);
                await loadWorkspace(user, true);
                showToast('Tiket keluhan berhasil dibuat.');
              }}
              onUpdateStatus={async (id, status) => {
                await updateTicketStatus(id, status);
                await loadWorkspace(user, true);
                showToast('Status tiket diperbarui.');
              }}
            />
          )}
        </main>

        <footer className="px-4 sm:px-6 lg:px-8 py-4 border-t border-slate-200 bg-white text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2">
          <span>© 2026 STIKES Andalusia · Lembaga Penelitian dan Pengabdian kepada Masyarakat</span>
          <span>Portal RISET</span>
        </footer>
      </div>

      <ProfileModal
        open={profileModal.open}
        initialTab={profileModal.tab}
        profile={profile}
        onClose={() => setProfileModal((p) => ({ ...p, open: false }))}
        onSave={async (updates) => {
          await updateUserProfile(user.uid, updates);
          await loadWorkspace(user, true);
          showToast('Profil dan keamanan berhasil disimpan.');
        }}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-lg border shadow-lg text-xs font-semibold ${
            toast.tone === 'success'
              ? 'bg-emerald-900 border-emerald-700 text-white'
              : 'bg-red-900 border-red-700 text-white'
          }`}
        >
          {toast.tone === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-300" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 text-red-300" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PortalShell />
    </ErrorBoundary>
  );
}
