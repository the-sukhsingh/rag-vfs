import { Bar, Bubble, Icon, Stage, Text, Thread, Window } from '@/components/stageshow/kit'
import './keys-empty-illustration.css'

// Empty state for "API keys": a customer's site with its Docket widget answering,
// and the key that makes it work straddling the window's left edge. Real words
// only on the key and the conversation; the page is filler.

export function KeysEmptyIllustration() {
  return (
    <Stage
      width={520}
      height={280}
      compact={{ below: 520, width: 358, height: 280 }}
      className="dk-keys"
      tokens={{
        '--ss-font': '"Plus Jakarta Sans", system-ui, sans-serif',
        '--ss-accent': '#d95829',
        '--ss-accent-soft': '#fbebe3',
      }}
    >
      {(_state, _rect, layout) => {
        const compact = layout === 'compact'
        return (
          <>
            <Window url="acme.com" urlShape="pill" className="dk-window">
              <div className="dk-page">
                <div className="dk-nav">
                  <Bar w={compact ? 40 : 44} h={8} tone={4} />
                  {!compact && <Bar w={28} h={6} tone={2} />}
                  {!compact && <Bar w={32} h={6} tone={2} />}
                </div>
                <div className="dk-hero">
                  <Bar w={compact ? 44 : 124} h={10} tone={4} />
                  <Bar w={compact ? 36 : 92} h={10} tone={4} />
                </div>
                <div className="dk-copy">
                  <Bar w={compact ? 46 : 136} h={6} tone={2} />
                  <Bar w={compact ? 38 : 118} h={6} tone={2} />
                  <Bar w={compact ? 42 : 128} h={6} tone={2} />
                </div>
              </div>

              {/* The site's chat widget, open where the product puts it */}
              <div className="dk-widget" data-target="widget">
                <div className="dk-widget__head">
                  <Text className="dk-widget__title">Acme Support</Text>
                  <Icon name="close" size={14} stroke={1.75} className="dk-widget__close" />
                </div>
                <Thread className="dk-thread">
                  <Bubble from="me" tail={false}>
                    Ship to Canada?
                  </Bubble>
                  <Bubble from="them" tail={false} data-target="answer">
                    Yes, in 3–5 days.
                  </Bubble>
                </Thread>
                <div className="dk-composer">
                  <Bar w={compact ? 56 : 72} h={6} tone={2} />
                  <Icon name="send" size={14} stroke={1.75} className="dk-composer__send" />
                </div>
              </div>
            </Window>

            {/* The key: what this empty state asks the developer to create */}
            <div className="dk-key" data-target="key">
              <div className="dk-key__head">
                <span className="dk-key__icon">
                  <Icon name="lock" size={12} filled />
                </span>
                <Text className="dk-key__name">{compact ? 'Widget key' : 'Website widget'}</Text>
              </div>
              <Text className="dk-key__value">{compact ? 'pk_live_7f3a…' : 'pk_live_7f3a…c21e'}</Text>
              <Bar w={compact ? 52 : 64} h={5} tone={2} />
            </div>
          </>
        )
      }}
    </Stage>
  )
}
