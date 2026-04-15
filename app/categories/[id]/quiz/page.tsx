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

type Question = {
  card: Card
  options: string[]
  correct: string
}

function buildQuestions(cards: Card[]): Question[] {
  return cards.map(card => {
    const others = cards.filter(c => c.id !== card.id)
    const wrongPool = others.map(c => c.answer).sort(() => Math.random() - 0.5).slice(0, 3)
    const options = [...wrongPool, card.answer].sort(() => Math.random() - 0.5)
    return { card, options, correct: card.answer }
  })
}

export default function QuizPage() {
  const { user, loading } = useUser()
  const router = useRouter()
  const params = useParams()
  const categoryId = params.id as string

  const [categoryName, setCategoryName] = useState('')
  const [questions, setQuestions] = useState<Question[]>([])
  const [pageLoading, setPageLoading] = useState(true)

  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)
  const [resultSaved, setResultSaved] = useState(false)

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
      setQuestions(buildQuestions(cardsRes.data ?? []))
      setPageLoading(false)
    })
  }, [user, categoryId])

  useEffect(() => {
    if (!done || resultSaved || !user || questions.length === 0) return

    supabase.from('quiz_results').insert({
      user_id: user.id,
      category_id: categoryId,
      score,
      total: questions.length,
    }).then(() => setResultSaved(true))
  }, [done, resultSaved, user, categoryId, score, questions.length])

  function handleSelect(option: string) {
    if (selected !== null) return
    setSelected(option)
    if (option === questions[index].correct) setScore(s => s + 1)
  }

  function handleNext() {
    if (index + 1 >= questions.length) {
      setDone(true)
    } else {
      setIndex(i => i + 1)
      setSelected(null)
    }
  }

  function restart() {
    setQuestions(qs => buildQuestions(qs.map(q => q.card)))
    setIndex(0)
    setSelected(null)
    setScore(0)
    setDone(false)
    setResultSaved(false)
  }

  if (loading || pageLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading…</p>
      </div>
    )
  }

  if (questions.length < 2) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-gray-700 font-medium">Need at least 2 cards to take a quiz.</p>
        <Link href={`/categories/${categoryId}`} className="text-blue-600 hover:underline text-sm">← Back</Link>
      </div>
    )
  }

  if (done) {
    const pct = Math.round((score / questions.length) * 100)
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 px-6 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Quiz Complete!</h1>
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 w-full max-w-sm">
          <p className="text-5xl font-bold text-blue-600 mb-1">{score}/{questions.length}</p>
          <p className="text-gray-500 text-sm">{pct}% correct</p>
          <p className="mt-4 text-sm text-gray-600">
            {pct === 100 ? 'Perfect score!' : pct >= 70 ? 'Great job!' : 'Keep practising!'}
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={restart}
            className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            Retry quiz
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

  const q = questions[index]

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <Link href={`/categories/${categoryId}`} className="text-sm text-blue-600 hover:underline">
          ← {categoryName}
        </Link>
        <span className="text-sm text-gray-500">{index + 1} / {questions.length}</span>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 gap-6">
        <div className="w-full max-w-lg bg-gray-200 rounded-full h-1.5">
          <div
            className="bg-blue-500 h-1.5 rounded-full transition-all"
            style={{ width: `${(index / questions.length) * 100}%` }}
          />
        </div>

        <div className="w-full max-w-lg bg-white rounded-2xl border border-gray-200 shadow-sm p-8 text-center">
          <p className="text-xs uppercase tracking-wide text-gray-400 font-medium mb-3">Question</p>
          <p className="text-xl font-semibold text-gray-900">{q.card.question}</p>
        </div>

        <div className="w-full max-w-lg grid grid-cols-1 gap-3">
          {q.options.map(option => {
            let style = 'border border-gray-200 bg-white text-gray-800 hover:bg-gray-50'
            if (selected !== null) {
              if (option === q.correct) style = 'border-2 border-green-500 bg-green-50 text-green-800'
              else if (option === selected) style = 'border-2 border-red-400 bg-red-50 text-red-800'
              else style = 'border border-gray-200 bg-white text-gray-400'
            }
            return (
              <button
                key={option}
                onClick={() => handleSelect(option)}
                disabled={selected !== null}
                className={`w-full text-left px-5 py-3 rounded-xl text-sm font-medium transition-colors ${style}`}
              >
                {option}
              </button>
            )
          })}
        </div>

        {selected !== null && (
          <div className="flex flex-col items-center gap-3">
            <p className={`text-sm font-medium ${selected === q.correct ? 'text-green-600' : 'text-red-500'}`}>
              {selected === q.correct ? 'Correct!' : `Wrong — the answer was "${q.correct}"`}
            </p>
            <button
              onClick={handleNext}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              {index + 1 >= questions.length ? 'See results' : 'Next question'}
            </button>
          </div>
        )}
      </main>
    </div>
  )
}
