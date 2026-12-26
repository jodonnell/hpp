import { useId, type CSSProperties } from 'react'
import { themes } from '../content/themes'
import type { ThemeId } from '../types'
import './river.css'

/** Stone outlines in a 240 by 140 box. The underside is the same outline, set lower. */
const outlines = [
  'M8 66C6 34 52 8 116 7C182 6 233 28 234 62C235 98 184 121 118 121C54 121 10 100 8 66Z',
  'M6 60C10 26 66 10 128 9C190 8 236 36 233 70C230 102 176 120 112 119C48 118 2 96 6 60Z',
  'M10 70C4 40 44 14 104 9C168 4 228 22 234 56C240 92 196 118 130 121C64 124 16 102 10 70Z',
]

/** Short strokes of light on the water: x, y, length. */
const glints = [
  [60, 60, 90],
  [240, 28, 60],
  [420, 150, 80],
  [90, 210, 120],
  [330, 330, 140],
  [560, 420, 170],
  [700, 40, 50],
  [820, 240, 110],
  [930, 400, 150],
  [1010, 130, 80],
  [1230, 210, 130],
  [1330, 70, 70],
  [1190, 350, 160],
  [620, 230, 90],
  [180, 440, 150],
]
/** The sun's (or moon's) path across the water, widening toward the viewer. */
const sunPath = [
  [1112, 14, 36],
  [1096, 34, 62],
  [1118, 54, 44],
  [1084, 78, 88],
  [1110, 104, 64],
  [1070, 134, 112],
  [1102, 166, 80],
  [1056, 202, 140],
]
const stars = [
  [90, 40],
  [250, 88],
  [480, 30],
  [640, 92],
  [790, 48],
  [930, 24],
  [1010, 100],
  [1240, 36],
  [1330, 92],
  [1400, 28],
]

const strokes = (lines: number[][]) =>
  lines.map(([x, y, length]) => (
    <path key={`${x}-${y}`} d={`M${x} ${y}q${length / 4} -5 ${length / 2} 0t${length / 2} 0`} />
  ))

function FarShore() {
  return (
    <svg className="far-shore" viewBox="0 0 1440 230" preserveAspectRatio="xMaxYMax slice">
      <g className="stars">
        {stars.map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="1.8" />
        ))}
      </g>
      <circle className="halo" cx="1130" cy="112" r="92" />
      <circle className="halo" cx="1130" cy="112" r="64" />
      <circle className="sun" cx="1130" cy="112" r="40" />
      <path
        className="hill-3"
        d="M0 176C140 128 250 142 380 164C520 186 610 126 760 138C900 150 960 168 1080 146C1210 120 1320 104 1440 132V230H0Z"
      />
      <path
        className="hill-2"
        d="M0 196C120 178 260 160 420 184C560 204 720 172 860 180C1010 190 1120 196 1230 172C1320 152 1390 158 1440 168V230H0Z"
      />
      <g className="trees">
        {[1236, 1262, 1284, 1312, 1336, 1366, 1392, 1418].map((x, i) => (
          <ellipse key={x} cx={x} cy={192 - (i % 3) * 7} rx="19" ry={26 + (i % 3) * 7} />
        ))}
        {[24, 52, 84, 112, 146].map((x, i) => (
          <ellipse key={x} cx={x} cy={200 - (i % 2) * 7} rx="21" ry={21 + (i % 2) * 7} />
        ))}
      </g>
      <path
        className="hill-1"
        d="M0 210C180 200 330 214 520 216C720 218 860 208 1040 212C1200 214 1330 200 1440 204V230H0Z"
      />
    </svg>
  )
}

