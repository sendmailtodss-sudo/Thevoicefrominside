-- Private pilot migration, after restoring the existing forum and testing its RPC.
-- Keep its native auth.uid(), approved-room grants and moderation checks intact.
BEGIN;
-- Dedicated, non-login owner of the public RPC. It inherits authenticated
-- policies but cannot bypass RLS or log in. The test database must be fresh.
CREATE ROLE sfi_forum_projection NOLOGIN NOSUPERUSER NOBYPASSRLS;
GRANT authenticated TO sfi_forum_projection;
CREATE SCHEMA sfi_room_private;
REVOKE ALL ON SCHEMA sfi_room_private FROM PUBLIC, anon;
REVOKE ALL ON SCHEMA sfi_room_private FROM authenticated;
GRANT USAGE ON SCHEMA sfi_room_private TO sfi_forum_projection;
CREATE TABLE sfi_room_private.aliases (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  room text NOT NULL CHECK (room IN ('inside','relatives')),
  room_alias text NOT NULL UNIQUE DEFAULT
    ('Deltaker ' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,14))),
  PRIMARY KEY (user_id,room)
);
ALTER TABLE sfi_room_private.aliases ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON sfi_room_private.aliases FROM PUBLIC, anon, authenticated;

-- The existing RPC keeps its privileges and execution mode, but leaves the
-- public PostgREST schema. An authenticated web client sees only the projection.
ALTER FUNCTION public.sfi_forum_rpc(text,jsonb) SET SCHEMA sfi_room_private;
REVOKE EXECUTE ON FUNCTION sfi_room_private.sfi_forum_rpc(text,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION sfi_room_private.sfi_forum_rpc(text,jsonb) TO sfi_forum_projection;

CREATE FUNCTION sfi_room_private.project_message(entry jsonb, room_id text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE actor uuid; current_alias text;
BEGIN
  IF room_id IS NULL OR room_id NOT IN ('inside','relatives') OR auth.uid() IS NULL
    THEN RAISE EXCEPTION 'Room unavailable' USING ERRCODE='42501'; END IF;
  actor := (entry->>'author_id')::uuid;
  IF actor IS NOT NULL THEN
    SELECT a.room_alias INTO current_alias FROM sfi_room_private.aliases a
      WHERE a.user_id=actor AND a.room=room_id;
    IF current_alias IS NULL THEN
      INSERT INTO sfi_room_private.aliases(user_id,room) VALUES(actor,room_id)
        ON CONFLICT(user_id,room) DO UPDATE SET room=excluded.room
        RETURNING room_alias INTO current_alias;
    END IF;
  END IF;
  RETURN jsonb_build_object('id',entry->'id','thread_id',entry->'thread_id',
    'state',entry->'state','version',entry->'version','created_at',entry->'created_at',
    'body',CASE WHEN entry->>'state'='active' THEN entry->'body' ELSE 'null'::jsonb END,
    'mine',COALESCE(actor=auth.uid(),false),'author_alias',current_alias);
END $$;
REVOKE ALL ON FUNCTION sfi_room_private.project_message(jsonb,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION sfi_room_private.project_message(jsonb,text) TO sfi_forum_projection;

CREATE FUNCTION sfi_room_private.project_thread(entry jsonb) RETURNS jsonb
LANGUAGE sql IMMUTABLE STRICT SET search_path='' AS $$
  SELECT jsonb_build_object('id',entry->'id','room_id',entry->'room_id',
    'title',entry->'title','created_at',entry->'created_at','state',entry->'state');
$$;
REVOKE ALL ON FUNCTION sfi_room_private.project_thread(jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION sfi_room_private.project_thread(jsonb) TO sfi_forum_projection;

CREATE FUNCTION public.sfi_forum_rpc(p_action text,p_payload jsonb DEFAULT '{}')
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE result jsonb; room_id text; normalized jsonb:='{}'; thread_id text; grant_row jsonb;
BEGIN
  -- The original RPC verifies membership using the caller's auth.uid().
  IF auth.uid() IS NULL THEN RAISE insufficient_privilege; END IF;
  result:=sfi_room_private.sfi_forum_rpc(p_action,p_payload);
  IF p_action NOT IN ('threads','messages','create_thread','create_message','edit_message',
      'delete_message','report_message','moderate_message')
    THEN RETURN result; END IF;
  IF p_action='report_message' THEN RETURN jsonb_build_object('reported',true); END IF;
  room_id:=coalesce(result#>>'{thread,room_id}',result#>>'{message,room_id}',CASE WHEN p_action IN ('threads','create_thread') THEN p_payload->>'room' END);
  IF result ? 'threads' THEN
    SELECT jsonb_build_object('threads',coalesce(jsonb_agg(sfi_room_private.project_thread(t) ORDER BY sequence),'[]'))
      INTO normalized FROM jsonb_array_elements(result->'threads') WITH ORDINALITY AS entries(t,sequence);
  END IF;
  IF result ? 'thread' THEN normalized:=normalized || jsonb_build_object('thread',sfi_room_private.project_thread(result->'thread')); END IF;
  IF result ? 'messages' OR result ? 'message' THEN
    -- Older RPC revisions omit the room from a single-message receipt. Resolve
    -- the durable thread through the viewer's own active room grants.
    IF room_id IS NULL THEN
      thread_id:=coalesce(result#>>'{thread,id}',result#>>'{message,thread_id}',p_payload->>'thread_id');
      FOR grant_row IN SELECT value FROM jsonb_array_elements(sfi_room_private.sfi_forum_rpc('me','{}')->'grants') LOOP
        IF grant_row->>'state'='active' AND grant_row->>'room_id' IN ('inside','relatives') AND EXISTS(
          SELECT 1 FROM jsonb_array_elements(sfi_room_private.sfi_forum_rpc('threads',jsonb_build_object('room',grant_row->>'room_id'))->'threads') row_data
          WHERE row_data->>'id'=thread_id) THEN room_id:=grant_row->>'room_id'; EXIT; END IF;
      END LOOP;
    END IF;
    IF result ? 'messages' THEN
      SELECT normalized || jsonb_build_object('messages',coalesce(jsonb_agg(
        sfi_room_private.project_message(m,room_id) ORDER BY sequence),'[]'))
        INTO normalized FROM jsonb_array_elements(result->'messages') WITH ORDINALITY AS entries(m,sequence);
    END IF;
    IF result ? 'message' THEN normalized:=normalized ||
      jsonb_build_object('message',sfi_room_private.project_message(result->'message',room_id)); END IF;
  END IF;
  RETURN normalized;
END $$;
REVOKE ALL ON FUNCTION public.sfi_forum_rpc(text,jsonb) FROM PUBLIC,anon;
GRANT CREATE ON SCHEMA public TO sfi_forum_projection;
ALTER FUNCTION public.sfi_forum_rpc(text,jsonb) OWNER TO sfi_forum_projection;
REVOKE CREATE ON SCHEMA public FROM sfi_forum_projection;
GRANT EXECUTE ON FUNCTION public.sfi_forum_rpc(text,jsonb) TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
