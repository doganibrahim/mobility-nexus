import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-lg w-full bg-white border border-slate-200 rounded-2xl shadow-sm p-8 sm:p-10 text-center space-y-5">
        <div className="inline-flex items-center justify-center px-3.5 py-1.5 rounded-full bg-blue-50 text-blue-700 text-xs font-extrabold tracking-widest uppercase">
          404 • Sayfa Bulunamadı
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Aradığınız sayfa bulunamadı
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Bağlantı taşınmış veya kaldırılmış olabilir. Ana sayfaya dönebilir ya da Erasmus+ eşleştirme platformunu inceleyebilirsiniz.
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="px-5 py-2.5 rounded-xl bg-blue-700 text-white text-sm font-bold hover:bg-blue-800 transition-colors"
          >
            Ana Sayfaya Dön
          </Link>
          <Link
            href="/platform"
            className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-800 text-sm font-bold hover:bg-slate-50 transition-colors"
          >
            Platformu Keşfet
          </Link>
        </div>
      </div>
    </div>
  );
}
