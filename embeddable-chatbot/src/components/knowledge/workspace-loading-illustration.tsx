import { Bar, Stage, Text, Window } from '@/components/stageshow/kit'
import './workspace-loading-illustration.css'

// Loading state for the Docket workspace: the shell of the page that is about to
// load, drawn in its own geometry and shimmering where data will land. Nothing
// resolves early, so the picture never claims content the page doesn't have yet.
// The window is pinned to the foot of the page and runs off it; the page is the
// ground, so the stage has none. Real words only on the chrome that is always
// there (Docket, Home, Overview, and the table's column heads).

const NAV = [64, 52, 70, 46]
const CARDS = [
  [44, 62],
  [38, 54],
  [48, 58],
]
const ROWS = [
  [96, 24, 40, 34],
  [78, 24, 40, 34],
  [88, 24, 40, 34],
  [70, 24, 40, 34],
]

/** Docket's own mark (the same glyph as the app's sidebar). */
function Mark() {
  return (
    <svg className="lk-mark" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M21 3L3 10.53L10.94 13.06L13.47 21L21 3ZM11.41 12.33L16.48 7.26L10.2 11.23L11.41 12.33Z" />
    </svg>
  )
}

/** A bar that shimmers; `i` staggers the sweep down the page, top to bottom. */
function Sk({ w, h = 8, r, i = 0 }: { w: number | string; h?: number; r?: number; i?: number }) {
  return <Bar w={w} h={h} r={r ?? h / 2} tone={2} className="lk-sk" style={{ ['--i' as string]: i }} />
}

export function WorkspaceLoadingIllustration() {
  return (
    <Stage
      width={720}
      height={280}
      compact={{ below: 560, width: 358, height: 280 }}
      initial={{}}
      fill
      className="lk"
      tokens={{ '--ss-font': '"Plus Jakarta Sans", system-ui, sans-serif', '--ss-accent': '#d95829' }}
    >
      {(_s, _rect, layout) => {
        const compact = layout === 'compact'
        return (
          <Window url="docket.ai/knowledge" urlShape="pill" className="lk-win">
            <div className="lk-body">
              {!compact && (
                <aside className="lk-side">
                  <div className="lk-brand">
                    <Mark />
                    <Text className="lk-brand__name">Docket</Text>
                  </div>
                  <div className="lk-nav" data-on>
                    <Bar w={12} h={12} r={3} tone={4} />
                    <Text className="lk-nav__label">Home</Text>
                  </div>
                  {NAV.map((w, i) => (
                    <div key={i} className="lk-nav">
                      <Bar w={12} h={12} r={3} tone={2} />
                      <Sk w={w} h={7} i={i} />
                    </div>
                  ))}
                </aside>
              )}

              <div className="lk-main">
                <div className="lk-head">
                  <Text className="lk-title">Overview</Text>
                  <Bar w={compact ? 44 : 64} h={22} r={11} tone={2} />
                </div>

                <div className="lk-cards">
                  {CARDS.slice(0, compact ? 2 : 3).map(([a, b], i) => (
                    <div key={i} className="lk-card">
                      <Sk w={a!} h={6} i={i} />
                      <Sk w={b!} h={14} r={5} i={i} />
                    </div>
                  ))}
                </div>

                <div className="lk-table">
                  <div className="lk-row lk-row--head">
                    <Text className="lk-th">Group</Text>
                    <Text className="lk-th lk-num">Docs</Text>
                    <Text className="lk-th lk-num">Spend</Text>
                  </div>
                  {ROWS.map(([name, , docs, spend], i) => (
                    <div key={i} className="lk-row">
                      <span className="lk-name">
                        <Bar w={16} h={16} r={5} tone={2} />
                        <Sk w={name!} h={8} i={i + 2} />
                      </span>
                      <span className="lk-num">
                        <Sk w={docs!} h={8} i={i + 2} />
                      </span>
                      <span className="lk-num">
                        <Sk w={spend!} h={8} i={i + 2} />
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Window>
        )
      }}
    </Stage>
  )
}
