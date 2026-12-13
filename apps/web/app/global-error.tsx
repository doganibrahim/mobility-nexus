'use client';

import React from 'react';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="tr">
      <body className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-sans text-slate-900">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl shadow-sm p-8 text-center space-y-4">
          <h1 className="text-xl font-bold">Beklenmeyen Bir Sistem Hatası Oluştu</h1>
          <p className="text-sm text-slate-600">
            ErasmusMobility geçici olarak bu ekranı yükleyemedi. Lütfen sayfayı yenileyin.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="px-5 py-2.5 rounded-xl bg-blue-700 text-white text-sm font-bold hover:bg-blue-800 cursor-pointer"
          >
            Sayfayı Yenile
          </button>
        </div>
      </body>
    </html>
  );
}
