# Bidra · Contribute · 参与开发

[Oppsett · Setup · 环境配置](README.md#setup) · [Fork](https://github.com/sendmailtodss-sudo/Thevoicefrominside/fork) · [Oppgaver · Issues · 任务](https://github.com/sendmailtodss-sudo/Thevoicefrominside/issues) · [Personvern · Privacy · 隐私](SIKKERHET.md)

| Prøv uten installasjon | Try in a browser | 在浏览器中试用 |
|---|---|---|
| [Rett et oppdiktet vedtak](https://github.com/sendmailtodss-sudo/Thevoicefrominside/issues/11) | [Correct a fictional decision](https://github.com/sendmailtodss-sudo/Thevoicefrominside/issues/11) | [更正虚构的决定书](https://github.com/sendmailtodss-sudo/Thevoicefrominside/issues/11) |
| [Sjekk seks sidehenvisninger](https://github.com/sendmailtodss-sudo/Thevoicefrominside/issues/12) | [Check six handbook links](https://github.com/sendmailtodss-sudo/Thevoicefrominside/issues/12) | [核对六个手册链接](https://github.com/sendmailtodss-sudo/Thevoicefrominside/issues/12) |
| [Test musikk med tastaturet](https://github.com/sendmailtodss-sudo/Thevoicefrominside/issues/13) | [Test keyboard playback](https://github.com/sendmailtodss-sudo/Thevoicefrominside/issues/13) | [测试键盘播放](https://github.com/sendmailtodss-sudo/Thevoicefrominside/issues/13) |

## Norsk

Kommenter på oppgaven med språk, nettleser og hva du vil prøve. Du kan bidra med en feilbeskrivelse uten å skrive kode. Bruk oppdiktede eksempler. Hold virkelige vedtak, opptak og personopplysninger utenfor GitHub.

Vil du endre kode? Lag en fork, klon din kopi og opprett en gren som vist i [BIDRA.md](BIDRA.md). Kjør kommandoene nedenfor fra roten etter oppsett. Bytt ut eksempelstien med filen du endret. Hopp over den første kommandoen for ren dokumentasjon. Send én avgrenset pull request til `main`.

## English

Comment on the issue with your language, browser and plan. A reproducible report is welcome on its own. Use fictional examples. Never post real decisions, recordings or personal data.

For code changes, fork the repository, clone your fork and create a branch using [BIDRA.md](BIDRA.md). After setup, run the commands below from the root. Replace the example path with the file you changed. Skip the first command for documentation only. Target `main` with one focused pull request.

## 简体中文

请在任务下说明语言、浏览器和测试计划。仅提交可复现的问题报告也很有帮助。请使用虚构示例，切勿上传真实决定书、录音或个人信息。

如需修改代码，请按照 [BIDRA.md](BIDRA.md) 派生仓库、克隆自己的副本并新建分支。完成配置后从根目录运行下列命令。把示例路径换成实际修改的文件。仅修改文档时跳过第一条命令。每个拉取请求只处理一个问题，目标分支为 `main`。

```sh
python3 website-tools/update-public.py assets/front/v4/sprak.mjs
python3 website-tools/check-checkout.py
(cd website && node --test tests/*.test.mjs && node build.mjs)
git diff --check
git status --short
```

[Åpne PR · Open PR · 创建拉取请求](https://github.com/sendmailtodss-sudo/Thevoicefrominside/compare) · [Lisens · Licence · 许可](LISENS.md)

- **Norsk** — Sjekk filisten før du bidrar. Send bare kode du har rett til å dele under MIT når du endrer en av de åtte filene. Spør i en sak hvis vilkårene er uklare.
- **English** — Check the file list before contributing. For the eight listed files, submit only code you can share under MIT. If the terms are unclear, ask in an issue first.
- **简体中文** — 提交前请查看文件清单。修改清单中的八个文件时，请仅提交你有权按 MIT 许可证分享的代码。如有疑问，请先在议题中提问。
