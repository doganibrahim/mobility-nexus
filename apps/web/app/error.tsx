'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';

export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[ErasmusMobility Route Error]', error);
  }, [error]);

  return (
    <div className="min-h-[70vh] bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-lg w-full bg-white border border-slate-200 rounded-2xl shadow-sm p-8 text-center space-y-4">
        <div className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-bold">
          Geçici Bir Hata Oluştu
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900">
          Sayfa yüklenirken beklenmeyen bir sorun oluştu
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Lütfen işlemi yeniden deneyin. Sorun devam ederse bizimle{' '}
          <Link href="/contact" className="text-blue-700 font-semibold underline">
            iletişim sayfasından
          </Link>{' '}
          irtibata geçebilirsiniz.
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="px-5 py-2.5 rounded-xl bg-blue-700 text-white text-sm font-bold hover:bg-blue-800 transition-colors cursor-pointer"
          >
            Tekrar Dene
          </button>
          <Link
            href="/"
            className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-800 text-sm font-bold hover:bg-slate-50 transition-colors"
          >
            Ana Sayfa
          </Link>
        </div>
      </div>
    </div>
  );
}
