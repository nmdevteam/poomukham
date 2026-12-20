import { useEffect, useMemo, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Loader2,
  LogOut,
  QrCode,
  RotateCcw,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { DEFAULT_BANNER_IMAGE, DEFAULT_HERO_IMAGE } from '../data/defaults';
import { TRANSLATIONS } from '../i18n/translations';
import { isFirebaseConfigured } from '../lib/firebase';
import {
  checkIsAdmin,
  markRegistrationCheckedIn,
  saveBannerConfig,
  saveDepartmentsConfig,
  saveHeroConfig,
  signInStaff,
  signOutStaff,
  subscribeAuthState,
  subscribeRegistrations,
} from '../services/campService';
import { UiverseLoader } from './UiverseLoader';
import type {
  BannerConfig,
  CampSettings,
  DepartmentConfig,
  HeroConfig,
  Language,
  RegistrationRecord,
} from '../types/medicamp';

interface AdminPortalProps {
  language: Language;
  settings: CampSettings;
}

type AdminTab = 'registrations' | 'banner' | 'departments';

function csvEscape(value: string | number | boolean | undefined): string {
  const str = String(value ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function AdminPortal({ language, settings }: AdminPortalProps) {
  const copy = TRANSLATIONS[language];

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('registrations');
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [regError, setRegError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [qrInput, setQrInput] = useState('');
  const [qrStatusMsg, setQrStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [bannerDraft, setBannerDraft] = useState<BannerConfig>(settings.banner);
  const [heroDraft, setHeroDraft] = useState<HeroConfig>(
    settings.hero ?? {
      imageUrl: DEFAULT_HERO_IMAGE,
      altText: 'Poomukham Charitable Trust, Kochannur',
      useCustomImage: false,
    }
  );
  const [deptsDraft, setDeptsDraft] = useState<DepartmentConfig[]>(settings.departments);
  const [savingBanner, setSavingBanner] = useState(false);
  const [savingHero, setSavingHero] = useState(false);
  const [savingDepts, setSavingDepts] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [bannerPreviewState, setBannerPreviewState] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [heroPreviewState, setHeroPreviewState] = useState<'loading' | 'loaded' | 'error'>('loading');

  useEffect(() => {
    setBannerDraft(settings.banner);
  }, [settings.banner]);

  useEffect(() => {
    if (settings.hero) {
      setHeroDraft(settings.hero);
    }
  }, [settings.hero]);

  useEffect(() => {
    setDeptsDraft(settings.departments);
  }, [settings.departments]);

  useEffect(() => {
    setBannerPreviewState(bannerDraft.imageUrl?.trim() ? 'loading' : 'error');
  }, [bannerDraft.imageUrl]);

  useEffect(() => {
    const activeHeroUrl =
      heroDraft.useCustomImage && heroDraft.imageUrl?.trim()
        ? heroDraft.imageUrl.trim()
        : DEFAULT_HERO_IMAGE;
    setHeroPreviewState(activeHeroUrl ? 'loading' : 'error');
  }, [heroDraft.imageUrl, heroDraft.useCustomImage]);

  useEffect(() => {
    const unsub = subscribeAuthState(async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const authorized = await checkIsAdmin(currentUser.uid);
        setIsAdmin(authorized);
      } else {
        setIsAdmin(false);
      }
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user || !isAdmin) {
      setRegistrations([]);
      return;
    }
    const unsub = subscribeRegistrations(
      (list) => {
        setRegistrations(list);
        setRegError(null);
      },
      (err) => {
        setRegError(err.message);
      }
    );
    return () => unsub();
  }, [user, isAdmin]);

  const handleSignIn = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInStaff(email, password);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed');
    } finally {
      setSigningIn(false);
    }
  };

  const filteredRegistrations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return registrations.filter((r) => {
      const matchesDept =
        deptFilter === 'all' || r.selectedDepartments.includes(deptFilter);
      if (!matchesDept) return false;
      if (!q) return true;
      return (
        r.registrationId.toLowerCase().includes(q) ||
        r.fullName.toLowerCase().includes(q) ||
        r.mobile.toLowerCase().includes(q) ||
        r.place.toLowerCase().includes(q)
      );
    });
  }, [registrations, searchQuery, deptFilter]);

  const stats = useMemo(() => {
    const total = registrations.length;
    const checkedIn = registrations.filter((r) => r.status === 'checked_in').length;
    const donors = registrations.filter((r) => r.bloodDonationWillingness === 'yes').length;
    const activeClinics = settings.departments.filter((d) => d.active).length;
    return { total, checkedIn, donors, activeClinics };
  }, [registrations, settings.departments]);

  const handleCheckIn = async (record: RegistrationRecord) => {
    if (!record.regKey) return;
    await markRegistrationCheckedIn(record.regKey, record.qrToken);
  };

  const handleVerifyQr = async (e: FormEvent) => {
    e.preventDefault();
    setQrStatusMsg(null);
    let raw = qrInput.trim();
    if (!raw) return;

    // Support pasted JSON from QR scanners
    if (raw.startsWith('{')) {
      try {
        const parsed = JSON.parse(raw) as { token?: string; id?: string };
        raw = parsed.token || parsed.id || raw;
      } catch {
        // Keep raw string
      }
    }

    const found = registrations.find(
      (r) =>
        r.qrToken.toLowerCase() === raw.toLowerCase() ||
        r.registrationId.toLowerCase() === raw.toLowerCase()
    );

    if (!found || !found.regKey) {
      setQrStatusMsg({
        type: 'err',
        text:
          language === 'ml'
            ? 'നൽകിയ QR ടോക്കൺ അല്ലെങ്കിൽ ഐഡി കണ്ടെത്താനായില്ല.'
            : 'No matching registration found for that QR token or ID.',
      });
      return;
    }

    await markRegistrationCheckedIn(found.regKey, found.qrToken);
    setQrStatusMsg({
      type: 'ok',
      text: `${found.registrationId} (${found.fullName}) — ${copy.admin.checkedInBadge}`,
    });
    setQrInput('');
  };

  const handleExportCsv = () => {
    const headers = [
      'Registration ID',
      'Full Name',
      'Age',
      'Gender',
      'Mobile',
      'Email',
      'Place',
      'Has Medical Conditions',
      'Conditions',
      'Medical Notes',
      'Selected Departments',
      'Blood Donor Willingness',
      'Blood Group',
      'Status',
      'Created At',
    ];

    const lines = [headers.join(',')];
    filteredRegistrations.forEach((r) => {
      lines.push(
        [
          csvEscape(r.registrationId),
          csvEscape(r.fullName),
          csvEscape(r.age),
          csvEscape(r.gender),
          csvEscape(r.mobile),
          csvEscape(r.email),
          csvEscape(r.place),
          csvEscape(r.hasMedicalConditions),
          csvEscape((r.medicalConditions ?? []).join('; ')),
          csvEscape(r.medicalNotes),
          csvEscape((r.selectedDepartmentNamesEn ?? []).join('; ')),
          csvEscape(r.bloodDonationWillingness),
          csvEscape(r.bloodGroup),
          csvEscape(r.status),
          csvEscape(new Date(r.createdAt).toISOString()),
        ].join(',')
      );
    });

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `medicamp-registrations-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSaveBanner = async (e: FormEvent) => {
    e.preventDefault();
    setSavingBanner(true);
    setSaveFeedback(null);
    try {
      await saveBannerConfig(bannerDraft);
      setSaveFeedback(copy.admin.savedNotice);
    } finally {
      setSavingBanner(false);
    }
  };

  const handleSaveHero = async (e: FormEvent) => {
    e.preventDefault();
    setSavingHero(true);
    setSaveFeedback(null);
    try {
      await saveHeroConfig(heroDraft);
      setSaveFeedback(copy.admin.savedNotice);
    } finally {
      setSavingHero(false);
    }
  };

  const handleSaveDepartments = async (e: FormEvent) => {
    e.preventDefault();
    setSavingDepts(true);
    setSaveFeedback(null);
    try {
      await saveDepartmentsConfig(deptsDraft);
      setSaveFeedback(copy.admin.savedNotice);
    } finally {
      setSavingDepts(false);
    }
  };

  if (!isFirebaseConfigured) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-6 text-amber-950">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-bold">{copy.admin.title}</h2>
              <p className="mt-2 text-sm leading-relaxed">{copy.form.firebaseMissingNotice}</p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (authLoading) {
    return (
      <div className="flex min-h-[55vh] items-center justify-center px-4">
        <UiverseLoader
          size="md"
          label={language === 'ml' ? 'പരിശോധിക്കുന്നു...' : 'Verifying access...'}
        />
      </div>
    );
  }

  if (!user) {
    return (
      <section className="mx-auto max-w-md px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <h1 className="text-xl font-bold text-slate-900">{copy.admin.signInHeading}</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{copy.admin.signInDesc}</p>

          <form onSubmit={handleSignIn} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-sm font-semibold text-slate-800">
                {copy.admin.emailLabel}
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 min-h-[46px] w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-semibold text-slate-800"
              >
                {copy.admin.passwordLabel}
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 min-h-[46px] w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
              />
            </div>

            {authError && (
              <p role="alert" className="flex items-center gap-1.5 text-xs font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{authError}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={signingIn}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 disabled:opacity-60"
            >
              {signingIn && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>{signingIn ? copy.admin.signingIn : copy.admin.signInButton}</span>
            </button>
          </form>
        </div>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="mx-auto max-w-lg px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-rose-200 bg-white p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-rose-700" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-bold text-slate-900">{copy.admin.title}</h2>
              <p className="mt-2 text-sm text-slate-600">{copy.admin.unauthorizedNotice}</p>
              <p className="mt-2 font-mono text-xs text-slate-500">UID: {user.uid}</p>
              <button
                type="button"
                onClick={() => signOutStaff()}
                className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-50"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>{copy.admin.signOut}</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{copy.admin.title}</h1>
          <p className="mt-1 text-sm text-slate-600">{copy.admin.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => signOutStaff()}
          className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>{copy.admin.signOut}</span>
        </button>
      </div>

      {/* 4-column metric strip */}
      <div className="mt-6 grid grid-cols-2 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <div className="px-5 py-4">
          <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {stats.total}
          </div>
          <div className="mt-0.5 text-xs text-slate-600">
            {copy.admin.metrics.totalRegistrations}
          </div>
        </div>
        <div className="px-5 py-4">
          <div className="font-mono text-2xl font-bold text-teal-700 tabular-nums">
            {stats.checkedIn}
          </div>
          <div className="mt-0.5 text-xs text-slate-600">{copy.admin.metrics.checkedIn}</div>
        </div>
        <div className="px-5 py-4">
          <div className="font-mono text-2xl font-bold text-rose-700 tabular-nums">
            {stats.donors}
          </div>
          <div className="mt-0.5 text-xs text-slate-600">{copy.admin.metrics.bloodDonors}</div>
        </div>
        <div className="px-5 py-4">
          <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {stats.activeClinics} / 10
          </div>
          <div className="mt-0.5 text-xs text-slate-600">
            {copy.admin.metrics.activeDepartments}
          </div>
        </div>
      </div>

      {/* Interactive Tabs */}
      <div className="mt-6 flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1">
        {(
          [
            { key: 'registrations', label: copy.admin.tabs.registrations },
            { key: 'banner', label: copy.admin.tabs.banner },
            { key: 'departments', label: copy.admin.tabs.departments },
          ] as Array<{ key: AdminTab; label: string }>
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => {
              setActiveTab(tab.key);
              setSaveFeedback(null);
            }}
            className={`min-h-[40px] flex-1 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-colors sm:flex-none sm:text-sm ${
              activeTab === tab.key
                ? 'bg-white text-slate-950 shadow-sm'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {saveFeedback && (
        <div
          role="status"
          className="mt-4 flex items-center gap-2 rounded-xl border border-teal-300 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-900"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
          <span>{saveFeedback}</span>
        </div>
      )}

      {/* TAB 1: Registrations & QR Verification */}
      {activeTab === 'registrations' && (
        <div className="mt-6 space-y-6">
          {/* Quick QR Verification */}
          <form
            onSubmit={handleVerifyQr}
            className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
          >
            <label htmlFor="qr-verify-input" className="block text-sm font-semibold text-slate-900">
              {copy.admin.verifyQrLabel}
            </label>
            <div className="mt-2.5 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <QrCode
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="qr-verify-input"
                  type="text"
                  value={qrInput}
                  onChange={(e) => setQrInput(e.target.value)}
                  placeholder={copy.admin.verifyQrPlaceholder}
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white pr-3.5 pl-10 font-mono text-sm focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                />
              </div>
              <button
                type="submit"
                className="min-h-[44px] shrink-0 whitespace-nowrap rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
              >
                {copy.admin.verifyQrButton}
              </button>
            </div>
            {qrStatusMsg && (
              <p
                role="status"
                className={`mt-2.5 text-xs font-semibold ${
                  qrStatusMsg.type === 'ok' ? 'text-teal-700' : 'text-rose-700'
                }`}
              >
                {qrStatusMsg.text}
              </p>
            )}
          </form>

          {/* Filter & Table */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={copy.admin.searchPlaceholder}
                  className="min-h-[42px] w-full rounded-xl border border-slate-300 pr-3.5 pl-10 text-sm focus:border-teal-700 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                  aria-label={copy.admin.filterAllDepartments}
                  className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
                >
                  <option value="all">{copy.admin.filterAllDepartments}</option>
                  {settings.departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {language === 'ml' ? d.nameMl : d.nameEn}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>{copy.admin.exportCsv}</span>
                </button>
              </div>
            </div>

            {regError && (
              <div className="border-b border-rose-200 bg-rose-50 px-5 py-3 text-xs text-rose-800">
                {regError}
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Participant</th>
                    <th className="px-4 py-3">Mobile</th>
                    <th className="px-4 py-3">Clinics</th>
                    <th className="px-4 py-3">Blood Group</th>
                    <th className="px-4 py-3">Blood Donor</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredRegistrations.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-sm text-slate-500">
                        No registrations matching current filters.
                      </td>
                    </tr>
                  ) : (
                    filteredRegistrations.map((reg) => (
                      <tr key={reg.regKey ?? reg.registrationId} className="hover:bg-slate-50/70">
                        <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-slate-900 tabular-nums">
                          {reg.registrationId}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-semibold text-slate-900">
                            {reg.fullName} · {reg.age}
                          </div>
                          <div className="text-xs text-slate-500">{reg.place}</div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-slate-700 tabular-nums">
                          {reg.mobile}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-700">
                          {(language === 'ml'
                            ? reg.selectedDepartmentNamesMl
                            : reg.selectedDepartmentNamesEn
                          ).join(' · ')}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-slate-900">
                          {reg.bloodGroup || '—'}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs font-medium capitalize text-slate-700">
                          {reg.bloodDonationWillingness}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right">
                          {reg.status === 'checked_in' ? (
                            <span className="text-xs font-semibold text-teal-700">
                              {copy.admin.checkedInBadge}
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleCheckIn(reg)}
                              className="min-h-[36px] rounded-lg border border-teal-700 px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-50"
                            >
                              {copy.admin.checkInButton}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Banner & Hero Images */}
      {activeTab === 'banner' && (
        <div className="mt-6 space-y-6">
          {/* Card 1: Registration Form Top Banner */}
          <form
            onSubmit={handleSaveBanner}
            className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Registration Form Top Banner
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  Change the banner image URL and details shown above the medical camp registration form.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setBannerDraft({ ...bannerDraft, imageUrl: DEFAULT_BANNER_IMAGE })
                }
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Default Image</span>
              </button>
            </div>

            {/* Live Banner Preview (exact image-top, text-bottom card layout) */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              {bannerDraft.visible && (
                <div className="relative min-h-[160px] w-full overflow-hidden border-b border-slate-200 bg-slate-100">
                  {bannerPreviewState === 'loading' && (
                    <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-50">
                      <UiverseLoader size="sm" label="Loading preview..." />
                    </div>
                  )}
                  {bannerDraft.imageUrl?.trim() && bannerPreviewState !== 'error' ? (
                    <img
                      src={bannerDraft.imageUrl.trim()}
                      alt="Banner preview"
                      referrerPolicy="no-referrer"
                      onLoad={() => setBannerPreviewState('loaded')}
                      onError={() => setBannerPreviewState('error')}
                      className={`block max-h-[260px] w-full object-cover object-center transition-opacity duration-200 ${
                        bannerPreviewState === 'loaded' ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  ) : (
                    <div className="flex h-40 flex-col items-center justify-center gap-2 text-slate-500">
                      <ImageIcon className="h-7 w-7" aria-hidden="true" />
                      <p className="text-xs font-medium">
                        {bannerDraft.imageUrl?.trim()
                          ? 'Could not load image from this URL. Please check the link.'
                          : 'Enter a public image URL below to preview the banner.'}
                      </p>
                    </div>
                  )}
                </div>
              )}
              <div className="bg-white p-4 sm:p-5">
                <p className="text-[11px] font-semibold text-teal-800">
                  Live Preview (Registration Form Header)
                </p>
                <p className="mt-1 text-base font-bold text-slate-900">
                  {language === 'ml' ? bannerDraft.titleMl : bannerDraft.titleEn}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {[
                    language === 'ml' ? bannerDraft.dateMl : bannerDraft.dateEn,
                    language === 'ml' ? bannerDraft.venueMl : bannerDraft.venueEn,
                  ]
                    .filter((x) => x?.trim())
                    .join(' · ')}
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="admin-banner-url"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Banner Image URL (paste any public HTTPS link or local image path)
                </label>
                <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                  <input
                    id="admin-banner-url"
                    type="text"
                    inputMode="url"
                    placeholder="https://example.com/medical-camp-banner.jpg"
                    value={bannerDraft.imageUrl}
                    onChange={(e) => setBannerDraft({ ...bannerDraft, imageUrl: e.target.value })}
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 font-mono text-xs focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                  />
                  {bannerDraft.imageUrl && (
                    <button
                      type="button"
                      onClick={() => setBannerDraft({ ...bannerDraft, imageUrl: '' })}
                      className="min-h-[44px] shrink-0 rounded-xl border border-slate-300 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Title (English)</label>
                <input
                  type="text"
                  required
                  value={bannerDraft.titleEn}
                  onChange={(e) => setBannerDraft({ ...bannerDraft, titleEn: e.target.value })}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Title (Malayalam)</label>
                <input
                  type="text"
                  required
                  value={bannerDraft.titleMl}
                  onChange={(e) => setBannerDraft({ ...bannerDraft, titleMl: e.target.value })}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Subtitle (English)</label>
                <textarea
                  rows={2}
                  value={bannerDraft.subtitleEn}
                  onChange={(e) => setBannerDraft({ ...bannerDraft, subtitleEn: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Subtitle (Malayalam)</label>
                <textarea
                  rows={2}
                  value={bannerDraft.subtitleMl}
                  onChange={(e) => setBannerDraft({ ...bannerDraft, subtitleMl: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Date (English)</label>
                <input
                  type="text"
                  value={bannerDraft.dateEn}
                  onChange={(e) => setBannerDraft({ ...bannerDraft, dateEn: e.target.value })}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Date (Malayalam)</label>
                <input
                  type="text"
                  value={bannerDraft.dateMl}
                  onChange={(e) => setBannerDraft({ ...bannerDraft, dateMl: e.target.value })}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Venue (English)</label>
                <input
                  type="text"
                  value={bannerDraft.venueEn}
                  onChange={(e) => setBannerDraft({ ...bannerDraft, venueEn: e.target.value })}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Venue (Malayalam)</label>
                <input
                  type="text"
                  value={bannerDraft.venueMl}
                  onChange={(e) => setBannerDraft({ ...bannerDraft, venueMl: e.target.value })}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-800">
              <input
                type="checkbox"
                checked={bannerDraft.visible}
                onChange={(e) => setBannerDraft({ ...bannerDraft, visible: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-teal-700"
              />
              <span>Show Banner Image on Public Registration Page</span>
            </label>

            <button
              type="submit"
              disabled={savingBanner}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-teal-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
            >
              {savingBanner && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>{copy.admin.saveBanner}</span>
            </button>
          </form>

          {/* Card 2: Landing Page Hero Image */}
          <form
            onSubmit={handleSaveHero}
            className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Landing Page Hero Image
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  Optionally override the main hero image on the Poomukham homepage. Defaults to the official Poomukham hero photograph.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setHeroDraft({
                    imageUrl: DEFAULT_HERO_IMAGE,
                    altText: 'Poomukham Charitable Trust, Kochannur',
                    useCustomImage: false,
                  })
                }
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset to Default Image</span>
              </button>
            </div>

            {/* Live Hero Image Preview */}
            <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-[#FAF8F3] p-6">
              <div className="relative flex min-h-[140px] w-full max-w-[460px] items-center justify-center overflow-hidden rounded-md border border-[#DED6C7] bg-white shadow-sm">
                {heroPreviewState === 'loading' && (
                  <div className="absolute inset-0 z-10 flex items-center justify-center bg-white">
                    <UiverseLoader size="sm" />
                  </div>
                )}
                {heroPreviewState === 'error' ? (
                  <div className="flex flex-col items-center gap-2 py-6 text-center text-slate-500">
                    <ImageIcon className="h-7 w-7" aria-hidden="true" />
                    <p className="text-xs font-medium">
                      Could not load hero image URL. The default hero photograph will be shown as fallback.
                    </p>
                  </div>
                ) : (
                  <img
                    src={
                      heroDraft.useCustomImage && heroDraft.imageUrl?.trim()
                        ? heroDraft.imageUrl.trim()
                        : DEFAULT_HERO_IMAGE
                    }
                    alt={heroDraft.altText || 'Poomukham Charitable Trust hero preview'}
                    referrerPolicy="no-referrer"
                    onLoad={() => setHeroPreviewState('loaded')}
                    onError={() => setHeroPreviewState('error')}
                    className={`max-h-[240px] w-full object-cover transition-opacity duration-200 ${
                      heroPreviewState === 'loaded' ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                )}
              </div>
              <p className="mt-3 text-xs text-slate-600">
                {heroDraft.useCustomImage && heroDraft.imageUrl?.trim()
                  ? 'Showing custom hero image URL'
                  : 'Showing default Poomukham hero photograph'}
              </p>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-800">
              <input
                type="checkbox"
                checked={heroDraft.useCustomImage}
                onChange={(e) =>
                  setHeroDraft({ ...heroDraft, useCustomImage: e.target.checked })
                }
                className="h-4 w-4 rounded border-slate-300 text-teal-700"
              />
              <span>Use custom hero image on Landing Page</span>
            </label>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="admin-hero-url"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Hero Image URL
                </label>
                <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                  <input
                    id="admin-hero-url"
                    type="text"
                    inputMode="url"
                    placeholder="https://example.com/hero-image.jpg"
                    value={heroDraft.imageUrl}
                    onChange={(e) =>
                      setHeroDraft({
                        ...heroDraft,
                        imageUrl: e.target.value,
                        useCustomImage: e.target.value.trim().length > 0 ? true : heroDraft.useCustomImage,
                      })
                    }
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 font-mono text-xs focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                  />
                  {heroDraft.imageUrl && heroDraft.imageUrl !== DEFAULT_HERO_IMAGE && (
                    <button
                      type="button"
                      onClick={() =>
                        setHeroDraft({ ...heroDraft, imageUrl: DEFAULT_HERO_IMAGE, useCustomImage: false })
                      }
                      className="min-h-[44px] shrink-0 rounded-xl border border-slate-300 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Use Default
                    </button>
                  )}
                </div>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="admin-hero-alt"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Image Description / Alt Text (Optional)
                </label>
                <input
                  id="admin-hero-alt"
                  type="text"
                  placeholder="Poomukham Charitable Trust"
                  value={heroDraft.altText ?? ''}
                  onChange={(e) => setHeroDraft({ ...heroDraft, altText: e.target.value })}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingHero}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-teal-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
            >
              {savingHero && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>Save Hero Image Settings</span>
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: 10 Configurable Doctor Departments */}
      {activeTab === 'departments' && (
        <form onSubmit={handleSaveDepartments} className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4">
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Doctor Name Visibility on Registration Form
              </p>
              <p className="mt-0.5 text-xs text-slate-600">
                Hide doctor names to show only the department name to visitors. Remember to save changes.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setDeptsDraft((prev) => prev.map((d) => ({ ...d, showDoctor: true })))
                }
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-teal-700 hover:bg-teal-50/60"
              >
                <Eye className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                <span>Show All Doctors</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setDeptsDraft((prev) => prev.map((d) => ({ ...d, showDoctor: false })))
                }
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-slate-500 hover:bg-slate-100"
              >
                <EyeOff className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
                <span>Hide All Doctors</span>
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {deptsDraft.map((dept, index) => {
              const isDoctorVisible = dept.showDoctor !== false;
              return (
                <div
                  key={dept.id}
                  className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-teal-700 tabular-nums">
                      Department {String(dept.order).padStart(2, '0')}
                    </span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        aria-pressed={isDoctorVisible}
                        onClick={() => {
                          const updated = [...deptsDraft];
                          updated[index] = { ...dept, showDoctor: !isDoctorVisible };
                          setDeptsDraft(updated);
                        }}
                        className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                          isDoctorVisible
                            ? 'border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100'
                            : 'border-slate-300 bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {isDoctorVisible ? (
                          <>
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Doctor Shown</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Doctor Hidden</span>
                          </>
                        )}
                      </button>

                      <label className="flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-700">
                        <input
                          type="checkbox"
                          checked={dept.active}
                          onChange={(e) => {
                            const updated = [...deptsDraft];
                            updated[index] = { ...dept, active: e.target.checked };
                            setDeptsDraft(updated);
                          }}
                          className="h-4 w-4 rounded border-slate-300 text-teal-700"
                        />
                        <span>Active</span>
                      </label>
                    </div>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <input
                      type="text"
                      value={dept.nameEn}
                      aria-label={`Department ${dept.order} English Name`}
                      onChange={(e) => {
                        const updated = [...deptsDraft];
                        updated[index] = { ...dept, nameEn: e.target.value };
                        setDeptsDraft(updated);
                      }}
                      placeholder="Name (EN)"
                      className="min-h-[40px] rounded-lg border border-slate-300 px-3 text-xs font-semibold"
                    />
                    <input
                      type="text"
                      value={dept.nameMl}
                      aria-label={`Department ${dept.order} Malayalam Name`}
                      onChange={(e) => {
                        const updated = [...deptsDraft];
                        updated[index] = { ...dept, nameMl: e.target.value };
                        setDeptsDraft(updated);
                      }}
                      placeholder="Name (ML)"
                      className="min-h-[40px] rounded-lg border border-slate-300 px-3 text-xs font-semibold"
                    />
                    <input
                      type="text"
                      value={dept.doctorEn}
                      aria-label={`Department ${dept.order} Doctor EN`}
                      onChange={(e) => {
                        const updated = [...deptsDraft];
                        updated[index] = { ...dept, doctorEn: e.target.value };
                        setDeptsDraft(updated);
                      }}
                      placeholder="Doctor (EN)"
                      className={`min-h-[40px] rounded-lg border px-3 text-xs transition-opacity ${
                        isDoctorVisible
                          ? 'border-slate-300 bg-white'
                          : 'border-slate-200 bg-slate-50 text-slate-400'
                      }`}
                    />
                    <input
                      type="text"
                      value={dept.doctorMl}
                      aria-label={`Department ${dept.order} Doctor ML`}
                      onChange={(e) => {
                        const updated = [...deptsDraft];
                        updated[index] = { ...dept, doctorMl: e.target.value };
                        setDeptsDraft(updated);
                      }}
                      placeholder="Doctor (ML)"
                      className={`min-h-[40px] rounded-lg border px-3 text-xs transition-opacity ${
                        isDoctorVisible
                          ? 'border-slate-300 bg-white'
                          : 'border-slate-200 bg-slate-50 text-slate-400'
                      }`}
                    />
                  </div>

                  {!isDoctorVisible && (
                    <p className="text-[11px] text-slate-500">
                      Doctor name is hidden on the registration form — visitors see only the department name.
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="submit"
            disabled={savingDepts}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-teal-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
          >
            {savingDepts && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>{copy.admin.saveDepartments}</span>
          </button>
        </form>
      )}
    </section>
  );
}
