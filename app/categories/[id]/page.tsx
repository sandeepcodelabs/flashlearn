'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { useUser } from '@/lib/useUser'
import { supabase } from '@/lib/supabase'

type Category = {
  id: string
  name: string
  description: string | null
  icon: string | null
  is_premium: boolean
}

export default function CategoryPage() {
  const { user, loading } = useUser()
  const router = useRouter()
  const params = useParams()
  const categoryId = params.id as string

  const [category, setCategory] = useState<Category | null>(null)
  const [cardCount, setCardCount] = useState(0)
  const [isSaved, setIsSaved] = useState(false)
  const [pageLoading, setPageLoading] = useState(true)

  useEffect(() => {
    if (!loading && !user) router.push('/login')
  }, [user, loading, router])

  useEffect(() => {
    if (!user) return

    Promise.all([
      supabase.from('categories').select('*').eq('id', categoryId).single(),
      supabase.from('cards').select('id', { count: 'exact' }).eq('category_id', categoryId),
      supabase.from('saved_categories')
        .select('id').eq('user_id', user.id).eq('category_id', categoryId).maybeSingle(),
    ]).then(([catRes, cardsRes, savedRes]) => {
      if (!catRes.data) { router.push('/dashboard'); return }
      setCategory(catRes.data)
      setCardCount(cardsRes.count ?? 0)
      setIsSaved(!!savedRes.data)
      setPageLoading(false)
    })
  }, [user, categoryId, router])

  async function toggleSave() {
    if (!user) return
    if (isSaved) {
      await supabase.from('saved_categories').delete()
        .eq('user_id', user.id).eq('category_id', categoryId)
      setIsSaved(false)
    } else {
      await supabase.from('saved_categories').insert({ user_id: user.id, category_id: categoryId })
      setIsSaved(true)
    }
  }

  if (loading || pageLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading…</p>
      </div>
    )
  }

  if (!category) return null

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <Link href="/dashboard" className="text-sm text-blue-600 hover:underline">
          ← All Categories
        </Link>
        <button
          onClick={toggleSave}
          className={`text-sm px-3 py-1.5 rounded-lg border transition-colors ${isSaved ? 'border-yellow-400 text-yellow-600 bg-yellow-50' : 'border-gray-300 text-gray-600 hover:bg-gray-50'}`}
        >
          {isSaved ? '★ Saved' : '☆ Save'}
        </button>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-12 text-center">
        <div className="text-6xl mb-4">{category.icon ?? '📚'}</div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{category.name}</h1>
        {category.description && (
          <p className="text-gray-500 mb-2">{category.description}</p>
        )}
        <p className="text-sm text-gray-400 mb-10">{cardCount} cards</p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href={`/categories/${categoryId}/study`}
            className="bg-green-600 text-white px-8 py-3 rounded-xl font-medium hover:bg-green-700 transition-colors text-lg"
          >
            Study Flashcards
          </Link>
          <Link
            href={`/categories/${categoryId}/quiz`}
            className="bg-purple-600 text-white px-8 py-3 rounded-xl font-medium hover:bg-purple-700 transition-colors text-lg"
          >
            Take Quiz
          </Link>
        </div>
      </main>
    </div>
  )
}
