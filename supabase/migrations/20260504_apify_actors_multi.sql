-- Allow multiple apify_actors rows per platform, with exactly one active.
-- Adds the kaitoeasyapi Twitter scraper alongside the current apidojo lite,
-- inactive by default so production keeps using apidojo until is_active is flipped.

-- 1) Drop the unique constraint on platform so we can store multiple actors per platform.
alter table public.apify_actors drop constraint if exists apify_actors_platform_key;

-- 2) Enforce: at most one is_active=true row per platform.
create unique index if not exists apify_actors_one_active_per_platform
  on public.apify_actors (platform) where is_active = true;

-- 3) Backfill the twitter row's slug (was null in the seed) so admins can tell
--    rows apart when there's more than one per platform.
update public.apify_actors
   set actor_slug = 'apidojo/twitter-scraper-lite'
 where platform = 'twitter' and actor_id = 'nfp1fpt5gUlBwPcor' and actor_slug is null;

-- 4) Add the kaitoeasyapi alternative for twitter, inactive by default.
--    Verified 2026-05-04 against this account: returns 50/50 real tweets at
--    ~$0.30/1k effective on FREE plan. Uses different input shape than apidojo:
--    twitterContent (string) instead of searchTerms (array), queryType instead of sort.
insert into public.apify_actors (platform, actor_id, actor_slug, default_input, is_active, notes) values
  (
    'twitter',
    'CJdippxWmn9uRfooo',
    'kaitoeasyapi/twitter-x-data-tweet-scraper-pay-per-result-cheapest',
    jsonb_build_object(
      'queryType', 'Top',
      'lang',      'en'
    ),
    false,
    'Per-call: twitterContent (string), maxItems. Flat $0.25/1k stated. Works on Apify FREE plan.'
  )
on conflict do nothing;
