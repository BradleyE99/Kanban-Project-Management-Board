// Hand-written mirror of the Supabase schema in supabase/migrations/0001_init.sql.
// If the schema changes, update this alongside the migration.
//
// IMPORTANT: every Row/Insert/Update/table shape below uses `type`, not
// `interface`. postgrest-js's generics require each of these to structurally
// satisfy `Record<string, unknown>`, and TypeScript only grants that to
// `type` object aliases — a declared `interface` does not qualify, even
// though it looks identical. Using `interface` here silently collapses the
// whole client to `never` types with no useful error at the call site.

export type TaskStatus = 'todo' | 'in_progress' | 'in_review' | 'done'
export type TaskPriority = 'low' | 'normal' | 'high'
export type TaskCategory = 'personal' | 'work'

export type TaskRow = {
  id: string
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  category: TaskCategory
  due_date: string | null
  start_time: string | null
  end_time: string | null
  position: number
  user_id: string
  created_at: string
  updated_at: string
}

export type WidgetLayoutItem = {
  i: string
  x: number
  y: number
  w: number
  h: number
  minW?: number
  minH?: number
}

export type UserPreferencesRow = {
  user_id: string
  theme: string
  widget_visibility: Record<string, boolean>
  widget_layout: WidgetLayoutItem[]
  category_filter: TaskCategory | 'all'
  updated_at: string
}

export type TeamMemberRow = {
  id: string
  user_id: string
  name: string
  avatar_color: string
  created_at: string
}

export type TaskAssigneeRow = {
  task_id: string
  member_id: string
  user_id: string
}

export type LabelRow = {
  id: string
  user_id: string
  name: string
  color: string
}

export type TaskLabelRow = {
  task_id: string
  label_id: string
  user_id: string
}

export type CommentRow = {
  id: string
  task_id: string
  user_id: string
  body: string
  created_at: string
}

export type ActivityAction = 'created' | 'status_changed' | 'edited' | 'assigned' | 'unassigned' | 'commented'

export type ActivityLogRow = {
  id: string
  task_id: string
  user_id: string
  action: ActivityAction
  detail: Record<string, unknown> | null
  created_at: string
}

// Matches the shape `supabase gen types typescript` produces, which the
// postgrest-js generics require: every table needs Relationships, and the
// schema needs Views/Functions even when empty.
type NoRelationships = { Relationships: [] }

export type Database = {
  public: {
    Tables: {
      tasks: {
        Row: TaskRow
        Insert: Partial<TaskRow> & { title: string; user_id: string }
        Update: Partial<TaskRow>
      } & NoRelationships
      user_preferences: {
        Row: UserPreferencesRow
        Insert: Partial<UserPreferencesRow> & { user_id: string }
        Update: Partial<UserPreferencesRow>
      } & NoRelationships
      team_members: {
        Row: TeamMemberRow
        Insert: Partial<TeamMemberRow> & { name: string; user_id: string }
        Update: Partial<TeamMemberRow>
      } & NoRelationships
      task_assignees: { Row: TaskAssigneeRow; Insert: TaskAssigneeRow; Update: Partial<TaskAssigneeRow> } & NoRelationships
      labels: {
        Row: LabelRow
        Insert: Partial<LabelRow> & { name: string; user_id: string }
        Update: Partial<LabelRow>
      } & NoRelationships
      task_labels: { Row: TaskLabelRow; Insert: TaskLabelRow; Update: Partial<TaskLabelRow> } & NoRelationships
      comments: {
        Row: CommentRow
        Insert: Partial<CommentRow> & { task_id: string; user_id: string; body: string }
        Update: Partial<CommentRow>
      } & NoRelationships
      activity_log: {
        Row: ActivityLogRow
        Insert: Partial<ActivityLogRow> & { task_id: string; user_id: string; action: ActivityAction }
        Update: Partial<ActivityLogRow>
      } & NoRelationships
    }
    Views: Record<string, never>
    Functions: Record<string, never>
  }
}
