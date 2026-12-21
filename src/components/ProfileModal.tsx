import React, { useEffect, useState } from 'react';
import { ShieldCheck, ShieldAlert } from 'lucide-react';
import { Modal } from './Modal';
import {
  JABATAN_FUNGSIONAL_LIST,
  STIKES_PRODI_LIST,
  UserProfile,
} from '../types/portal';

interface ProfileModalProps {
  open: boolean;
  initialTab: 'profil' | 'keamanan';
  profile: UserProfile;
  onClose: () => void;
  onSave: (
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
  ) => Promise<void>;
}

export function ProfileModal({
  open,
  initialTab,
  profile,
  onClose,
  onSave,
}: ProfileModalProps) {
  const [tab, setTab] = useState<'profil' | 'keamanan'>(initialTab);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    displayName: profile.displayName,
    nidn: profile.nidn,
    email: profile.email,
    phone: profile.phone,
    jabatanFungsional: profile.jabatanFungsional,
    skJabatan: profile.skJabatan,
    prodi: profile.prodi,
    scholarId: profile.scholarId,
    mfaEnabled: profile.mfaEnabled,
  });

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setForm({
        displayName: profile.displayName,
        nidn: profile.nidn,
        email: profile.email,
        phone: profile.phone,
        jabatanFungsional: profile.jabatanFungsional,
        skJabatan: profile.skJabatan,
        prodi: profile.prodi,
        scholarId: profile.scholarId,
        mfaEnabled: profile.mfaEnabled,
      });
    }
  }, [open, initialTab, profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Profil & Keamanan Akun Dosen"
      subtitle="Perbarui identitas akademik serta preferensi autentikasi dua faktor (MFA)"
      size="lg"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            form="profile-form"
            disabled={saving}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#163A5F] disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </>
      }
    >
      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg mb-5 w-fit">
        <button
          type="button"
          onClick={() => setTab('profil')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
            tab === 'profil'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Profil Akademik
        </button>
        <button
          type="button"
          onClick={() => setTab('keamanan')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
            tab === 'keamanan'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Keamanan & MFA
        </button>
      </div>

      <form id="profile-form" onSubmit={handleSubmit} className="space-y-4">
        {tab === 'profil' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Lengkap & Gelar
              </label>
              <input
                type="text"
                required
                value={form.displayName}
                onChange={(e) => setForm({ ...form, displayName: e.target.value })}
                placeholder="Contoh: Ns. Rahma Sari, S.Kep., M.Kep."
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
                placeholder="0412088901"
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
                Email Institusi
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nomor Telepon / WhatsApp
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="0812-xxxx-xxxx"
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Jabatan Fungsional
              </label>
              <select
                value={form.jabatanFungsional}
                onChange={(e) => setForm({ ...form, jabatanFungsional: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              >
                {JABATAN_FUNGSIONAL_LIST.map((j) => (
                  <option key={j} value={j}>
                    {j}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                SK Jabatan Fungsional
              </label>
              <input
                type="text"
                value={form.skJabatan}
                onChange={(e) => setForm({ ...form, skJabatan: e.target.value })}
                placeholder="Contoh: 14 Feb 2025"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Google Scholar ID
              </label>
              <input
                type="text"
                value={form.scholarId}
                onChange={(e) => setForm({ ...form, scholarId: e.target.value })}
                placeholder="Contoh: xYz123AAAAJ"
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2942]"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div
              className={`p-4 rounded-xl border ${
                form.mfaEnabled
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-amber-50 border-amber-200 text-amber-900'
              }`}
            >
              <div className="flex items-start gap-3">
                {form.mfaEnabled ? (
                  <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5 text-emerald-700" />
                ) : (
                  <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-amber-700" />
                )}
                <div>
                  <div className="text-sm font-semibold">
                    {form.mfaEnabled
                      ? 'Multi-Factor Authentication (MFA) Diaktifkan'
                      : 'Multi-Factor Authentication (MFA) Belum Aktif'}
                  </div>
                  <p className="text-xs mt-1 leading-relaxed opacity-90">
                    MFA menambah lapisan perlindungan ekstra terhadap phishing, pencurian kata sandi, dan akses tidak sah pada akun portal riset Anda.
                  </p>
                </div>
              </div>
            </div>

            <label className="flex items-center justify-between gap-4 p-4 rounded-xl border border-slate-200 bg-white cursor-pointer hover:bg-slate-50 transition-colors">
              <div>
                <div className="text-sm font-semibold text-slate-900">
                  Tandai Verifikasi MFA pada Akun Portal
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  Pastikan 2-Step Verification juga telah aktif pada akun Google Anda.
                </div>
              </div>
              <input
                type="checkbox"
                checked={form.mfaEnabled}
                onChange={(e) => setForm({ ...form, mfaEnabled: e.target.checked })}
                className="w-5 h-5 accent-[#0F2942] rounded cursor-pointer shrink-0"
              />
            </label>
          </div>
        )}
      </form>
    </Modal>
  );
}
