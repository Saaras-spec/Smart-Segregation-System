import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-emerald-50/70 to-white">
      <header className="border-b border-emerald-100 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 font-bold text-white">
              GC
            </div>
            <span className="text-lg font-semibold text-slate-900">
              GreenCoin
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
            >
              Register
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <div className="max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-sm font-medium text-emerald-800">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Community Recycling &amp; Rewards
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Smart Waste Segregation &amp;{' '}
            <span className="text-emerald-600">Green Coin</span> Rewards
          </h1>

          <p className="text-lg leading-relaxed text-slate-600">
            Separate your household waste into Plastic, Metal, and General
            Waste, drop it off at a registered community collection centre, and
            earn digital Green Coins for every kilogram recycled.
          </p>

          <div className="flex flex-wrap gap-4 pt-2">
            <Link
              href="/register"
              className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
            >
              Get Started as Citizen
            </Link>
            <Link
              href="/login"
              className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Sign In to Dashboard
            </Link>
          </div>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-3">
          <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-emerald-700">1. Segregate</p>
            <h2 className="mt-2 text-lg font-semibold text-slate-900">
              Sort at Home
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Separate Plastic, Metal, and General Waste before visiting your
              nearest community collection centre.
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-emerald-700">2. Weigh &amp; Verify</p>
            <h2 className="mt-2 text-lg font-semibold text-slate-900">
              Centre Operator Check
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Registered operators weigh each category and record the
              collection transparently in real time.
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-emerald-700">3. Earn Rewards</p>
            <h2 className="mt-2 text-lg font-semibold text-slate-900">
              Green Coins Wallet
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Green Coins are automatically credited to your wallet and tracked
              with complete transaction history.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
