import Game from "./components/Game"
import Link from "next/link"

export default function Home() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen gap-6">
      <h1 className="text-2xl font-bold">Nokia Snake</h1>
      <div className="w-max">
        <Game />
      </div>
      <div className="mt-4">
        <Link href="/leaderboard" className="underline text-sm">View Leaderboard</Link>
      </div>
    </main>
  )
}
