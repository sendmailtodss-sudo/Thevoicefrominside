SET ROLE authenticated;
SET request.jwt.claim.sub='00000000-0000-4000-8000-000000000001';
DO $$
DECLARE a jsonb; b jsonb; c jsonb; item jsonb;
BEGIN
 a:=public.sfi_forum_rpc('messages','{"thread_id":"t-in"}');
 b:=public.sfi_forum_rpc('messages','{"thread_id":"t-ref"}');
 c:=public.sfi_forum_rpc('create_message','{"thread_id":"t-in","room":"relatives"}');
 item:=a#>'{messages,0}';
 IF item->>'author_alias'=b#>>'{messages,0,author_alias}' OR
    item->>'author_alias' IS NULL OR item->>'author_alias' LIKE '%private%' OR
    item ? 'author_id' OR a#>'{thread,author_id}' IS NOT NULL OR
    item->>'author_alias' IS DISTINCT FROM c#>>'{message,author_alias}' OR
    (item->>'mine')::boolean IS DISTINCT FROM true THEN RAISE EXCEPTION 'alias projection failure'; END IF;
 BEGIN PERFORM * FROM sfi_room_private.aliases; RAISE EXCEPTION 'alias map visible';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
SET request.jwt.claim.sub='00000000-0000-4000-8000-000000000002';
DO $$
BEGIN
 IF public.sfi_forum_rpc('messages','{"thread_id":"t-in"}')#>>'{messages,0,mine}' <> 'false'
   THEN RAISE EXCEPTION 'ownership failure'; END IF;
 BEGIN PERFORM public.sfi_forum_rpc('messages','{"thread_id":"t-ref"}'); RAISE EXCEPTION 'room leak';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 -- A user cannot invoke projection on an invented entry in another room
 -- or call the original RPC directly to bypass the public projection.
 BEGIN
   PERFORM sfi_room_private.project_message(
     '{"author_id":"00000000-0000-4000-8000-000000000001"}'::jsonb,'relatives');
   RAISE EXCEPTION 'alias exposed through direct projection';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN
   PERFORM sfi_room_private.sfi_forum_rpc('messages','{"thread_id":"t-in"}');
   RAISE EXCEPTION 'unprojected data visible';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.sfi_forum_rpc('moderate_message','{"room":"inside"}'); RAISE EXCEPTION 'moderation bypass';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SET ROLE anon;
DO $$ BEGIN
  PERFORM public.sfi_forum_rpc('threads','{"room":"inside"}');
  RAISE EXCEPTION 'anonymous access';
EXCEPTION WHEN insufficient_privilege THEN NULL; END $$;
RESET ROLE;
