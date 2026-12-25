-- Synthetic PostgreSQL contract fixture. Does not represent production membership.
CREATE ROLE authenticated; CREATE ROLE anon;
CREATE SCHEMA auth;
CREATE TABLE auth.users(id uuid PRIMARY KEY);
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$
 SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
GRANT USAGE ON SCHEMA auth TO authenticated;
CREATE TABLE public.room_grants(user_id uuid, room text);
ALTER TABLE public.room_grants ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_membership ON public.room_grants FOR SELECT TO authenticated USING(user_id=auth.uid());
GRANT SELECT ON public.room_grants TO authenticated;
INSERT INTO auth.users VALUES ('00000000-0000-4000-8000-000000000001'),('00000000-0000-4000-8000-000000000002');
INSERT INTO public.room_grants VALUES
 ('00000000-0000-4000-8000-000000000001','inside'),('00000000-0000-4000-8000-000000000001','relatives'),
 ('00000000-0000-4000-8000-000000000002','inside');
CREATE FUNCTION public.sfi_forum_rpc(p_action text,p_payload jsonb DEFAULT '{}') RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER AS $$
DECLARE selected_room text:=p_payload->>'room'; t jsonb; m jsonb;
BEGIN
 IF p_action='me' THEN RETURN jsonb_build_object('grants',(SELECT jsonb_agg(jsonb_build_object('room_id',g.room,'state','active')) FROM public.room_grants g)); END IF;
 IF p_action IN ('messages','create_message') THEN selected_room:=CASE WHEN p_payload->>'thread_id'='t-in' THEN 'inside' ELSE 'relatives' END; END IF;
 IF NOT EXISTS (SELECT 1 FROM public.room_grants g WHERE g.user_id=auth.uid() AND g.room=selected_room) THEN RAISE insufficient_privilege; END IF;
 t:=jsonb_build_object('id',CASE selected_room WHEN 'inside' THEN 't-in' ELSE 't-ref' END,'room_id',selected_room,'title','Test','author_id','private','state','active');
 m:=jsonb_build_object('id','m-test','thread_id',t->'id','author_id','00000000-0000-4000-8000-000000000001','author_alias','private-profile',
    'body','synthetic body','state','active','version',1);
 IF p_action='threads' THEN RETURN jsonb_build_object('threads',jsonb_build_array(t)); END IF;
 IF p_action='messages' THEN RETURN jsonb_build_object('thread',t,'messages',jsonb_build_array(m)); END IF;
 IF p_action='create_message' THEN RETURN jsonb_build_object('message',m); END IF;
 IF p_action='moderate_message' THEN RAISE insufficient_privilege; END IF;
 RETURN '{}';
END $$;
