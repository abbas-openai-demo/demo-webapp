import './Title.css'

export default function Title({ text = 'Connect Four' }) {
  const chars = Array.from(text)
  return (
    <h1 className="cf-title" aria-label={text}>
      {chars.map((ch, i) =>
        ch === ' ' ? (
          <span key={`s-${i}`} className="space" aria-hidden="true"> </span>
        ) : (
          <span key={i} className="char" style={{ '--i': i }}>
            {ch}
          </span>
        ),
      )}
    </h1>
  )
}

