BEGIN;

REVOKE TRUNCATE, REFERENCES, TRIGGER
ON TABLE
    public.connections,
    public.folders,
    public.meetings,
    public.profiles,
    public.social_posts,
    public.social_post_participants
FROM anon, authenticated;

COMMIT;
