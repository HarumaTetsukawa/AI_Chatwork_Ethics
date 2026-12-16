create table if not exists public.exhibit_answers (
    id bigint generated always as identity primary key,
    submission_id uuid unique not null,
    text text not null check (char_length(text) <= 30),
    choice integer not null check (choice between 0 and 2),
    created_at timestamptz not null default now()
);

alter table public.exhibit_answers enable row level security;
revoke all on public.exhibit_answers from public, anon, authenticated;
grant select, insert on public.exhibit_answers to service_role;

-- Return a single JSON value so the Data API row cap does not drop opinions.
create or replace function public.exhibit_wall_answers()
returns jsonb
language sql stable security invoker
set search_path = ''
as $$
    select coalesce(
        jsonb_agg(
            jsonb_build_object('id', id::text, 'text', text, 'choice', choice)
            order by created_at, id
        ),
        '[]'::jsonb
    )
    from public.exhibit_answers;
$$;

revoke execute on function public.exhibit_wall_answers() from public, anon, authenticated;
grant execute on function public.exhibit_wall_answers() to service_role;
