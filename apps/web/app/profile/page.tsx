'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useUser, useClerk } from '@clerk/nextjs';
import { useAppStore } from '../../lib/store';
import { useTranslation } from '../../lib/i18n';
import { apiClient } from '../../lib/api-client';
import type {
  OrganisationCapability,
  SectorCode,
  SectorAccreditationRecord,
} from '@mobility-nexus/types';
import AppHeader from '../../components/layout/AppHeader';
import AppFooter from '../../components/layout/AppFooter';

const ALL_CAPABILITIES: Array<{
  code: OrganisationCapability;
  icon: string;
  labelTr: string;
  labelEn: string;
  descTr: string;
  descEn: string;
}> = [
    {
      code: 'SENDING',
      icon: '✈️',
      labelTr: 'Gönderici Kurum',
      labelEn: 'Sending Institution',
      descTr: 'KA121/KA122 projeleri oluşturur, öğrenci/personel gönderir.',
      descEn: 'Creates KA121/KA122 projects and sends learners/staff.',
    },
    {
      code: 'HOSTING',
      icon: '🏢',
      labelTr: 'Ev Sahibi Kurum',
      labelEn: 'Host Institution',
      descTr: 'Kurs, işbaşı gözlem ve staj kontenjanı açar, başvuru alır.',
      descEn: 'Publishes courses, job shadowing and traineeship slots.',
    },
    {
      code: 'PARTNER',
      icon: '🤝',
      labelTr: 'Proje Ortağı',
      labelEn: 'Project Partner',
      descTr: 'Kurum rehberinde görünür, KA2/konsorsiyum ortaklığı kurar.',
      descEn: 'Listed in directory for KA2 and consortium partnerships.',
    },
  ];

const ALL_SECTORS: Array<{
  code: SectorCode;
  labelTr: string;
  labelEn: string;
}> = [
    { code: 'VET', labelTr: 'Mesleki Eğitim (VET)', labelEn: 'Vocational Education (VET)' },
    { code: 'SCH', labelTr: 'Okul Eğitimi (SCH)', labelEn: 'School Education (SCH)' },
    { code: 'ADU', labelTr: 'Yetişkin Eğitimi (ADU)', labelEn: 'Adult Education (ADU)' },
    { code: 'YOU', labelTr: 'Gençlik (YOU)', labelEn: 'Youth (YOU)' },
    { code: 'HED', labelTr: 'Yükseköğretim (HED)', labelEn: 'Higher Education (HED)' },
  ];

