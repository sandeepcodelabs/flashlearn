'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'

const floatingEmojis = [
  { emoji: '🎉', top: '12%', left: '8%' },
  { emoji: '⭐', top: '20%', left: '88%' },
  { emoji: '🧠', top: '65%', left: '6%' },
  { emoji: '🎯', top: '75%', left: '85%' },
  { emoji: '✨', top: '45%', left: '92%' },
  { emoji: '🚀', top: '50%', left: '4%' },
]

export default function SignupPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const { data, error } = await supabase.auth.signUp({ email, password })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    if (data.session) {
      router.push('/dashboard')
    } else {
      setError('Check your email to confirm your account, then log in.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-blue-50 to-cyan-50 flex items-center justify-center overflow-hidden relative px-4">

      {/* Floating background emojis */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {floatingEmojis.map(({ emoji, top, left }, i) => (
          <motion.span
            key={i}
            className="absolute text-2xl select-none"
            style={{ top, left }}
            animate={{ y: [0, -18, 0], rotate: [-5, 5, -5], opacity: [0.4, 0.7, 0.4] }}
            transition={{ duration: 4 + i * 0.7, repeat: Infinity, ease: 'easeInOut' }}
          >
            {emoji}
          </motion.span>
        ))}
      </div>

      <motion.div
        className="relative z-10 w-full max-w-md"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <motion.div
            className="inline-flex items-center gap-2 mb-3"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, type: 'spring', stiffness: 300 }}
          >
            <motion.span
              className="text-3xl"
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            >
              🧠
            </motion.span>
            <span className="text-2xl font-extrabold bg-gradient-to-r from-violet-600 to-blue-600 bg-clip-text text-transparent">
              FlashLearn
            </span>
          </motion.div>
          <p className="text-gray-500 text-sm">Start learning for free — no credit card needed</p>
        </div>

        {/* Card */}
        <div className="bg-white/80 backdrop-blur-md border border-white/60 rounded-2xl shadow-xl shadow-violet-100 p-8">
          <h1 className="text-xl font-bold text-gray-900 mb-6">Create your account</h1>

          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition"
              />
              <p className="text-xs text-gray-400 mt-1">Minimum 6 characters</p>
            </div>

            {error && (
              <motion.p
                className="text-red-600 text-sm bg-red-50 border border-red-100 rounded-lg px-3 py-2"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {error}
              </motion.p>
            )}

            <motion.button
              type="submit"
              disabled={loading}
              whileTap={{ scale: 0.97 }}
              className="w-full bg-gradient-to-r from-violet-600 to-blue-600 text-white py-2.5 rounded-xl font-semibold hover:opacity-90 disabled:opacity-50 transition shadow-md shadow-violet-200 mt-2"
            >
              {loading ? 'Creating account…' : 'Sign up free'}
            </motion.button>
          </form>

          <p className="mt-5 text-sm text-center text-gray-500">
            Already have an account?{' '}
            <Link href="/login" className="text-violet-600 font-semibold hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
