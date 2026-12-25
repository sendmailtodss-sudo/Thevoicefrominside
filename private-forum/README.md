# Isolert forumprøve · Isolated forum trial · 独立论坛测试

[Norsk](#norsk) · [English](#english) · [简体中文](#简体中文)

## Norsk

Bruk oppdiktede kontoer og meldinger. Dette er et eget testmiljø utenfor nettstedets byggemappe. Serveren avviser produksjon, krever `FORUM_PRIVATE_MODE=synthetic` og godtar bare e-postadresser som slutter på `.invalid`. Testene bruker simulerte API-svar uten nettverk.

Kjør fra `private-forum/` med Node 24. For å se innloggingen på PC-en kan du starte den lokale filserveren og åpne [norsk](http://127.0.0.1:8080/for-oss-alle-preview/), [engelsk](http://127.0.0.1:8080/en/for-oss-alle-preview/) eller [kinesisk](http://127.0.0.1:8080/for-oss-alle-preview/?lang=zh-Hans). Filserveren viser skjemaet uten en aktiv innloggingstjeneste.

```sh
node --test tests/forum-api.test.mjs
python -m http.server 8080 --bind 127.0.0.1 --directory public
```

Kjør SQL-testen i en **ny, tom lokal PostgreSQL 17-instans** med rettighet til å opprette roller. Testen oppretter egne roller og et skjema i testdatabasen. Bruk aldri en eksisterende database. Den kontrollerer romtilgang, ulike alias, eierskap, moderering og direkte kall til de skjermede funksjonene.

```sh
psql -X -v ON_ERROR_STOP=1 -f tests/fixture.sql -f migrations/001_room_aliases.sql -f tests/room-policy.sql
```

Den offentlige RPC-en eies av en egen rolle uten innlogging eller unntak fra radnivåsikkerhet. Den bruker innringerens `auth.uid()` og testdatabasens medlemskontroll. Bare denne rollen får kalle de interne funksjonene. En reell tjeneste krever egen gjennomgang av database, roller og medlemskontroll.

## English

Use fictional accounts and messages. The trial sits outside the website build. The server denies production requests, requires `FORUM_PRIVATE_MODE=synthetic` and accepts only `.invalid` email addresses. The tests mock all API responses offline.

Run the commands above in `private-forum/` with Node 24. The Python server displays the sign-in form without an active login service. Open [Norwegian](http://127.0.0.1:8080/for-oss-alle-preview/), [English](http://127.0.0.1:8080/en/for-oss-alle-preview/) or [Chinese](http://127.0.0.1:8080/for-oss-alle-preview/?lang=zh-Hans).

Run the SQL command only in a **new, empty local PostgreSQL 17 instance** with permission to create roles. It creates roles and a test schema. The checks cover room access, distinct aliases, ownership, moderation and direct calls to internal functions. A dedicated role owns the public RPC. It has no login or RLS bypass and uses the caller’s `auth.uid()` for membership checks. Review the database, roles and membership rules separately before any live use.

## 简体中文

请使用虚构账号和消息。论坛测试独立于网站构建。服务器拒绝生产环境请求，要求设置 `FORUM_PRIVATE_MODE=synthetic`，并且只接受以 `.invalid` 结尾的邮箱地址。测试在本地模拟所有接口响应。

在 `private-forum/` 目录中使用 Node 24 运行上面的命令。Python 静态服务器只显示登录界面，无法登录。可查看[挪威语](http://127.0.0.1:8080/for-oss-alle-preview/)、[英语](http://127.0.0.1:8080/en/for-oss-alle-preview/)或[简体中文](http://127.0.0.1:8080/for-oss-alle-preview/?lang=zh-Hans)版本。

只在**全新、空白的本地 PostgreSQL 17 实例**中运行上方的 SQL 命令，并确保有创建角色的权限。测试会创建角色和测试模式，并检查房间访问权限、独立别名、消息归属、审核权限和对内部函数的直接调用。公开的 RPC 由专用角色拥有，该角色无法登录或绕过行级安全策略。成员资格由调用者的 `auth.uid()` 验证。正式启用前应单独审查数据库、角色和成员权限。
