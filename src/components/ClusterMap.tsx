import type { Branch } from '../types'

const ROW = 52

/**
 * Draws a cluster map as a tree growing out of both sides of the center. Every offshoot gets
 * its own row, so words never overlap however large the map becomes.
 */
export default function ClusterMap({ center, branches }: { center: string; branches: Branch[] }) {
  const filled = branches
    .map((b) => ({ text: b.text, children: b.children.filter((c) => c.trim()) }))
    .filter((b) => b.text.trim() || b.children.length)
  const sides = [filled.filter((_, i) => i % 2 === 0), filled.filter((_, i) => i % 2 === 1)]
  const rowsIn = (side: typeof filled) =>
    side.reduce((n, b) => n + Math.max(1, b.children.length), 0)
  const height = Math.max(3, ...sides.map(rowsIn)) * ROW

  const nodes: { x: number; y: number; text: string; level: 'branch' | 'leaf' }[] = []
  const lines: string[] = []
  const curve = (x1: number, y1: number, x2: number, y2: number) =>
    lines.push(`M${x1} ${y1}C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}`)

  sides.forEach((side, s) => {
    // Side 0 grows to the right, side 1 to the left. x is a percentage of the width.
    const at = (distance: number) => (s === 0 ? 50 + distance : 50 - distance)
    let y = (height - rowsIn(side) * ROW) / 2
    for (const branch of side) {
      const rows = Math.max(1, branch.children.length)
      const branchY = y + (rows * ROW) / 2
      curve(50, height / 2, at(20), branchY)
      nodes.push({ x: at(20), y: branchY, text: branch.text || '…', level: 'branch' })
      branch.children.forEach((child, i) => {
        const childY = y + (i + 0.5) * ROW
        curve(at(20), branchY, at(41), childY)
        nodes.push({ x: at(41), y: childY, text: child, level: 'leaf' })
      })
      y += rows * ROW
    }
  })

  return (
    <div className="map-scroll" tabIndex={0} role="group" aria-label="Your map">
      <div className="map" style={{ height }}>
        <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" aria-hidden="true">
          {lines.map((d, i) => (
            <path key={i} d={d} vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
        <span className="node center" style={{ left: '50%', top: height / 2 }}>
          {center}
        </span>
        {nodes.map((n, i) => (
          <span key={i} className={`node ${n.level}`} style={{ left: `${n.x}%`, top: n.y }}>
            {n.text}
          </span>
        ))}
      </div>
    </div>
  )
}
