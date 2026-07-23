-- Persist the board's active category filter (All/Personal/Work) per user,
-- so switching categories is remembered across visits like theme and
-- widget layout already are.
alter table user_preferences
  add column if not exists category_filter text not null default 'all'
    check (category_filter in ('all', 'personal', 'work'));
