import Link from 'next/link';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header Navigation */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-2xl">🍎</span>
              <h1 className="text-xl font-bold text-gray-900">
                NutriTrend Dashboard
              </h1>
            </Link>

            <nav className="flex items-center gap-6">
              <Link
                href="/"
                className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
              >
                식품 검색
              </Link>
              <Link
                href="/nutrition"
                className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
              >
                영양성분 분석
              </Link>
              <Link
                href="/trends"
                className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
              >
                트렌드 뉴스
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center text-sm text-gray-600">
          <p>데이터 출처: 식품의약품안전처 식품영양성분 DB (270,199개 식품)</p>
          <p className="mt-2">
            개발: Claude Code + User (Vibe Coding)
          </p>
        </div>
      </footer>
    </div>
  );
}
