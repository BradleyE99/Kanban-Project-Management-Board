-- PlayBoard schema
-- Every table is owned per-row by user_id and locked down with RLS using
-- the same pattern: auth.uid() = user_id. Join tables carry a redundant
-- user_id column specifically so their RLS policy stays a single equality
-- check instead of a subquery/join, which keeps it both simple and fast.

-- ---------------------------------------------------------------------
-- tasks (core)
-- ---------------------------------------------------------------------
create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  status text not null default 'todo'
    check (status in ('todo','in_progress','in_review','done')),
  priority text default 'normal'
    check (priority in ('low','normal','high')),
  category text default 'personal'
    check (category in ('personal','work')),
  due_date date,
  start_time timestamptz,   -- for time blocks / meetings
  end_time timestamptz,
  position integer not null default 0,  -- ordering within a column
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table tasks enable row level security;

create policy "own tasks" on tasks
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create index if not exists tasks_user_status_idx on tasks (user_id, status, position);

-- ---------------------------------------------------------------------
-- user preferences: widget visibility, grid layout, theme
-- ---------------------------------------------------------------------
create table if not exists user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  theme text not null default 'sports',
  widget_visibility jsonb not null default '{}'::jsonb, -- { "stats": true, ... }
  widget_layout jsonb not null default '[]'::jsonb,     -- react-grid-layout array
  updated_at timestamptz not null default now()
);

alter table user_preferences enable row level security;

create policy "own preferences" on user_preferences
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------
-- team members (user-owned pseudo-users, not real accounts)
-- ---------------------------------------------------------------------
create table if not exists team_members (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  avatar_color text not null default '#4f8ef7',
  created_at timestamptz not null default now()
);

alter table team_members enable row level security;

create policy "own team members" on team_members
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists task_assignees (
  task_id uuid not null references tasks(id) on delete cascade,
  member_id uuid not null references team_members(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  primary key (task_id, member_id)
);

alter table task_assignees enable row level security;

create policy "own task assignees" on task_assignees
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------
-- labels
-- ---------------------------------------------------------------------
create table if not exists labels (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  color text not null default '#8b5cf6'
);

alter table labels enable row level security;

create policy "own labels" on labels
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists task_labels (
  task_id uuid not null references tasks(id) on delete cascade,
  label_id uuid not null references labels(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  primary key (task_id, label_id)
);

alter table task_labels enable row level security;

create policy "own task labels" on task_labels
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------
-- comments
-- ---------------------------------------------------------------------
create table if not exists comments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references tasks(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

alter table comments enable row level security;

create policy "own comments" on comments
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------
-- activity log
-- ---------------------------------------------------------------------
create table if not exists activity_log (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references tasks(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  action text not null,          -- 'created' | 'status_changed' | 'edited' | 'assigned' ...
  detail jsonb,                  -- { from: 'todo', to: 'in_progress' }
  created_at timestamptz not null default now()
);

alter table activity_log enable row level security;

create policy "own activity log" on activity_log
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create index if not exists activity_log_task_idx on activity_log (task_id, created_at);

-- ---------------------------------------------------------------------
-- updated_at maintenance
-- ---------------------------------------------------------------------
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger tasks_set_updated_at
  before update on tasks
  for each row execute function set_updated_at();

create trigger user_preferences_set_updated_at
  before update on user_preferences
  for each row execute function set_updated_at();