export default function ProfilePage() {
  const { user, isLoaded, isSignedIn } = useUser();
  const { signOut, openUserProfile } = useClerk();
  const {
    currentOrg,
    currentHost,
    orgType,
    userRole,
    isOnboarded,
    setCurrentOrg,
    linkHostProfile,
  } = useAppStore();
  const { t, locale } = useTranslation();

  useEffect(() => {
    document.title =
      locale === 'tr'
        ? 'Kullanıcı Profili | ErasmusMobility'
        : 'User Profile | ErasmusMobility';
  }, [locale]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [imageNotice, setImageNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Multi-Role, Multi-Sector & Accreditation Management State
  const [capabilities, setCapabilities] = useState<OrganisationCapability[]>(['SENDING']);
  const [sectors, setSectors] = useState<SectorCode[]>(['VET']);
  const [sectorAccreditations, setSectorAccreditations] = useState<
    Partial<Record<SectorCode, SectorAccreditationRecord>>
  >({});
  const [isSavingOrgMeta, setIsSavingOrgMeta] = useState(false);
  const [orgMetaNotice, setOrgMetaNotice] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Host Completion Wizard State (when HOSTING capability is enabled without a host profile)
  const [hostType, setHostType] = useState('SCHOOL');
  const [hostMaxLearners, setHostMaxLearners] = useState(8);
  const [hostAccommodation, setHostAccommodation] = useState(true);
  const [hostMinorLearners, setHostMinorLearners] = useState(false);
  const [hostPrimarySector, setHostPrimarySector] = useState<SectorCode>('VET');
  const [hostContactEmail, setHostContactEmail] = useState('');
  const [isSavingHostWizard, setIsSavingHostWizard] = useState(false);
  const [hostWizardNotice, setHostWizardNotice] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    if (currentOrg) {
      const nextCaps: OrganisationCapability[] =
        Array.isArray(currentOrg.capabilities) && currentOrg.capabilities.length > 0
          ? currentOrg.capabilities
          : ['SENDING'];
      const nextSectors: SectorCode[] =
        Array.isArray(currentOrg.sectors) && currentOrg.sectors.length > 0
          ? currentOrg.sectors
          : ['VET'];
      setCapabilities(nextCaps);
      setSectors(nextSectors);
      setSectorAccreditations(currentOrg.sectorAccreditations || {});
      setHostPrimarySector(nextSectors[0] || 'VET');
    } else if (currentHost) {
      setCapabilities(['HOSTING']);
      const hSectors =
        Array.isArray(currentHost.sectors) && currentHost.sectors.length > 0
          ? currentHost.sectors
          : ['VET'];
      setSectors(hSectors);
    }
  }, [currentOrg, currentHost]);

  useEffect(() => {
    if (user?.primaryEmailAddress?.emailAddress && !hostContactEmail) {
      setHostContactEmail(user.primaryEmailAddress.emailAddress);
    }
  }, [user, hostContactEmail]);

  const toggleCapability = (cap: OrganisationCapability) => {
    setCapabilities((prev) => {
      if (prev.includes(cap)) {
        if (prev.length === 1) return prev; // En az 1 rol aktif kalmalı
        return prev.filter((c) => c !== cap);
      }
      return [...prev, cap];
    });
  };

  const toggleSector = (sec: SectorCode) => {
    setSectors((prev) => {
      if (prev.includes(sec)) {
        if (prev.length === 1) return prev; // En az 1 sektör seçili kalmalı
        return prev.filter((s) => s !== sec);
      }
      return [...prev, sec];
    });
  };

  const updateSectorAccreditation = (
    sec: SectorCode,
    field: keyof SectorAccreditationRecord,
    value: string | boolean
  ) => {
    setSectorAccreditations((prev) => ({
      ...prev,
      [sec]: {
        status: prev[sec]?.status || 'UNKNOWN',
        ...(prev[sec] || {}),
        [field]: value,
      },
    }));
  };

  const handleSaveOrgCapabilitiesAndSectors = async () => {
    if (!currentOrg) return;
    try {
      setIsSavingOrgMeta(true);
      setOrgMetaNotice(null);

      const hasAnyYes = sectors.some(
        (s) => sectorAccreditations[s]?.status === 'YES'
      );

      const { data: updated } = await apiClient.updateOrganisation(currentOrg.id, {
        name: currentOrg.name,
        oid: currentOrg.oid || undefined,
        city: currentOrg.city || undefined,
        countryCode: currentOrg.countryCode || 'TR',
        accreditationStatus: hasAnyYes
          ? 'YES'
          : currentOrg.accreditationStatus || 'UNKNOWN',
        sectors,
        capabilities,
        sectorAccreditations,
        userId: user?.id,
      });

      const mergedOrg = {
        ...currentOrg,
        ...updated,
        sectors,
        capabilities,
        sectorAccreditations,
      };
      setCurrentOrg(mergedOrg, userRole || 'ORG_ADMIN');

      setOrgMetaNotice({
        type: 'success',
        message:
          locale === 'tr'
            ? 'Kurumsal roller, sektörler ve akreditasyon bilgileri güncellendi.'
            : 'Organisation roles, sectors and accreditations updated.',
      });
    } catch (err: any) {
      setOrgMetaNotice({
        type: 'error',
        message:
          err?.message ||
          (locale === 'tr'
            ? 'Güncelleme sırasında bir hata oluştu.'
            : 'Failed to update organisation.'),
      });
    } finally {
      setIsSavingOrgMeta(false);
    }
  };

  const handleCompleteHostWizard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentOrg) return;
    try {
      setIsSavingHostWizard(true);
      setHostWizardNotice(null);

      const { data: host } = await apiClient.registerHost({
        name: currentOrg.name,
        organisationType: hostType,
        countryCode: currentOrg.countryCode || 'TR',
        city: currentOrg.city || 'İstanbul',
        registeredAddress: `${currentOrg.city || ''}, ${currentOrg.countryCode || 'TR'}`,
        yearEstablished: 2015,
        oid: currentOrg.oid || 'E10000000',
        websiteUrl: 'https://example.org',
        generalEmail: hostContactEmail || userEmail || 'info@example.org',
        telephone: '+90 000 000 00 00',
        primarySector: hostPrimarySector,
        sectors,
        contactPerson: user?.fullName || currentOrg.name,
        contactTitle: 'Erasmus+ Coordinator',
        contactEmail: hostContactEmail || userEmail || 'info@example.org',
        consentPublicDisplay: true,
        maxLearnersPerTerm: Number(hostMaxLearners) || 6,
        totalAnnualCapacity: (Number(hostMaxLearners) || 6) * 3,
        activities: ['JOB_SHADOWING', 'TRAINING_COURSES', 'VET_TRAINEESHIPS'],
        userId: user?.id,
        userEmail,
        userFullName: user?.fullName || undefined,
      });

      const enrichedHost = {
        ...host,
        accommodationProvided: hostAccommodation,
        acceptsMinorLearners: hostMinorLearners,
      };
      linkHostProfile(enrichedHost);

      setHostWizardNotice({
        type: 'success',
        message:
          locale === 'tr'
            ? 'Ev Sahibi profil alanları tamamlandı! Artık Ev Sahibi Portalını kullanabilirsiniz.'
            : 'Host profile completed! You can now use the Host Portal.',
      });
    } catch (err: any) {
      setHostWizardNotice({
        type: 'error',
        message:
          err?.message ||
          (locale === 'tr'
            ? 'Ev Sahibi profili kaydedilemedi.'
            : 'Failed to save host profile.'),
      });
    } finally {
      setIsSavingHostWizard(false);
    }
  };

  // Platform Admin verification check
  const adminEmails = (
    process.env.NEXT_PUBLIC_ADMIN_EMAILS ||
    'ibrahimdogan.js@gmail.com'
  )
    .toLowerCase()
    .split(',')
    .map((e) => e.trim());

  const userEmail = user?.primaryEmailAddress?.emailAddress?.toLowerCase() || '';
  const userRoleMeta = (user?.publicMetadata?.role as string)?.toUpperCase();

  const isAdmin = Boolean(
    isSignedIn &&
    (userRoleMeta === 'SUPER_ADMIN' ||
      userRoleMeta === 'ADMIN' ||
      userRoleMeta === 'PLATFORM_ADMIN' ||
      user?.publicMetadata?.isAdmin === true ||
      (userEmail && adminEmails.includes(userEmail)))
  );

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setImageNotice({
        type: 'error',
        message: locale === 'tr' ? 'Fotoğraf boyutu 5 MB\'tan küçük olmalıdır.' : 'Image size must be under 5 MB.',
      });
      return;
    }

    try {
      setIsUploadingImage(true);
      setImageNotice(null);
      if (user && 'setProfileImage' in user) {
        await (user as any).setProfileImage({ file });
        await user.reload();
        setImageNotice({
          type: 'success',
          message: locale === 'tr' ? 'Profil fotoğrafınız başarıyla güncellendi!' : 'Profile photo updated successfully!',
        });
      }
    } catch (err: any) {
      console.error('Failed to upload profile image:', err);
      setImageNotice({
        type: 'error',
        message: err?.message || (locale === 'tr' ? 'Fotoğraf yüklenemedi. Lütfen tekrar deneyin.' : 'Failed to upload photo.'),
      });
    } finally {
      setIsUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemoveImage = async () => {
    if (
      !confirm(
        locale === 'tr'
          ? 'Profil fotoğrafınızı kaldırmak istediğinize emin misiniz?'
          : 'Are you sure you want to remove your profile photo?'
      )
    )
      return;

    try {
      setIsUploadingImage(true);
      setImageNotice(null);
      if (user && 'setProfileImage' in user) {
        await (user as any).setProfileImage({ file: null });
        await user.reload();
        setImageNotice({
          type: 'success',
          message: locale === 'tr' ? 'Profil fotoğrafınız kaldırıldı.' : 'Profile photo removed.',
        });
      }
    } catch (err: any) {
      console.error('Failed to remove profile image:', err);
      setImageNotice({
        type: 'error',
        message: err?.message || (locale === 'tr' ? 'Fotoğraf kaldırılamadı.' : 'Failed to remove photo.'),
      });
    } finally {
      setIsUploadingImage(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans text-slate-900 selection:bg-slate-200">
      <AppHeader />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8 animate-fadeIn">
        {/* Navigation Breadcrumb & Back */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-950 transition-colors"
          >
            <span>{t.profile.backHome}</span>
          </Link>

          <span className="text-xs font-bold text-slate-400">
            ErasmusMobility • EMaaS v1.0
          </span>
        </div>

        {/* Status Notice if image upload or error */}
        {imageNotice && (
          <div
            className={`p-3.5 rounded-xl border text-xs font-bold flex items-center justify-between animate-fadeIn ${imageNotice.type === 'success'
              ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
              : 'bg-rose-50 text-rose-900 border-rose-300'
              }`}
          >
            <span>{imageNotice.message}</span>
            <button
              type="button"
              onClick={() => setImageNotice(null)}
              className="text-xs opacity-60 hover:opacity-100 cursor-pointer ml-2"
            >
              ✕
            </button>
          </div>
        )}

        {/* 1. Profile Header Card (Flat, Zero Gradient) */}
        <div className="bg-white border-2 border-slate-300 rounded-2xl p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-5 flex-wrap">
              {/* Profile Avatar with Direct Upload Trigger */}
              <div className="relative group">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageFileChange}
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="hidden"
                />

                {user?.imageUrl ? (
                  <img
                    src={user.imageUrl}
                    alt={user.fullName || 'User Avatar'}
                    className={`w-20 h-20 rounded-2xl border-2 border-slate-300 object-cover shadow-2xs transition-all ${isUploadingImage ? 'opacity-40 animate-pulse' : ''
                      }`}
                  />
                ) : (
                  <div className="w-20 h-20 rounded-2xl bg-slate-100 border-2 border-slate-300 flex items-center justify-center text-3xl font-black text-slate-800 shadow-2xs">
                    {user?.firstName?.[0] || 'U'}
                  </div>
                )}

                {/* Upload Hover Overlay */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploadingImage}
                  className="absolute inset-0 rounded-2xl bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-[10px] font-bold cursor-pointer"
                  title={locale === 'tr' ? 'Fotoğrafı Değiştir' : 'Change Photo'}
                >
                  <span className="text-base">📷</span>
                  <span>{locale === 'tr' ? 'Değiştir' : 'Change'}</span>
                </button>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-black text-slate-950 m-0 tracking-tight">
                    {user?.fullName || (locale === 'tr' ? 'Kullanıcı' : 'User')}
                  </h1>

                  {/* Role Badge */}
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${isAdmin
                      ? 'bg-slate-900 text-white border-slate-900'
                      : orgType === 'HOST'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                        : orgType === 'SCHOOL'
                          ? 'bg-blue-50 text-blue-800 border-blue-300'
                          : 'bg-slate-100 text-slate-700 border-slate-300'
                      }`}
                  >
                    {isAdmin
                      ? t.profile.roleAdmin
                      : orgType === 'HOST'
                        ? t.profile.roleHost
                        : orgType === 'SCHOOL'
                          ? t.profile.roleSchool
                          : t.profile.roleMember}
                  </span>

                  {/* Active Capability & Sector Badges */}
                  {currentOrg && capabilities.map((cap) => (
                    <span
                      key={cap}
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${cap === 'HOSTING'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : cap === 'PARTNER'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-blue-50 text-blue-800 border-blue-200'
                        }`}
                    >
                      {cap === 'SENDING'
                        ? locale === 'tr' ? 'Gönderici' : 'Sending'
                        : cap === 'HOSTING'
                          ? locale === 'tr' ? 'Ev Sahibi' : 'Host'
                          : locale === 'tr' ? 'Ortak' : 'Partner'}
                    </span>
                  ))}
                  {currentOrg && sectors.map((sec) => (
                    <span
                      key={sec}
                      className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200"
                    >
                      {sec}
                    </span>
                  ))}
                </div>

                <p className="text-xs text-slate-600 m-0 font-medium">
                  {userEmail || 'E-posta belirtilmedi'}
                </p>

                {/* Photo Action Controls */}
                <div className="flex items-center gap-2 pt-1 flex-wrap">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploadingImage}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <span>📷</span>
                    <span>
                      {isUploadingImage
                        ? locale === 'tr'
                          ? 'Yükleniyor...'
                          : 'Uploading...'
                        : locale === 'tr'
                          ? 'Fotoğraf Yükle'
                          : 'Upload Photo'}
                    </span>
                  </button>

                  {user?.imageUrl && (
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      disabled={isUploadingImage}
                      className="px-2 py-1 rounded-lg text-[11px] font-bold text-slate-500 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      {locale === 'tr' ? 'Kaldır' : 'Remove'}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2.5 self-start sm:self-center flex-wrap">
              <button
                type="button"
                onClick={() => openUserProfile()}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl border border-slate-300 transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer"
                title={locale === 'tr' ? 'Clerk Hesap ve Güvenlik Ayarları' : 'Clerk Account & Security Settings'}
              >
                <span>⚙️</span>
                <span>{locale === 'tr' ? 'Hesap Ayarları' : 'Account Settings'}</span>
              </button>

              <button
                type="button"
                onClick={() => signOut({ redirectUrl: '/' })}
                className="px-4 py-2 bg-white hover:bg-slate-100 text-rose-700 font-bold text-xs rounded-xl border border-rose-200 transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer"
              >
                <span>🚪</span>
                <span>{t.profile.signOut}</span>
              </button>
            </div>
          </div>
        </div>

        {/* 2. Personal & Account Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Account Details */}
          <div className="bg-white border-2 border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <span className="text-base">👤</span>
              <h3 className="font-bold text-slate-900 text-sm m-0">
                {t.profile.personalInfo}
              </h3>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500 font-medium">{t.profile.fullName}:</span>
                <span className="font-bold text-slate-900">{user?.fullName || '-'}</span>
              </div>

              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500 font-medium">{t.profile.email}:</span>
                <span className="font-bold text-slate-900">{userEmail || '-'}</span>
              </div>

              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500 font-medium">{locale === 'tr' ? 'E-posta Doğrulandı:' : 'Email Verified:'}</span>
                <span className="font-bold text-emerald-700">{locale === 'tr' ? '✓ Doğrulandı' : '✓ Verified'}</span>
              </div>

              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500 font-medium">{locale === 'tr' ? 'Hesap ID:' : 'Account ID:'}</span>
                <span className="font-mono text-slate-600 text-[11px] truncate max-w-[150px] sm:max-w-none">
                  {user?.id ? user.id.slice(0, 18) + '...' : '-'}
                </span>
              </div>

              <div className="flex justify-between py-1">
                <span className="text-slate-500 font-medium">{locale === 'tr' ? 'Aktif Dil & Bölge:' : 'Active Language & Region:'}</span>
                <span className="font-bold text-slate-900">
                  {locale === 'tr' ? '🇹🇷 Türkçe (TR)' : '🇬🇧 English (EN)'}
                </span>
              </div>
            </div>
          </div>

          {/* Connected Institution Details */}
          <div className="bg-white border-2 border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="text-base">🏛️</span>
                <h3 className="font-bold text-slate-900 text-sm m-0">
                  {t.profile.institutionInfo}
                </h3>
              </div>

              <Link
                href="/onboarding"
                className="text-xs font-bold text-blue-700 hover:text-blue-900 underline"
              >
                {isOnboarded ? (locale === 'tr' ? 'Düzenle' : 'Edit') : (locale === 'tr' ? 'Kaydet' : 'Save')}
              </Link>
            </div>

            {orgType === 'HOST' && currentHost ? (
              <div className="space-y-3 text-xs">
                {currentHost.logoUrl && (
                  <div className="flex items-center justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500 font-medium">{locale === 'tr' ? 'Kurum Logosu:' : 'Institution Logo:'}</span>
                    <img
                      src={currentHost.logoUrl}
                      alt={currentHost.name}
                      className="w-9 h-9 rounded-lg object-contain border border-slate-200 p-0.5 bg-white"
                    />
                  </div>
                )}
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">{locale === 'tr' ? 'Kurum Adı:' : 'Organisation Name:'}</span>
                  <span className="font-bold text-slate-900">{currentHost.name}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">{locale === 'tr' ? 'Ülke / Şehir:' : 'Country / City:'}</span>
                  <span className="font-bold text-slate-900">
                    {currentHost.countryCode} • {currentHost.city}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">{locale === 'tr' ? 'Ana Sektör:' : 'Primary Sector:'}</span>
                  <span className="font-bold text-slate-900">{currentHost.primarySector || (locale === 'tr' ? 'Genel' : 'General')}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">{t.profile.verificationStatus}:</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-900 border border-amber-200">
                    {currentHost.verificationStatus || 'PENDING'}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500 font-medium">{locale === 'tr' ? 'Dönemlik Kapasite:' : 'Seasonal Capacity:'}</span>
                  <span className="font-bold text-slate-900">
                    {currentHost.maxLearnersPerTerm || 4} {locale === 'tr' ? 'Öğrenci' : 'Learners'}
                  </span>
                </div>
              </div>
            ) : currentOrg ? (
              <div className="space-y-3 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">{locale === 'tr' ? 'Kurum Adı:' : 'Organisation Name:'}</span>
                  <span className="font-bold text-slate-900">{currentOrg.name}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">{locale === 'tr' ? 'OID Numarası:' : 'OID Number:'}</span>
                  <span className="font-mono font-bold text-slate-900">
                    {currentOrg.oid || (locale === 'tr' ? 'Belirtilmedi' : 'Not Specified')}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">{locale === 'tr' ? 'Şehir / Ülke:' : 'City / Country:'}</span>
                  <span className="font-bold text-slate-900">
                    {currentOrg.city || 'Türkiye'} ({currentOrg.countryCode || 'TR'})
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">{locale === 'tr' ? 'Akreditasyon:' : 'Accreditation:'}</span>
                  <span className="font-bold text-slate-900">
                    {currentOrg.accreditationStatus === 'YES'
                      ? (locale === 'tr' ? 'Akredite Kurum' : 'Accredited Institution')
                      : (locale === 'tr' ? 'Akredite Değil / Bilinmiyor' : 'Non-accredited / Unknown')}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500 font-medium">{t.profile.readinessScore}:</span>
                  <span className="font-black text-emerald-700">
                    %{currentOrg.readinessScore || 75}
                  </span>
                </div>
              </div>
            ) : (
              <div className="py-6 text-center space-y-3">
                <p className="text-xs text-slate-500 m-0">
                  {t.profile.noInstitution}
                </p>
                <Link
                  href="/onboarding"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-colors shadow-xs"
                >
                  <span>{t.profile.createInstitution}</span>
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* 2b. Multi-Role, Multi-Sector & Accreditation Management Panel */}
        {currentOrg && (
          <div className="bg-white border-2 border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-base font-black text-slate-900 m-0 flex items-center gap-2">
                  <span>🧩</span>
                  <span>
                    {locale === 'tr'
                      ? 'Kurumsal Roller & Yetenekler (SENDING / HOSTING / PARTNER)'
                      : 'Institutional Roles & Capabilities'}
                  </span>
                </h2>
                <p className="text-xs text-slate-500 mt-1 m-0">
                  {locale === 'tr'
                    ? 'Aynı hesap üzerinden yeni roller, faaliyet sektörleri ve akreditasyon kodları ekleyebilirsiniz.'
                    : 'Enable additional roles, activity sectors, and accreditation codes under the same account.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleSaveOrgCapabilitiesAndSectors}
                disabled={isSavingOrgMeta}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer shrink-0"
              >
                {isSavingOrgMeta
                  ? locale === 'tr' ? 'Kaydediliyor...' : 'Saving...'
                  : locale === 'tr' ? 'Rol & Sektörleri Kaydet' : 'Save Roles & Sectors'}
              </button>
            </div>

            {orgMetaNotice && (
              <div
                className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-between ${orgMetaNotice.type === 'success'
                  ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                  : 'bg-rose-50 text-rose-900 border-rose-300'
                  }`}
              >
                <span>{orgMetaNotice.message}</span>
                <button
                  type="button"
                  onClick={() => setOrgMetaNotice(null)}
                  className="text-xs opacity-60 hover:opacity-100 cursor-pointer ml-2"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Role Toggle Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {ALL_CAPABILITIES.map((cap) => {
                const active = capabilities.includes(cap.code);
                return (
                  <button
                    key={cap.code}
                    type="button"
                    onClick={() => toggleCapability(cap.code)}
                    className={`p-3.5 rounded-xl border-2 text-left transition-all cursor-pointer ${active
                      ? 'border-blue-600 bg-blue-50/70 shadow-2xs'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                        <span>{cap.icon}</span>
                        <span>{locale === 'tr' ? cap.labelTr : cap.labelEn}</span>
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${active
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 text-slate-500'
                          }`}
                      >
                        {active ? (locale === 'tr' ? 'Aktif' : 'Active') : (locale === 'tr' ? 'Pasif' : 'Off')}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 m-0 leading-snug">
                      {locale === 'tr' ? cap.descTr : cap.descEn}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Active Dashboard Modules Unlocked by Roles */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5">
              <div className="text-xs font-extrabold text-slate-800">
                {locale === 'tr'
                  ? 'Aktif Rollerinize Göre Açılan Dashboard Modülleri (Aynı Oturumda)'
                  : 'Dashboard Modules Unlocked by Your Active Roles'}
              </div>
              <div className="flex flex-wrap gap-2">
                {capabilities.includes('SENDING') && (
                  <>
                    <Link
                      href="/school/pipeline"
                      className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors"
                    >
                      {locale === 'tr' ? 'Gönderici Pipeline' : 'Sending Pipeline'}
                    </Link>
                    <Link
                      href="/school/application-draft"
                      className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-bold transition-colors"
                    >
                      {locale === 'tr' ? 'KA121 / KA122 Başvuru Taslağı' : 'Application Draft'}
                    </Link>
                  </>
                )}
                {capabilities.includes('HOSTING') && (
                  <Link
                    href="/marketplace?role=HOST"
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
                  >
                    {locale === 'tr' ? 'Ev Sahibi İlan & Başvuru Yönetimi' : 'Host Portal & Inbox'}
                  </Link>
                )}
                {capabilities.includes('PARTNER') && (
                  <Link
                    href="/directory"
                    className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors"
                  >
                    {locale === 'tr' ? 'Proje Ortağı Rehberi & İlanları' : 'Partner Directory'}
                  </Link>
                )}
              </div>
            </div>

            {/* Activity Sectors & Per-Sector Accreditations */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="text-xs font-extrabold text-slate-900">
                {locale === 'tr'
                  ? 'Faaliyet Sektörleri & Akreditasyonlar'
                  : 'Activity Sectors & Accreditations'}
              </div>
              <div className="flex flex-wrap gap-2">
                {ALL_SECTORS.map((sec) => {
                  const selected = sectors.includes(sec.code);
                  return (
                    <button
                      key={sec.code}
                      type="button"
                      onClick={() => toggleSector(sec.code)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${selected
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                        }`}
                    >
                      {locale === 'tr' ? sec.labelTr : sec.labelEn}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                {sectors.map((sec) => {
                  const rec = sectorAccreditations[sec] || { status: 'UNKNOWN' };
                  return (
                    <div
                      key={sec}
                      className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-slate-900">
                          {sec} {locale === 'tr' ? 'Akreditasyonu' : 'Accreditation'}
                        </span>
                        <select
                          value={rec.status || 'UNKNOWN'}
                          onChange={(e) =>
                            updateSectorAccreditation(sec, 'status', e.target.value)
                          }
                          className="text-xs font-bold bg-white border border-slate-300 rounded-lg px-2 py-1"
                        >
                          <option value="UNKNOWN">
                            {locale === 'tr' ? 'Bilinmiyor' : 'Unknown'}
                          </option>
                          <option value="YES">
                            {locale === 'tr' ? 'Akredite (YES)' : 'Accredited (YES)'}
                          </option>
                          <option value="NO">
                            {locale === 'tr' ? 'Akredite Değil (NO)' : 'Non-accredited (NO)'}
                          </option>
                        </select>
                      </div>
                      {rec.status === 'YES' && (
                        <div className="space-y-2">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={sec === 'HED' ? (rec.echeCode || rec.accreditationCode || '') : (rec.accreditationCode || '')}
                              onChange={(e) => {
                                updateSectorAccreditation(sec, 'accreditationCode', e.target.value);
                                if (sec === 'HED') {
                                  updateSectorAccreditation(sec, 'echeCode', e.target.value);
                                }
                              }}
                              placeholder={
                                sec === 'HED'
                                  ? locale === 'tr'
                                    ? 'ECHE Belge Numarası (örn. 220001-EPP-...)'
                                    : 'ECHE Charter Number'
                                  : `2024-1-TR01-KA120-${sec}-...`
                              }
                              className="edu-input text-xs bg-white"
                            />
                            <input
                              type="text"
                              value={rec.validUntil || ''}
                              onChange={(e) =>
                                updateSectorAccreditation(sec, 'validUntil', e.target.value)
                              }
                              placeholder={locale === 'tr' ? 'Geçerlilik (örn: 2027)' : 'Valid until (e.g. 2027)'}
                              className="edu-input text-xs bg-white"
                            />
                          </div>
                          {sec === 'HED' && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-center">
                              <input
                                type="text"
                                value={rec.erasmusCode || ''}
                                onChange={(e) =>
                                  updateSectorAccreditation(sec, 'erasmusCode', e.target.value.toUpperCase())
                                }
                                placeholder={
                                  locale === 'tr'
                                    ? 'Erasmus Kodu (örn. TR ANKARA01)'
                                    : 'Erasmus Code (e.g. TR ANKARA01)'
                                }
                                className="edu-input text-xs bg-white font-mono"
                              />
                              <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 cursor-pointer px-2 py-1">
                                <input
                                  type="checkbox"
                                  checked={Boolean(rec.isConsortiumCoordinator)}
                                  onChange={(e) =>
                                    updateSectorAccreditation(
                                      sec,
                                      'isConsortiumCoordinator',
                                      e.target.checked,
                                    )
                                  }
                                  className="rounded border-slate-300 text-purple-700"
                                />
                                <span>
                                  {locale === 'tr'
                                    ? 'KA130-HED Konsorsiyum Akreditasyonu'
                                    : 'KA130-HED Consortium Accreditation'}
                                </span>
                              </label>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* 2c. Host Completion Wizard (when HOSTING is enabled & host profile is missing) */}
        {currentOrg && capabilities.includes('HOSTING') && !currentHost && (
          <form
            onSubmit={handleCompleteHostWizard}
            className="bg-emerald-50/60 border-2 border-emerald-300 rounded-2xl p-6 shadow-xs space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-black text-emerald-950 m-0 flex items-center gap-2">
                  <span>🏢</span>
                  <span>
                    {locale === 'tr'
                      ? 'Ev Sahibi (HOSTING) Profil Tamamlama Sihirbazı'
                      : 'Host Profile Completion Wizard'}
                  </span>
                </h2>
                <p className="text-xs text-emerald-800 mt-1 m-0">
                  {locale === 'tr'
                    ? 'Ev Sahibi rolünü aktif ettiniz. Pazaryerinde kurs ve staj ilanı yayınlayabilmek için eksik kapasite ve konaklama bilgilerini tamamlayın.'
                    : 'You enabled the Host role. Complete capacity and accommodation details to publish slots in the marketplace.'}
                </p>
              </div>
            </div>

            {hostWizardNotice && (
              <div
                className={`p-3 rounded-xl border text-xs font-bold ${hostWizardNotice.type === 'success'
                  ? 'bg-emerald-100 text-emerald-950 border-emerald-400'
                  : 'bg-rose-50 text-rose-900 border-rose-300'
                  }`}
              >
                {hostWizardNotice.message}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {locale === 'tr' ? 'Kurum Türü' : 'Host Type'}
                </label>
                <select
                  value={hostType}
                  onChange={(e) => setHostType(e.target.value)}
                  className="edu-input bg-white text-xs font-semibold"
                >
                  <option value="SCHOOL">{locale === 'tr' ? 'Okul / Meslek Lisesi' : 'School / VET College'}</option>
                  <option value="TRAINING_CENTER">{locale === 'tr' ? 'Eğitim Merkezi' : 'Training Center'}</option>
                  <option value="COMPANY">{locale === 'tr' ? 'İşletme / Şirket' : 'Enterprise / Company'}</option>
                  <option value="NGO">{locale === 'tr' ? 'STK / Dernek' : 'NGO / Association'}</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {locale === 'tr' ? 'Ana Ev Sahibi Sektörü' : 'Primary Host Sector'}
                </label>
                <select
                  value={hostPrimarySector}
                  onChange={(e) => setHostPrimarySector(e.target.value as SectorCode)}
                  className="edu-input bg-white text-xs font-semibold"
                >
                  {sectors.map((sec) => (
                    <option key={sec} value={sec}>
                      {sec}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {locale === 'tr' ? 'Dönemlik Kapasite (Kişi)' : 'Learners per Term'}
                </label>
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={hostMaxLearners}
                  onChange={(e) => setHostMaxLearners(Number(e.target.value) || 1)}
                  className="edu-input bg-white text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {locale === 'tr' ? 'Ev Sahibi İletişim E-posta' : 'Host Contact Email'}
                </label>
                <input
                  type="email"
                  required
                  value={hostContactEmail}
                  onChange={(e) => setHostContactEmail(e.target.value)}
                  className="edu-input bg-white text-xs"
                  placeholder="coordinator@institution.eu"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hostAccommodation}
                  onChange={(e) => setHostAccommodation(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span>{locale === 'tr' ? 'Konaklama desteği sağlanıyor' : 'Accommodation support provided'}</span>
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hostMinorLearners}
                  onChange={(e) => setHostMinorLearners(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span>{locale === 'tr' ? '18 yaş altı öğrenci kabul edilir' : 'Accepts learners under 18'}</span>
              </label>
              <button
                type="submit"
                disabled={isSavingHostWizard}
                className="ml-auto px-4 py-2 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                {isSavingHostWizard
                  ? locale === 'tr' ? 'Kaydediliyor...' : 'Saving...'
                  : locale === 'tr' ? 'Ev Sahibi Profilini Tamamla' : 'Complete Host Profile'}
              </button>
            </div>
          </form>
        )}

        {/* 3. System Permissions & Compliance Card */}
        <div className="bg-white border-2 border-slate-200 rounded-2xl p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-base">🛡️</span>
            <h3 className="font-bold text-slate-900 text-sm m-0">
              {locale === 'tr' ? 'Mevzuat ve Güvenlik Uyumluluğu' : 'Legal & Security Compliance'}
            </h3>
          </div>
          <p className="text-xs text-slate-600 m-0 leading-relaxed">
            {locale === 'tr'
              ? 'Hesabınız 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) ve AB Erasmus+ kurumsal standartları uyarınca korunmaktadır. Yüklediğiniz hareketlilik dokümanları ve kurum sicil evrakları şifrelenmiş Cloudflare R2 altyapısında saklanır.'
              : 'Your account is safeguarded in full compliance with EU General Data Protection Regulation (GDPR) and EU Erasmus+ quality standards. All uploaded mobility dossiers and institutional registries are encrypted via Cloudflare R2 infrastructure.'}
          </p>
        </div>
      </main>

      <AppFooter />
    </div>
  );
}
