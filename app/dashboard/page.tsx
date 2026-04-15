'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence, useAnimation } from 'framer-motion'
import { useUser } from '@/lib/useUser'
import { supabase } from '@/lib/supabase'
import LogoutButton from '@/components/LogoutButton'

type Category = {
  id: string
  name: string
  description: string | null
  icon: string | null
  is_premium: boolean
}

type UserProfile = {
  is_premium: boolean
}

// Vibrant gradient per card — cycles through a palette
const cardGradients = [
  'from-violet-500 to-purple-600',
  'from-blue-500 to-cyan-500',
  'from-emerald-500 to-teal-600',
  'from-orange-500 to-amber-500',
  'from-pink-500 to-rose-500',
  'from-indigo-500 to-blue-600',
]

const floatingEmojis = ['⭐', '🚀', '💡', '🎯', '✨', '🏆', '🎉', '📖']

function FloatingEmoji({ emoji, style }: { emoji: string; style: React.CSSProperties }) {
  return (
    <motion.span
      className="absolute text-2xl select-none pointer-events-none"
      style={style}
      animate={{ y: [0, -18, 0], rotate: [-5, 5, -5], opacity: [0.4, 0.7, 0.4] }}
      transition={{ duration: 4 + Math.random() * 3, repeat: Infinity, ease: 'easeInOut' }}
    >
      {emoji}
    </motion.span>
  )
}

function CategoryCard({
  cat, index, isLocked, isSaved, isPremium,
  onToggleSave, onClick,
}: {
  cat: Category
  index: number
  isLocked: boolean
  isSaved: boolean
  isPremium: boolean
  onToggleSave: (id: string) => void
  onClick: (cat: Category) => void
}) {
  const controls = useAnimation()
  const gradient = cardGradients[index % cardGradients.length]

  async function handleClick() {
    if (isLocked) {
      await controls.start({ x: [-8, 8, -8, 8, -4, 4, 0], transition: { duration: 0.5 } })
    }
    onClick(cat)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.92 }}
      animate={controls}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.08, duration: 0.45, type: 'spring', stiffness: 200 }}
      whileHover={!isLocked ? { y: -6, scale: 1.02 } : { scale: 1.01 }}
      whileTap={{ scale: 0.97 }}
      className={`relative rounded-2xl overflow-hidden shadow-md cursor-pointer ${isLocked ? 'opacity-80' : ''}`}
      onClick={handleClick}
    >
      {/* Gradient top strip */}
      <div className={`bg-gradient-to-r ${gradient} px-5 pt-5 pb-8`}>
        <div className="flex items-start justify-between">
          <motion.span
            className="text-4xl drop-shadow-sm"
            whileHover={{ rotate: [0, -15, 15, 0], scale: 1.2 }}
            transition={{ duration: 0.4 }}
          >
            {isLocked ? '🔒' : (cat.icon ?? '📚')}
          </motion.span>

          {!isLocked ? (
            <motion.button
              onClick={e => { e.stopPropagation(); onToggleSave(cat.id) }}
              whileTap={{ scale: 1.6 }}
              className="text-2xl text-white/80 hover:text-white transition-colors"
              title={isSaved ? 'Unsave' : 'Save'}
            >
              {isSaved ? '★' : '☆'}
            </motion.button>
          ) : (
            <motion.span
              className="text-xs font-bold bg-white/20 text-white px-2 py-0.5 rounded-full"
              animate={{ opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              Premium
            </motion.span>
          )}
        </div>
      </div>

      {/* White card body */}
      <div className="bg-white px-5 py-4 -mt-4 rounded-t-2xl">
        <h3 className="font-bold text-gray-900 text-base mb-1">{cat.name}</h3>
        {cat.description && (
          <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">{cat.description}</p>
        )}
        <div className="mt-3">
          {isLocked ? (
            <span className="text-xs font-semibold text-violet-600">🔓 Upgrade to unlock →</span>
          ) : (
            <span className="text-xs font-semibold text-blue-600">Study now →</span>
          )}
        </div>
      </div>
    </motion.div>
  )
}

function SkeletonCard() {
  return (
    <motion.div
      className="rounded-2xl bg-gray-200 h-44"
      animate={{ opacity: [0.5, 1, 0.5] }}
      transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
    />
  )
}

