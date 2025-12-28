"use client"

import React, { useEffect, useRef, useState } from "react"
import Link from "next/link"

const GRID_SIZE = 16
const CELL_SIZE = 18 // px
const INITIAL_SPEED = 200 // milliseconds per tick
const LEVEL_UP_EVERY = 5 // points per level

type Pos = { x: number; y: number }

const defaultApiBase = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:8000"

function randomFood(snake: Pos[]) {
  let x = Math.floor(Math.random() * GRID_SIZE)
  let y = Math.floor(Math.random() * GRID_SIZE)
  while (snake.some((s) => s.x === x && s.y === y)) {
    x = Math.floor(Math.random() * GRID_SIZE)
    y = Math.floor(Math.random() * GRID_SIZE)
  }
  return { x, y }
}

export default function Game() {
  const [snake, setSnake] = useState<Pos[]>([{ x: 8, y: 8 }, { x: 7, y: 8 }])
  const [dir, setDir] = useState<Pos>({ x: 1, y: 0 })
  const [food, setFood] = useState<Pos>(() => randomFood([{ x: 8, y: 8 }, { x: 7, y: 8 }]))
  const [running, setRunning] = useState(true)
  const [score, setScore] = useState(0)
  const [high, setHigh] = useState<number>(() => Number(localStorage.getItem("nokia_snake_high") ?? 0))
  const [tickMs, setTickMs] = useState(INITIAL_SPEED)
  const [gameOver, setGameOver] = useState(false)
  const [submitState, setSubmitState] = useState<{status: "idle"|"sending"|"ok"|"error"; message?: string}>({status:"idle"})
  const [playerName, setPlayerName] = useState<string>(() => localStorage.getItem("nokia_player") ?? "Anonymous")

  const touchStartRef = useRef<{x:number;y:number}|null>(null)

  // keyboard
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (gameOver) return
      if (e.key === "ArrowUp" || e.key === "w") setDir((d) => (d.y === 1 ? d : { x: 0, y: -1 }))
      if (e.key === "ArrowDown" || e.key === "s") setDir((d) => (d.y === -1 ? d : { x: 0, y: 1 }))
      if (e.key === "ArrowLeft" || e.key === "a") setDir((d) => (d.x === 1 ? d : { x: -1, y: 0 }))
      if (e.key === "ArrowRight" || e.key === "d") setDir((d) => (d.x === -1 ? d : { x: 1, y: 0 }))
      if (e.key === "p" || e.key === " ") setRunning((r) => !r)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [gameOver])

  // touch handlers
  function onTouchStart(e: React.TouchEvent) {
    const t = e.touches[0]
    touchStartRef.current = { x: t.clientX, y: t.clientY }
  }
  function onTouchEnd(e: React.TouchEvent) {
    const t = e.changedTouches[0]
    const start = touchStartRef.current
    if (!start) return
    const dx = t.clientX - start.x
    const dy = t.clientY - start.y
    if (Math.abs(dx) > Math.abs(dy)) {
      // horizontal
      if (dx > 20) setDir((d) => (d.x === -1 ? d : { x: 1, y: 0 }))
      else if (dx < -20) setDir((d) => (d.x === 1 ? d : { x: -1, y: 0 }))
    } else {
      // vertical
      if (dy > 20) setDir((d) => (d.y === -1 ? d : { x: 0, y: 1 }))
      else if (dy < -20) setDir((d) => (d.y === 1 ? d : { x: 0, y: -1 }))
    }
    touchStartRef.current = null
  }

  // tick
  useEffect(() => {
    if (!running || gameOver) return
    const id = setInterval(() => {
      setSnake((prev) => {
        const head = prev[0]
        const newHead = { x: (head.x + dir.x + GRID_SIZE) % GRID_SIZE, y: (head.y + dir.y + GRID_SIZE) % GRID_SIZE }
        const collided = prev.some((p) => p.x === newHead.x && p.y === newHead.y)
        if (collided) {
          setGameOver(true)
          setRunning(false)
          return prev
        }
        let grew = false
        if (newHead.x === food.x && newHead.y === food.y) {
          grew = true
          setFood((s) => randomFood([newHead, ...prev]))
          setScore((s) => {
            const ns = s + 1
            const nextLevel = Math.floor(ns / LEVEL_UP_EVERY)
            const base = Math.max(20, INITIAL_SPEED - nextLevel * 15)
            setTickMs(base)
            return ns
          })
        }
        const next = [newHead, ...prev]
        if (!grew) next.pop()
        return next
      })
    }, tickMs)
    return () => clearInterval(id)
  }, [running, dir, food, tickMs, gameOver])

  // update high score on game over
  useEffect(() => {
    if (gameOver) {
      if (score > high) {
        localStorage.setItem("nokia_snake_high", String(score))
        setHigh(score)
      }
    }
  }, [gameOver])

  function restart() {
    setSnake([{ x: 8, y: 8 }, { x: 7, y: 8 }])
    setDir({ x: 1, y: 0 })
    setFood(randomFood([{ x: 8, y: 8 }, { x: 7, y: 8 }]))
    setScore(0)
    setTickMs(INITIAL_SPEED)
    setGameOver(false)
    setRunning(true)
    setSubmitState({status:"idle"})
  }

  async function submitScore() {
    if (score <= 0) {
      setSubmitState({status:"error", message: "Score must be > 0"})
      return
    }
    setSubmitState({status:"sending"})
    try {
      const resp = await fetch(`${defaultApiBase}/score`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ player: playerName || "Anonymous", score }),
      })
      if (!resp.ok) throw new Error(await resp.text())
      localStorage.setItem("nokia_player", playerName || "Anonymous")
      setSubmitState({status:"ok", message:"Submitted"})
    } catch (err: any) {
      setSubmitState({status:"error", message: err?.message ?? String(err)})
    }
  }

  // visual grid
  const cells: Array<{ key: string; kind: "empty" | "snake" | "food"; pos: Pos }> = []
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      const key = `${x}-${y}`
      const isSnake = snake.some((s) => s.x === x && s.y === y)
      const isFood = food.x === x && food.y === y
      cells.push({ key, kind: isFood ? "food" : isSnake ? "snake" : "empty", pos: { x, y } })
    }
  }

  const level = Math.floor(score / LEVEL_UP_EVERY) + 1

  return (
    <div className="game-root" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <div className="hud">
        <div>Score: <strong>{score}</strong></div>
        <div>High: <strong>{high}</strong></div>
        <div>Level: <strong>{level}</strong></div>
        <div>Speed: <strong>{Math.max(50, Math.round(1000 / tickMs))} ticks/s</strong></div>
      </div>

      <div className={`board ${running ? "running" : "paused"}`} style={{ width: GRID_SIZE * CELL_SIZE, height: GRID_SIZE * CELL_SIZE }}>
        {cells.map((c) => (
          <div
            key={c.key}
            className={`cell ${c.kind}`}
            style={{ width: CELL_SIZE - 2, height: CELL_SIZE - 2 }}
          />
        ))}
      </div>

      <div className="controls">
        <button className="btn" onClick={() => setRunning((r) => !r)}>{running ? "Pause" : "Resume"}</button>
        <button className="btn" onClick={restart}>Restart</button>
      </div>

      <div className="touchpad">
        <button className="dir up" onClick={() => setDir((d) => (d.y === 1 ? d : { x: 0, y: -1 }))}>▲</button>
        <div style={{display:'flex'}}>
          <button className="dir left" onClick={() => setDir((d) => (d.x === 1 ? d : { x: -1, y: 0 }))}>◀</button>
          <button className="dir right" onClick={() => setDir((d) => (d.x === -1 ? d : { x: 1, y: 0 }))}>▶</button>
        </div>
        <button className="dir down" onClick={() => setDir((d) => (d.y === -1 ? d : { x: 0, y: 1 }))}>▼</button>
      </div>

      {gameOver && (
        <div className="game-over">
          <h2>Game Over</h2>
          <div>Your score: <strong>{score}</strong></div>
          <label className="player-input">Name: <input value={playerName} onChange={(e)=>{ setPlayerName(e.target.value); localStorage.setItem("nokia_player", e.target.value) }} /></label>
          <div style={{marginTop:8}}>
            <button className="btn" onClick={submitScore} disabled={submitState.status === "sending"}>Submit Score</button>
            <button className="btn" onClick={restart} style={{marginLeft:8}}>Play Again</button>
          </div>
          <div className="submit-msg">{submitState.status === "sending" ? "Sending..." : submitState.message ?? ""} {submitState.status === "ok" && <span style={{marginLeft:8}}><Link href="/leaderboard">View leaderboard</Link></span>}</div>
        </div>
      )}

      <style jsx>{`
        .game-root { display:flex; flex-direction:column; align-items:center; gap:12px; padding:18px; }
        .hud { display:flex; gap:14px; font-family: 'Courier New', monospace; color:#083; }
        .board { background:#042; display:grid; grid-template-columns: repeat(${GRID_SIZE}, ${CELL_SIZE}px); grid-auto-rows: ${CELL_SIZE}px; border: 6px solid #0b3; box-shadow: inset 0 0 8px rgba(0,0,0,0.6); }
        .cell { box-sizing:border-box; border-radius:1px; margin:1px }
        .cell.empty { background: #031; }
        .cell.snake { background: #0f0; box-shadow: 0 0 0 1px #030 inset; }
        .cell.food { background: #ff0; }
        .controls { display:flex; gap:8px }
        .btn { background:#0b3; color:#020; padding:6px 10px; border-radius:6px; font-weight:700 }
        .touchpad { display:flex; flex-direction:column; gap:6px; align-items:center }
        .dir { background:transparent; color:#0f0; font-size:20px; border:1px solid #093; padding:6px 8px; border-radius:6px }
        .game-over { background:rgba(0,0,0,0.6); border:2px solid #0b3; padding:12px; margin-top:10px; color:#0f0; }
        .player-input input { margin-left:8px; background:#022; border:1px solid #093; color:#afa; padding:4px }
        .submit-msg { color:#bfb; margin-top:6px }
        @media (max-width:600px){ .board { transform: scale(.8); } }
      `}</style>
    </div>
  )
}
