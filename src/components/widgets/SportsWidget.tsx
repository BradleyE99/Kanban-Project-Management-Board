import { useMemo } from 'react'
import { Trophy, Flame, Volleyball, Dumbbell } from 'lucide-react'
import { useBoardData } from '../../contexts/BoardDataContext'
import { WidgetCard } from './WidgetCard'

const SPORT_ICONS = [Volleyball, Dumbbell, Trophy]

const HYPE_MESSAGES = [
  "Let's get after it — game plan's set!",
  'Keep the streak alive, champ.',
  'Every task moved is a point on the board.',
  'Warm-up done. Time to play.',
]

export function SportsWidget() {
  const { tasks } = useBoardData()

  const { score, inPlay, message, Icon } = useMemo(() => {
    const done = tasks.filter((t) => t.status === 'done').length
    const active = tasks.filter((t) => t.status === 'in_progress').length
    const dayIndex = new Date().getDay()
    return {
      score: done,
      inPlay: active,
      message: HYPE_MESSAGES[dayIndex % HYPE_MESSAGES.length],
      Icon: SPORT_ICONS[dayIndex % SPORT_ICONS.length],
    }
  }, [tasks])

  return (
    <WidgetCard title="Sports Corner" icon={<Icon size={13} style={{ color: 'var(--color-primary)' }} />}>
      <div className="flex flex-col items-center gap-3 py-1 text-center">
        <div
          className="flex h-16 w-16 items-center justify-center rounded-full"
          style={{ background: 'var(--color-primary)', opacity: 0.15 }}
        />
        <div className="-mt-14 flex h-16 w-16 items-center justify-center rounded-full" style={{ color: 'var(--color-primary)' }}>
          <Icon size={30} />
        </div>
        <p className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>
          {message}
        </p>
        <div className="flex gap-4">
          <div className="flex flex-col items-center">
            <span className="flex items-center gap-1 text-xl font-bold" style={{ color: 'var(--color-success)' }}>
              <Trophy size={16} /> {score}
            </span>
            <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              Wins
            </span>
          </div>
          <div className="flex flex-col items-center">
            <span className="flex items-center gap-1 text-xl font-bold" style={{ color: 'var(--color-accent)' }}>
              <Flame size={16} /> {inPlay}
            </span>
            <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
              In play
            </span>
          </div>
        </div>
      </div>
    </WidgetCard>
  )
}