export default function DashboardPage() {
  const { user, loading } = useUser()
  const router = useRouter()
  const [categories, setCategories] = useState<Category[]>([])
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set())
  const [pageLoading, setPageLoading] = useState(true)

  useEffect(() => {
    if (!loading && !user) router.push('/login')
  }, [user, loading, router])

  useEffect(() => {
    if (!user) return
    Promise.all([
      supabase.from('categories').select('*').order('created_at'),
      supabase.from('users').select('is_premium').eq('id', user.id).single(),
      supabase.from('saved_categories').select('category_id').eq('user_id', user.id),
    ]).then(([catsRes, profileRes, savedRes]) => {
      setCategories(catsRes.data ?? [])
      setProfile(profileRes.data ?? { is_premium: false })
      setSavedIds(new Set((savedRes.data ?? []).map((r: { category_id: string }) => r.category_id)))
      setPageLoading(false)
    })
  }, [user])

  async function toggleSave(categoryId: string) {
    if (!user) return
    if (savedIds.has(categoryId)) {
      await supabase.from('saved_categories').delete().eq('user_id', user.id).eq('category_id', categoryId)
      setSavedIds(prev => { const s = new Set(prev); s.delete(categoryId); return s })
    } else {
      await supabase.from('saved_categories').insert({ user_id: user.id, category_id: categoryId })
      setSavedIds(prev => new Set(prev).add(categoryId))
    }
  }

  function handleCategoryClick(cat: Category) {
    const isLocked = cat.is_premium && !profile?.is_premium
    if (isLocked) {
      setTimeout(() => router.push('/pricing'), 600)
    } else {
      router.push(`/categories/${cat.id}`)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-50 to-blue-50">
        <motion.div
          className="flex flex-col items-center gap-4"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <motion.div
            className="text-5xl"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          >
            🌀
          </motion.div>
          <p className="text-gray-500 font-medium">Loading your dashboard…</p>
        </motion.div>
      </div>
    )
  }

  if (!user) return null

  const isPremium = profile?.is_premium ?? false

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-blue-50 to-cyan-50 overflow-hidden">

      {/* Floating background emojis */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {floatingEmojis.map((emoji, i) => (
          <FloatingEmoji
            key={i}
            emoji={emoji}
            style={{
              top: `${10 + (i * 11) % 80}%`,
              left: `${5 + (i * 13) % 90}%`,
            }}
          />
        ))}
      </div>

      {/* Header */}
      <motion.header
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="relative z-10 bg-white/80 backdrop-blur-md border-b border-white/60 px-6 py-4 flex items-center justify-between shadow-sm"
      >
        <div className="flex items-center gap-2">
          <motion.span
            className="text-2xl"
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
          >
            🧠
          </motion.span>
          <span className="text-xl font-extrabold bg-gradient-to-r from-violet-600 to-blue-600 bg-clip-text text-transparent">
            FlashLearn
          </span>
        </div>
        <div className="flex items-center gap-3">
          {isPremium && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 400 }}
              className="text-xs font-bold bg-gradient-to-r from-yellow-400 to-orange-400 text-white px-3 py-1 rounded-full shadow-sm"
            >
              ⭐ Premium
            </motion.span>
          )}
          <span className="text-sm text-gray-500 hidden sm:block">{user.email}</span>
          <LogoutButton />
        </div>
      </motion.header>

      <main className="relative z-10 max-w-5xl mx-auto px-6 py-10">

        {/* Page title */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <h2 className="text-3xl font-extrabold text-gray-900 mb-1">
            Hey there! 👋 Pick a subject
          </h2>
          <p className="text-gray-500 text-sm">
            {isPremium
              ? '🎉 All categories unlocked — enjoy!'
              : 'Free plan — 3 categories unlocked. Upgrade for all subjects!'}
          </p>
        </motion.div>

        {/* Upgrade banner */}
        <AnimatePresence>
          {!isPremium && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6"
            >
              <div className="bg-gradient-to-r from-violet-600 to-blue-600 rounded-2xl px-6 py-4 flex items-center justify-between shadow-lg shadow-violet-200">
                <div>
                  <p className="text-white font-semibold text-sm">🚀 Unlock ALL categories!</p>
                  <p className="text-violet-200 text-xs mt-0.5">Remove ads + get AI flashcard generator</p>
                </div>
                <Link
                  href="/pricing"
                  className="flex-shrink-0 ml-4 bg-white text-violet-700 font-bold text-sm px-4 py-2 rounded-xl hover:bg-violet-50 transition-colors shadow-sm"
                >
                  Upgrade — $5/mo
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Category grid */}
        {pageLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {categories.map((cat, i) => (
              <CategoryCard
                key={cat.id}
                cat={cat}
                index={i}
                isLocked={cat.is_premium && !isPremium}
                isSaved={savedIds.has(cat.id)}
                isPremium={isPremium}
                onToggleSave={toggleSave}
                onClick={handleCategoryClick}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
