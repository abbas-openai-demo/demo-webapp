import { useMemo, useState } from 'react'
import './ConnectFour.css'

const ROWS = 6
const COLS = 7
// Keep these in sync with CSS variables
const CELL = 56
const GAP = 8
const PAD = 8

function createEmptyBoard() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(0))
}

function inBounds(r, c) {
  return r >= 0 && r < ROWS && c >= 0 && c < COLS
}

function checkWin(board, lastRow, lastCol) {
  const player = board[lastRow][lastCol]
  if (!player) return false

  const dirs = [
    [0, 1], // horizontal
    [1, 0], // vertical
    [1, 1], // diag down-right
    [1, -1], // diag down-left
  ]

  for (const [dr, dc] of dirs) {
    let count = 1
    // forward direction
    let r = lastRow + dr
    let c = lastCol + dc
    while (inBounds(r, c) && board[r][c] === player) {
      count++
      r += dr
      c += dc
    }
    // reverse direction
    r = lastRow - dr
    c = lastCol - dc
    while (inBounds(r, c) && board[r][c] === player) {
      count++
      r -= dr
      c -= dc
    }
    if (count >= 4) return true
  }
  return false
}

export default function ConnectFour() {
  const [board, setBoard] = useState(createEmptyBoard())
  const [current, setCurrent] = useState(1) // 1 or 2
  const [winner, setWinner] = useState(0) // 0 none, 1 p1, 2 p2
  const [anim, setAnim] = useState(null) // { row, col, player }

  const isDraw = useMemo(() => {
    if (winner) return false
    return board.every(row => row.every(cell => cell !== 0))
  }, [board, winner])

  function drop(col) {
    if (winner || anim) return
    // find lowest empty cell in this column
    let targetRow = -1
    for (let r = ROWS - 1; r >= 0; r--) {
      if (board[r][col] === 0) {
        targetRow = r
        break
      }
    }
    if (targetRow === -1) return // column full

    // Start animation: render overlay disc, commit after animation ends
    setAnim({ row: targetRow, col, player: current })
  }

  function commitMove() {
    if (!anim) return
    const { row, col, player } = anim
    const next = board.map(r => r.slice())
    next[row][col] = player
    const didWin = checkWin(next, row, col)
    setBoard(next)
    setAnim(null)
    if (didWin) {
      setWinner(player)
    } else {
      setCurrent(c => (c === 1 ? 2 : 1))
    }
  }

  function reset() {
    setBoard(createEmptyBoard())
    setCurrent(1)
    setWinner(0)
  }

  function isColumnFull(col) {
    return board[0][col] !== 0
  }

  return (
    <div className="cf-container">
      <div className="cf-status" aria-live="polite">
        {winner ? (
          <span>
            Winner: {winner === 1 ? 'Red' : 'White'}
            {' '}
            <span className="badge" style={{ background: winner === 1 ? 'var(--p1)' : 'var(--p2)' }} />
          </span>
        ) : isDraw ? (
          <span>Draw! Board is full.</span>
        ) : (
          <span>
            Turn: {current === 1 ? 'Red' : 'White'}
            {' '}
            <span className="badge" style={{ background: current === 1 ? 'var(--p1)' : 'var(--p2)' }} />
          </span>
        )}
      </div>

      <div className="cf-controls">
        {Array.from({ length: COLS }, (_, c) => (
          <button
            key={c}
            className="cf-drop"
            onClick={() => drop(c)}
            disabled={!!winner || !!anim || isColumnFull(c)}
            aria-label={`Drop in column ${c + 1}`}
            title={isColumnFull(c) ? 'Column full' : 'Drop disc'}
          >
            ▼
          </button>
        ))}
      </div>

      <div className="cf-board" role="grid" aria-label="Connect Four board">
        {board.map((row, r) =>
          row.map((cell, c) => {
            const cls = cell === 1 ? 'cf-cell p1' : cell === 2 ? 'cf-cell p2' : 'cf-cell'
            return <div key={`${r}-${c}`} className={cls} role="gridcell" aria-label={`row ${r + 1}, col ${c + 1}`} />
          }),
        )}
        {anim && (
          <div
            className={`cf-anim-disc ${anim.player === 1 ? 'p1' : 'p2'}`}
            style={{
              '--left': `${PAD + anim.col * (CELL + GAP)}px`,
              '--start': `${-(CELL + PAD)}px`,
              '--end': `${PAD + anim.row * (CELL + GAP)}px`,
            }}
            onAnimationEnd={commitMove}
            aria-hidden="true"
          />
        )}
      </div>

      <div className="cf-actions">
        <button className="cf-reset" onClick={reset}>Reset</button>
      </div>
    </div>
  )
}
