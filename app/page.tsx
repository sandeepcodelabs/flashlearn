import Link from 'next/link'

const features = [
  {
    icon: '🧠',
    title: 'Smart Flashcards',
    description: 'Study curated flashcard decks across Biology, History, Maths and more. Flip cards and track what you know.',
  },
  {
    icon: '⚡',
    title: 'Multiple-Choice Quizzes',
    description: 'Test yourself with auto-generated quizzes. Get instant feedback on every answer and see your score at the end.',
  },
  {
    icon: '🤖',
    title: 'AI Card Generator',
    description: 'Paste your notes and let AI turn them into flashcards instantly. Premium feature powered by Claude.',
  },
]

const categories = [
  { icon: '🧬', name: 'Biology', free: true },
  { icon: '🌍', name: 'World History', free: true },
  { icon: '📐', name: 'Mathematics', free: true },
  { icon: '⚗️', name: 'Chemistry', free: false },
  { icon: '🗺️', name: 'Geography', free: false },
  { icon: '💻', name: 'Computer Science', free: false },
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#0a0a1a] bg-dot-grid text-white overflow-x-hidden">

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-5 max-w-6xl mx-auto">
        <span className="text-xl font-bold tracking-tight">
          Flash<span className="text-blue-400">Learn</span>
        </span>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="text-sm text-gray-400 hover:text-white transition-colors px-4 py-2"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="text-sm font-medium bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Get started free
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative flex flex-col items-center text-center px-6 pt-20 pb-32">
        {/* Glowing orbs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[700px] rounded-full bg-blue-600/20 blur-[120px] pointer-events-none" />
        <div className="absolute top-20 left-1/4 w-[300px] h-[300px] rounded-full bg-purple-600/15 blur-[100px] pointer-events-none" />
        <div className="absolute top-20 right-1/4 w-[300px] h-[300px] rounded-full bg-cyan-500/10 blur-[100px] pointer-events-none" />

        {/* Badge */}
        <div className="relative z-10 inline-flex items-center gap-2 bg-blue-950/60 border border-blue-500/30 text-blue-300 text-xs font-medium px-4 py-1.5 rounded-full mb-6 backdrop-blur-sm">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
          AI-powered learning platform
        </div>

        <h1 className="relative z-10 text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-tight tracking-tight max-w-4xl mb-6">
          Learn anything,{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-400 to-purple-400">
            faster
          </span>
        </h1>

        <p className="relative z-10 text-lg text-gray-400 max-w-xl mb-10 leading-relaxed">
          Curated flashcards and quizzes for students. Study smarter with AI-generated cards, instant feedback, and progress tracking.
        </p>

        <div className="relative z-10 flex flex-col sm:flex-row gap-4">
          <Link
            href="/signup"
            className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-8 py-3.5 rounded-xl transition-all shadow-lg shadow-blue-600/30 hover:shadow-blue-500/40 hover:-translate-y-0.5"
          >
            Start learning free →
          </Link>
          <Link
            href="/pricing"
            className="bg-white/5 hover:bg-white/10 border border-white/10 text-white font-medium px-8 py-3.5 rounded-xl transition-all hover:-translate-y-0.5"
          >
            See pricing
          </Link>
        </div>

        {/* Floating card preview */}
        <div className="relative z-10 mt-16 w-full max-w-lg">
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 shadow-2xl">
            <p className="text-xs uppercase tracking-widest text-blue-400 font-medium mb-3">Question</p>
            <p className="text-lg font-semibold text-white mb-6">What is the powerhouse of the cell?</p>
            <div className="grid grid-cols-2 gap-2">
              {['Nucleus', 'Mitochondria', 'Ribosome', 'Golgi body'].map((opt, i) => (
                <div
                  key={opt}
                  className={`px-4 py-2.5 rounded-xl text-sm font-medium border transition-colors ${
                    i === 1
                      ? 'bg-green-500/20 border-green-500/50 text-green-300'
                      : 'bg-white/5 border-white/10 text-gray-400'
                  }`}
                >
                  {opt}
                </div>
              ))}
            </div>
          </div>
          {/* Glow under card */}
          <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-3/4 h-10 bg-blue-500/20 blur-2xl rounded-full" />
        </div>
      </section>

      {/* Features */}
      <section className="relative px-6 py-24 max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <p className="text-xs uppercase tracking-widest text-blue-400 font-medium mb-3">Features</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white">Everything you need to ace your exams</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map(f => (
            <div
              key={f.title}
              className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/8 hover:border-blue-500/30 transition-all group"
            >
              <div className="text-4xl mb-4">{f.icon}</div>
              <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-blue-300 transition-colors">
                {f.title}
              </h3>
              <p className="text-sm text-gray-400 leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories preview */}
      <section className="relative px-6 py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-950/20 to-transparent pointer-events-none" />

        <div className="relative max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-xs uppercase tracking-widest text-blue-400 font-medium mb-3">Categories</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white">Pick a subject, start studying</h2>
            <p className="text-gray-400 mt-3 max-w-lg mx-auto text-sm">
              Free users get 3 categories. Upgrade to unlock all subjects.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-w-2xl mx-auto">
            {categories.map(cat => (
              <div
                key={cat.name}
                className={`relative bg-white/5 border rounded-2xl p-5 text-center transition-all ${
                  cat.free
                    ? 'border-white/10 hover:border-blue-500/40 hover:bg-white/8'
                    : 'border-white/5 opacity-60'
                }`}
              >
                <div className="text-3xl mb-2">{cat.icon}</div>
                <p className="text-sm font-medium text-white">{cat.name}</p>
                {!cat.free && (
                  <span className="absolute top-2 right-2 text-xs">🔒</span>
                )}
                {cat.free && (
                  <span className="mt-1 inline-block text-xs text-green-400 font-medium">Free</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing teaser */}
      <section className="relative px-6 py-24 max-w-4xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Free */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-8">
            <p className="text-sm font-medium text-gray-400 mb-1">Free</p>
            <p className="text-4xl font-bold text-white mb-1">$0</p>
            <p className="text-xs text-gray-500 mb-6">forever</p>
            <ul className="space-y-3 text-sm text-gray-300">
              {['3 categories unlocked', 'Flashcard study mode', 'Multiple-choice quizzes', 'Ads shown'].map(f => (
                <li key={f} className="flex items-center gap-2">
                  <span className="text-green-400">✓</span> {f}
                </li>
              ))}
            </ul>
            <Link
              href="/signup"
              className="mt-8 block text-center border border-white/20 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-white/10 transition-colors"
            >
              Get started free
            </Link>
          </div>

          {/* Premium */}
          <div className="relative bg-gradient-to-br from-blue-600/30 to-purple-600/20 border border-blue-500/40 rounded-2xl p-8 overflow-hidden">
            <div className="absolute top-4 right-4 text-xs font-semibold bg-blue-500 text-white px-2.5 py-1 rounded-full">
              Popular
            </div>
            <div className="absolute -bottom-10 -right-10 w-40 h-40 rounded-full bg-purple-500/20 blur-3xl pointer-events-none" />
            <p className="text-sm font-medium text-blue-300 mb-1">Premium</p>
            <p className="text-4xl font-bold text-white mb-1">$5</p>
            <p className="text-xs text-gray-400 mb-6">per month</p>
            <ul className="space-y-3 text-sm text-gray-300">
              {[
                'All categories unlocked',
                'No ads',
                'AI flashcard generator',
                'Progress tracking',
              ].map(f => (
                <li key={f} className="flex items-center gap-2">
                  <span className="text-blue-400">✓</span> {f}
                </li>
              ))}
            </ul>
            <Link
              href="/signup"
              className="mt-8 block text-center bg-blue-600 hover:bg-blue-500 text-white py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-lg shadow-blue-600/30"
            >
              Upgrade to Premium
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative px-6 py-24 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-blue-950/40 to-transparent pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[200px] bg-blue-600/15 blur-[80px] rounded-full pointer-events-none" />

        <div className="relative z-10 max-w-xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Ready to study smarter?
          </h2>
          <p className="text-gray-400 mb-8">Join now and start with 3 free categories. No credit card required.</p>
          <Link
            href="/signup"
            className="inline-block bg-blue-600 hover:bg-blue-500 text-white font-semibold px-10 py-4 rounded-xl transition-all shadow-lg shadow-blue-600/30 hover:shadow-blue-500/40 hover:-translate-y-0.5 text-lg"
          >
            Get started — it&apos;s free
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 px-6 py-8 text-center text-xs text-gray-600">
        <p>© 2025 FlashLearn. Built with Next.js, Supabase & Claude AI.</p>
      </footer>
    </div>
  )
}
