export type {
  TaskStatus,
  TaskPriority,
  TaskCategory,
  TaskRow as Task,
  UserPreferencesRow as UserPreferences,
  WidgetLayoutItem,
  TeamMemberRow as TeamMember,
  LabelRow as Label,
  CommentRow as Comment,
  ActivityLogRow as ActivityLogEntry,
  ActivityAction,
} from './database'

export const COLUMNS: { id: import('./database').TaskStatus; title: string }[] = [
  { id: 'todo', title: 'To Do' },
  { id: 'in_progress', title: 'In Progress' },
  { id: 'in_review', title: 'In Review' },
  { id: 'done', title: 'Done' },
]

export type WidgetKey = 'board' | 'stats' | 'sports' | 'upcoming' | 'team'

export const WIDGET_LABELS: Record<WidgetKey, string> = {
  board: 'Board',
  stats: 'Stats / Summary',
  sports: 'Sports Corner',
  upcoming: 'Upcoming / Time Blocks',
  team: 'Team',
}

export type ThemeName = 'sports' | 'spring' | 'summer' | 'autumn' | 'winter'

export const THEMES: { id: ThemeName; label: string; emoji: string }[] = [
  { id: 'sports', label: 'Sports', emoji: '🏟️' },
  { id: 'spring', label: 'Spring', emoji: '🌸' },
  { id: 'summer', label: 'Summer', emoji: '☀️' },
  { id: 'autumn', label: 'Autumn', emoji: '🍂' },
  { id: 'winter', label: 'Winter', emoji: '❄️' },
]
