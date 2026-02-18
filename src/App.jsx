import { useEffect, useMemo, useState } from 'react'
import './App.css'

const HUMAN = 'X'
const AI = 'O'

const winPatterns = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]

function calculateWinner(board) {
  for (const [a, b, c] of winPatterns) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a]
    }
  }
  return null
}

function isBoardFull(board) {
  return board.every((cell) => cell !== null)
}

function getBestMove(board) {
  const availableMoves = board
    .map((cell, idx) => (cell === null ? idx : null))
    .filter((idx) => idx !== null)

  for (const move of availableMoves) {
    const next = [...board]
    next[move] = AI
    if (calculateWinner(next) === AI) return move
  }

  for (const move of availableMoves) {
    const next = [...board]
    next[move] = HUMAN
    if (calculateWinner(next) === HUMAN) return move
  }

  if (board[4] === null) return 4

  const corners = [0, 2, 6, 8].filter((idx) => board[idx] === null)
  if (corners.length) {
    return corners[Math.floor(Math.random() * corners.length)]
  }

  return availableMoves[Math.floor(Math.random() * availableMoves.length)]
}

function App() {
  const [board, setBoard] = useState(Array(9).fill(null))
  const [isHumanTurn, setIsHumanTurn] = useState(true)

  const winner = useMemo(() => calculateWinner(board), [board])
  const draw = !winner && isBoardFull(board)

  useEffect(() => {
    if (!isHumanTurn && !winner && !draw) {
      const timer = setTimeout(() => {
        setBoard((currentBoard) => {
          const move = getBestMove(currentBoard)
          if (move === undefined) return currentBoard
          const next = [...currentBoard]
          next[move] = AI
          return next
        })
        setIsHumanTurn(true)
      }, 450)

      return () => clearTimeout(timer)
    }
  }, [isHumanTurn, winner, draw])

  const status = winner
    ? winner === HUMAN
      ? 'Wygrałeś!'
      : 'Komputer wygrał!'
    : draw
      ? 'Remis!'
      : isHumanTurn
        ? 'Twój ruch (X)'
        : 'Ruch komputera (O)...'

  const onCellClick = (index) => {
    if (!isHumanTurn || board[index] || winner || draw) return

    const next = [...board]
    next[index] = HUMAN
    setBoard(next)
    setIsHumanTurn(false)
  }

  const resetGame = () => {
    setBoard(Array(9).fill(null))
    setIsHumanTurn(true)
  }

  return (
    <main className="game">
      <h1>Kółko i Krzyżyk</h1>
      <p className="subtitle">Tryb: 1 gracz vs komputer</p>

      <div className="status">{status}</div>

      <div className="board" role="grid" aria-label="Plansza kółko i krzyżyk">
        {board.map((cell, index) => (
          <button
            key={index}
            className="cell"
            onClick={() => onCellClick(index)}
            disabled={Boolean(cell) || Boolean(winner) || draw || !isHumanTurn}
            aria-label={`Pole ${index + 1}`}
          >
            {cell}
          </button>
        ))}
      </div>

      <button className="reset" onClick={resetGame}>
        Zagraj jeszcze raz
      </button>
    </main>
  )
}

export default App
