import { ArrowRight, BadgeCheck, KeyRound, QrCode, Radio, ShieldX, Sparkles } from 'lucide-react';
import Link from 'next/link';

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-blue-100 bg-white">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600">
            <BadgeCheck className="h-5 w-5 text-white" />
          </div>
          <span className="font-heading font-bold text-blue-700 text-lg tracking-tight">Pintu</span>
        </div>
        <div className="flex gap-5 items-center">
          <Link href="/dashboard" className="text-sm text-slate-600 hover:text-blue-600">
            Venues
          </Link>
          <Link href="/events" className="text-sm text-slate-600 hover:text-blue-600">
            Live Feed
          </Link>
        </div>
      </nav>

      {/* Hero — centered card flow (Layout A) */}
      <section className="px-6 py-20 flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
          <Sparkles className="h-4 w-4" />
          <span>Membership as a verifiable Stellar asset</span>
        </div>
        <h1 className="font-heading text-5xl font-bold text-slate-900 mb-4 leading-tight max-w-3xl">
          Open the door with <span className="text-blue-600">Pintu</span>
        </h1>
        <p className="text-xl text-slate-500 max-w-2xl mx-auto mb-10">
          Every membership becomes a digital pass on Stellar. Mint it, renew it with a QR code, and
          claw it back the instant a member lapses — access status is always provable on-chain.
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors"
          >
            View Venues <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/events"
            className="inline-flex items-center gap-2 border border-blue-200 text-blue-700 px-8 py-3 rounded-xl font-semibold hover:bg-blue-50 transition-colors"
          >
            <Radio className="h-4 w-4" /> Live Event Feed
          </Link>
        </div>
      </section>

      {/* Stats strip */}
      <section className="border-y border-blue-100 bg-white px-6 py-8">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="font-heading text-3xl font-bold text-blue-700">2</div>
            <div className="text-sm text-slate-500 mt-1">Active Venues</div>
          </div>
          <div>
            <div className="font-heading text-3xl font-bold text-blue-700">8</div>
            <div className="text-sm text-slate-500 mt-1">Pass Holders</div>
          </div>
          <div>
            <div className="font-heading text-3xl font-bold text-blue-700">15 USDC</div>
            <div className="text-sm text-slate-500 mt-1">≈ 375,000 ₫ / renewal</div>
          </div>
          <div>
            <div className="font-heading text-3xl font-bold text-blue-700">100%</div>
            <div className="text-sm text-slate-500 mt-1">On-Chain</div>
          </div>
        </div>
      </section>

      {/* Features — stacked card flow */}
      <section className="px-6 py-16 max-w-5xl mx-auto">
        <h2 className="font-heading text-3xl font-bold text-center text-slate-900 mb-12">
          How Pintu Works
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            {
              icon: KeyRound,
              title: 'Mint Pass Asset',
              body: 'The venue issues a per-member Stellar asset (e.g. LANPASS) with sponsored reserves — members never touch XLM.',
            },
            {
              icon: BadgeCheck,
              title: 'Authorize Access',
              body: 'Members hold a trustline. The issuer authorizes the flag; holding the pass proves active membership.',
            },
            {
              icon: QrCode,
              title: 'SEP-7 Renewal',
              body: 'Scan a SEP-7 QR to pay USDC. The issuer re-issues the pass and extends the expiry on-chain.',
            },
            {
              icon: ShieldX,
              title: 'Clawback on Lapse',
              body: 'When a member lapses, the issuer claws back the pass. The access badge flips ACTIVE to LAPSED instantly.',
            },
          ].map((f) => (
            <div
              key={f.title}
              className="p-6 rounded-2xl border border-blue-100 bg-white hover:shadow-md transition-shadow"
            >
              <div className="w-11 h-11 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
                <f.icon className="h-5 w-5 text-blue-700" />
              </div>
              <h3 className="font-heading font-bold text-slate-900 mb-2">{f.title}</h3>
              <p className="text-sm text-slate-500">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-blue-600 text-white py-16 px-6 text-center">
        <h2 className="font-heading text-3xl font-bold mb-4">Run your membership on-chain</h2>
        <p className="text-blue-100 mb-8 max-w-xl mx-auto">
          Join Nguyễn Thị Lan and venue owners across Southeast Asia issuing verifiable membership
          passes with Pintu.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 bg-white text-blue-700 px-8 py-3 rounded-xl font-semibold hover:bg-blue-50 transition-colors"
        >
          Explore Demo Venues <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      {/* Footer */}
      <footer className="text-center py-8 text-sm text-slate-400 border-t border-slate-100 bg-white">
        Pintu — Track C Community &amp; Social · Built on Stellar Testnet · Stellar APAC Hackathon
        2026
      </footer>
    </main>
  );
}
