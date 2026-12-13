import React from 'react';
import Link from 'next/link';
import { verifyAdminAccess } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const adminCheck = await verifyAdminAccess();

  if (!adminCheck.authorized) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl shadow-sm p-8 text-center space-y-4">
          <div className="mx-auto w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center font-black text-xl">
            !
          </div>
          <h1 className="text-xl font-bold text-slate-900">
            Yetkisiz Erişim / Access Denied
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Bu yönetim paneline yalnızca yetkili ErasmusMobility platform yöneticileri erişebilir.
          </p>
          <div className="pt-2 flex items-center justify-center gap-3">
            <Link
              href="/"
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
            >
              Ana Sayfaya Dön
            </Link>
            <Link
              href="/profile"
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors"
            >
              Profilim
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