function NearBank() {
  const reeds = (x: number, flip: 1 | -1) => (
    <g className="reeds" transform={`translate(${x} 150) scale(${flip} 1)`}>
      <path d="M0 0C4 -50 0 -96 -10 -132M16 0C18 -42 26 -84 42 -112M30 0C30 -30 40 -56 60 -74M-14 0C-16 -34 -26 -62 -42 -84" />
      <path className="heads" d="M-10 -132l-4 -20M42 -112l8 -18" />
    </g>
  )
  return (
    <svg className="near-bank" viewBox="0 0 1440 170" preserveAspectRatio="xMaxYMax slice">
      <path
        className="bank-back"
        d="M0 128C200 112 400 140 640 146C900 152 1080 134 1240 112C1320 100 1390 96 1440 98V170H0Z"
      />
      {reeds(1330, 1)}
      {reeds(1400, -1)}
      <path
        className="bank-front"
        d="M0 146C240 138 460 156 760 158C1020 160 1220 146 1440 126V170H0Z"
      />
    </svg>
  )
}

function Stone({ outline, moss }: { outline: string; moss: number }) {
  const clip = useId()
  return (
    <svg viewBox="0 0 240 140" preserveAspectRatio="none" aria-hidden="true">
      <ellipse className="ring" cx="120" cy="96" rx="136" ry="56" />
      <ellipse className="ring late" cx="120" cy="96" rx="136" ry="56" />
      <ellipse className="shade" cx="124" cy="104" rx="118" ry="44" />
      <g className="body">
        <path className="side" d={outline} transform="translate(0 13)" />
        <path className="top" d={outline} />
        <clipPath id={clip}>
          <path d={outline} />
        </clipPath>
        <g clipPath={`url(#${clip})`}>
          <path className="light" d="M4 62C20 22 80 8 150 10C96 16 44 32 26 76Z" />
          <path className="dusk" d="M238 40C236 92 170 116 84 112C150 132 236 128 244 70Z" />
          {moss > 0 && (
            <path
              className="moss"
              d="M-4 84C10 74 18 86 28 88C40 90 40 102 54 103C68 104 70 114 84 126L-4 140Z"
            />
          )}
          {moss > 1 && (
            <path
              className="moss"
              d="M160 -4C164 14 176 12 184 20C194 30 206 24 214 36C220 46 230 44 246 58V-4Z"
            />
          )}
        </g>
        {moss > 0 && (
          <g className="blooms">
            <circle cx="24" cy="97" r="3.500" />
            <circle cx="46" cy="110" r="3" />
            {moss > 1 && <circle cx="200" cy="22" r="3.500" />}
            {moss > 2 && <circle cx="218" cy="42" r="3" />}
          </g>
        )}
      </g>
    </svg>
  )
}

/** The front page: a river crossed by six stones, one for each theme. */
export default function RiverScene({ written }: { written: Partial<Record<ThemeId, number>> }) {
  const anyMoss = Object.values(written).some((n) => n > 0)
  return (
    <section className="river">
      <div className="scenery" aria-hidden="true">
        <FarShore />
        <div className="stream">
          <svg viewBox="0 0 1440 500" preserveAspectRatio="xMaxYMin slice">
            <g className="glints">{strokes(glints.filter((_, i) => i % 2 === 0))}</g>
            <g className="glints other">{strokes(glints.filter((_, i) => i % 2 === 1))}</g>
            <g className="glints sunlit">{strokes(sunPath)}</g>
          </svg>
        </div>
        <NearBank />
      </div>
      <div className="river-words">
        <h1>Where would you like to step in?</h1>
        <p>
          There is no order to follow.
          {anyMoss && ' Moss grows on the stones you’ve written on.'}
        </p>
      </div>
      <nav className="crossing" aria-label="Themes">
        {themes.map((t, i) => {
          const count = written[t.id] ?? 0
          return (
            <a
              key={t.id}
              className={`stone stone-${i + 1}`}
              href={`#/exercises/${t.id}`}
              style={{ '--stone': `var(--${t.id})` } as CSSProperties}
            >
              <Stone outline={outlines[i % outlines.length]} moss={count} />
              <span className="stone-words">
                <strong>{t.name}</strong>
                <span className="tagline">{t.tagline}</span>
                {count > 0 && (
                  <span className="visually-hidden">
                    {count} {count === 1 ? 'piece' : 'pieces'} of writing
                  </span>
                )}
              </span>
            </a>
          )
        })}
      </nav>
    </section>
  )
}
