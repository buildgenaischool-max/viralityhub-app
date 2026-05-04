-- Add 'twitter' to the signal_platform enum used by competitor_signals.platform.
-- Without this, the research workflow's twitter rows fail with:
--   invalid input value for enum signal_platform: "twitter"  (SQLSTATE 22P02)

alter type public.signal_platform add value if not exists 'twitter';
