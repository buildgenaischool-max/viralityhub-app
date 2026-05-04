-- public.apify_actors — admin-editable Apify actor config
-- One row per platform. Pipeline tools read actor_id + default_input at run start
-- and merge per-call args (URLs, limits, search terms) on top of default_input.

create table if not exists public.apify_actors (
  id            uuid primary key default gen_random_uuid(),
  platform      text not null unique
                  check (platform in ('instagram', 'reddit', 'twitter')),
  actor_id      text not null,
  actor_slug    text,
  default_input jsonb not null default '{}'::jsonb,
  is_active     boolean not null default true,
  notes         text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

alter table public.apify_actors enable row level security;
-- No public policies. Service role bypasses RLS for the Python pipeline tools.
-- Add an admin-only policy here when the admin UI lands.

create or replace function public.tg_apify_actors_set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_apify_actors_updated_at on public.apify_actors;
create trigger trg_apify_actors_updated_at
  before update on public.apify_actors
  for each row execute function public.tg_apify_actors_set_updated_at();

-- Seed with the actors and static defaults currently hardcoded in
-- .claude/skills/research/tools/apify_*.py. Per-call keys (directUrls,
-- startUrls, resultsLimit, maxItems, maxPostCount, maxComments, searchTerms,
-- sort) are NOT seeded here — they're computed per run.
insert into public.apify_actors (platform, actor_id, actor_slug, default_input, notes) values
  (
    'instagram',
    'shu8hvrXbJbY3Eb9W',
    'apify/instagram-reel-scraper',
    jsonb_build_object(
      'resultsType',   'posts',
      'mediaType',     'VIDEO',
      'addParentData', false
    ),
    'Per-call: directUrls (list), resultsLimit (int)'
  ),
  (
    'reddit',
    'oAuCIx3ItNrs2okjQ',
    'trudax/reddit-scraper-lite',
    jsonb_build_object(
      'debugMode',           false,
      'ignoreStartUrls',     false,
      'includeNSFW',         false,
      'maxCommunitiesCount', 2,
      'maxUserCount',        2,
      'proxy',               jsonb_build_object(
                               'useApifyProxy',     true,
                               'apifyProxyGroups',  jsonb_build_array('RESIDENTIAL')
                             ),
      'scrollTimeout',       40,
      'searchComments',      true,
      'searchCommunities',   false,
      'searchPosts',         true,
      'searchUsers',         false,
      'searches',            jsonb_build_array(),
      'skipComments',        false,
      'skipCommunity',       false,
      'skipUserPosts',       false,
      'sort',                'top',
      'time',                'month'
    ),
    'Per-call: startUrls, maxItems, maxPostCount, maxComments'
  ),
  (
    'twitter',
    'nfp1fpt5gUlBwPcor',
    'apidojo/twitter-scraper-lite',
    jsonb_build_object(
      'includeSearchTerms', false
    ),
    'Per-call: searchTerms, maxItems, sort'
  )
on conflict (platform) do nothing;
