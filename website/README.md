# thevoicefrominside.dev

[Oppsett · Setup · 开发环境](../BIDRA.md) · [Tester · Tests · 测试](../website-tools/qa/README.md) · [Personvern · Security · 安全](../SIKKERHET.md)

| Bokmål | English | 简体中文 | Kilde / Source / 源码 |
|---|---|---|---|
| Forsiden | Home | 首页 | [HTML](public/index.html) · [JS](public/assets/front/v4/) |
| Dagboken | Diary | 日记 | [Dagbok](public/dagbok/) |
| Galleri og fellesskap | Gallery and community | 艺术与社区 | [Galleri](public/kunstfellesskap/) |
| Musikk | Music | 音乐 | [Musikk](public/musikk/) |
| Soningshjelpen | Custody support | 服刑帮助 | [45 temaer](public/soningshjelp-handbook.mjs) |
| Klagehjelpen | Appeals | 申诉帮助 | [InmAIte](public/assets/inmaite/) |
| Avstemning | Vote | 投票 | [UI](public/stem/) · [API](api/ballot.js) · [SQL](../website-tools/sfi-ballot-v1.sql) |
| Boken | Book | 书籍 | [99 problemer](public/rom/99-problemer/) |

Vercel bygger fra `website/`. Den lokale statiske visningen kan brukes uten nøkler. Avstemningen trenger en separat database og serveroppsett. Forumforsøket ligger utenfor nettstedet. Bruk oppdiktede data ved testing.

Vercel builds from `website/`. Static previews need no credentials. Voting requires a dedicated database configuration and server secrets. The forum experiment stays outside the deployment. Use fictional data in tests.

Vercel 的构建目录为 `website/`。本地静态预览无需密钥。投票功能需要单独配置数据库和服务器密钥。论坛实验代码不参与部署。测试请使用虚构数据。
