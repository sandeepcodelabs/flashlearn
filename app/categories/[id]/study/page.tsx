'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { useUser } from '@/lib/useUser'
import { supabase } from '@/lib/supabase'

type Card = {
  id: string
  question: string
  answer: string
}

export default function StudyPage() {
  const { user, loading } = useUser()
  const router = useRouter()
  const params = useParams()
  const categoryId = params.id as string

  const [cards, setCards] = useState<Card[]>([])
  const [categoryName, setCategoryName] = useState('')
  const [pageLoading, setPageLoading] = useState(true)

  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [got, setGot] = useState<Set<string>>(new Set())
  const [needsWork, setNeedsWork] = useState<Set<string>>(new Set())
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!loading && !user) router.push('/login')
  }, [user, loading, router])

  useEffect(() => {
    if (!user) return

    Promise.all([
      supabase.from('categories').select('name').eq('id', categoryId).single(),
      supabase.from('cards').select('*').eq('category_id', categoryId).order('created_at'),
    ]).then(([catRes, cardsRes]) => {
      setCategoryName(catRes.data?.name ?? '')
      setCards(cardsRes.data ?? [])
      setPageLoading(false)
    })
  }, [user, categoryId])

  function handleGotIt() {
    setGot(prev => new Set(prev).add(cards[index].id))
    advance()
  }

  function handleNeedsWork() {
    setNeedsWork(prev => new Set(prev).add(cards[index].id))
    advance()
  }

  function advance() {
    if (index + 1 >= cards.length) {
      setDone(true)
    } else {
      setIndex(i => i + 1)
      setFlipped(false)
    }
  }

  function restart() {
    setIndex(0)
    setFlipped(false)
    setGot(new Set())
    setNeedsWork(new Set())
    setDone(false)
  }

  if (loading || pageLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading…</p>
      </div>
    )
  }

  if (cards.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-gray-500">No cards in this category yet.</p>
        <Link href={`/categories/${categoryId}`} className="text-blue-600 hover:underline text-sm">← Back</Link>
      </div>
    )
  }

  if (done) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 px-6">
        <h1 className="text-2xl font-bold text-gray-900">Session Complete!</h1>
        <div className="flex gap-8 text-center">
          <div>
            <p className="text-3xl font-bold text-green-600">{got.size}</p>
            <p className="text-sm text-gray-500 mt-1">Got it</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-orange-500">{needsWork.size}</p>
            <p className="text-sm text-gray-500 mt-1">Needs work</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={restart}
            className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            Study again
          </button>
          <Link
            href={`/categories/${categoryId}`}
            className="border border-gray-300 text-gray-700 px-5 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            Back to category
          </Link>
        </div>
      </div>
    )
  }

  const card = cards[index]

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <Link href={`/categories/${categoryId}`} className="text-sm text-blue-600 hover:underline">
          ← {categoryName}
        </Link>
        <span className="text-sm text-gray-500">{index + 1} / {cards.length}</span>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 gap-6">
        <div className="w-full max-w-md bg-gray-200 rounded-full h-1.5">
          <div
            className="bg-blue-500 h-1.5 rounded-full transition-all"
            style={{ width: `${(index / cards.length) * 100}%` }}
          />
        </div>

        <div
          className="w-full max-w-md bg-white rounded-2xl border border-gray-200 shadow-sm p-10 text-center cursor-pointer hover:shadow-md transition-shadow min-h-48 flex flex-col items-center justify-center gap-4"
          onClick={() => setFlipped(f => !f)}
        >
          {!flipped ? (
            <>
              <p className="text-xs uppercase tracking-wide text-gray-400 font-medium">Question</p>
              <p className="text-xl font-semibold text-gray-900">{card.question}</p>
              <p className="text-xs text-gray-400 mt-2">Tap to reveal answer</p>
            </>
          ) : (
            <>
              <p className="text-xs uppercase tracking-wide text-blue-400 font-medium">Answer</p>
              <p className="text-xl font-semibold text-gray-900">{card.answer}</p>
            </>
          )}
        </div>

        {flipped && (
          <div className="flex gap-3">
            <button
              onClick={handleNeedsWork}
              className="border border-orange-300 text-orange-600 px-6 py-2 rounded-lg font-medium hover:bg-orange-50 transition-colors"
            >
              Needs work
            </button>
            <button
              onClick={handleGotIt}
              className="bg-green-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors"
            >
              Got it!
            </button>
          </div>
        )}
      </main>
    </div>
  )
}
