"use client"

import React, { useEffect, useState } from "react"

const defaultApiBase = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:8000"

type Score = { id: number; player: string; score: number; created_at: string }

export default function Leaderboard() {
  const [scores, setScores] = useState<Score[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchScores() {
      try {
        setLoading(true)
        const resp = await fetch(`${defaultApiBase}/leaderboard?limit=20`)
        if (!resp.ok) throw new Error(await resp.text())
        const data = await resp.json()
        setScores(data)
      } catch (err: any) {
        setError(err?.message ?? String(err))
      } finally {
        setLoading(false)
      }
    }
    fetchScores()
  }, [])

  return (
    <main className="flex items-center justify-center min-h-screen">
      <div className="w-full max-w-md p-6">
        <h1 className="text-xl font-bold mb-4">Leaderboard</h1>
        {loading && <div>Loading…</div>}
        {error && <div className="text-red-600">{error}</div>}
        {!loading && !error && (
          <ol className="list-decimal pl-5">
            {scores.map((s) => (
              <li key={s.id} className="py-1">
                <div className="flex justify-between">
                  <span className="font-mono">{s.player}</span>
                  <span className="font-bold">{s.score}</span>
                </div>
                <div className="text-xs text-gray-500">{new Date(s.created_at).toLocaleString()}</div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </main>
  )
}
