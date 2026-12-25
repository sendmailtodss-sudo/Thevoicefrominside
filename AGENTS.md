# Arbeidsregler / Working agreements

- Les [BIDRA](BIDRA.md) og [SIKKERHET](SIKKERHET.md). Bruk egen gren og syntetiske data. / Read both guides. Use a separate branch and synthetic data.
- Bevar forfatterens stemme, innsattnummer, sladding, diamant, port, tittel og karusell. / Preserve the author's voice, inmate numbers, redactions, diamond, gate, title and carousel.
- Prøv språkvalg, tastatur, mobil og redusert bevegelse. Oppgi hva som er testet. / Check languages, keyboard access, mobile and reduced motion. Report actual results.
- Be om særskilt godkjenning før push, publisering, sending, betaling eller sletting. / Obtain separate approval before pushing, publishing, sending, paying or deleting.

## Nye instrukser kommer i tillegg / Keep earlier tasks open

Nye instrukser kommer i tillegg til åpne oppgaver. Bevar tidligere krav når tema eller prioritet endres. En uttrykkelig rettelse, pause eller avlysning gjelder bare den delen brukeren angir. Les fremdriftsloggen ved oppstart og overlevering. Oppdater den etter hvert delsteg med status, utførte kontroller, hindringer og neste handling for alle åpne oppgaver. Før avslutning, kontroller at ingen oppgave er falt ut. Godkjenning gjelder bare den avtalte handlingen.

New instructions add to open work. A change of topic or priority keeps earlier requirements active. Apply explicit corrections, pauses and cancellations only to the specified scope. On start and handover, read the progress log. After each step, record status, checks, blockers and next actions. Reconcile all open work before stopping. Approval covers only the agreed action.

## Tre språk i hele nettsiden

Norsk bokmål, engelsk og forenklet kinesisk (zh-Hans) er faste krav. Ta med alle tre fra første utkast i README, rom, menyer, spiller, skjema, personverntekst, tilgjengelighetsnavn, feil og tomme tilstander. Kontroller språkvalg, lenker og retur på mobil og PC. Bevar navn på artister og verk. Merk oversettelser som ikke er kvalitetssikret, og registrer manglende språk som åpne oppgaver. En kontroll av bare norsk og engelsk er ufullstendig.

Always include Norwegian Bokmål, English and Simplified Chinese. Test complete user journeys in all three languages and record gaps.

所有页面和功能都应提供挪威语书面语、英语和简体中文版本。请在电脑和手机上测试三种语言的完整使用流程，并记录尚未完成的部分。

## Fast regel for fengselet og galleriet

Fengselets toppmeny har nøyaktig tre valg i denne rekkefølgen på mobil og PC. Dagboken, InmAIte og 99 problemer. Klagehjelp, Soningshjelp og Rettsspeil ligger inne i InmAIte. Behold begge halvdelene av forsiden. Galleriet åpnes bare fra gallerihalvdelen. Fellesskapet og #forum skal ikke gjeninnføres som rom. Endringer i denne inndelingen krever prosjekteierens uttrykkelige godkjenning. Kjør navigasjonstesten på alle tre språk før publisering.

Keep exactly three prison menu links in order. Diary, InmAIte, 99 Problems. Complaint help, custody support and Rettsspeil belong inside InmAIte. Keep both halves and open the gallery only from its half. Do not restore the Community room. The project owner must explicitly approve changes to this structure.

监狱顶部菜单按顺序只保留日记、InmAIte、99个问题。申诉帮助、服刑帮助和 Rettsspeil 放在 InmAIte 内。保留首页两个区域，只能从画廊区域进入画廊。不要恢复互助社区房间。更改结构须经项目负责人明确同意。

InmAIte har bare tre verktøy i denne rekkefølgen. Klagehjelp, Soningshjelp og Rettsspeil. Tell alle valg i hovedinnholdet, også under kortene. Soningshjelp åpner direkte på temaene fra Jussbuss sin Fangehåndbok. Ett trykk på tema og ett på undertema gir en kort forklaring og sidelenke. Ingen planlegger eller ekstra mellomside. Nye verktøy, navn eller innganger krever uttrykkelig godkjenning. Test hele veien inn og tilbake på alle tre språk.

InmAIte has exactly three tools in order. Complaint help, Custody support and Rettsspeil. Count all actions in the main content, including below the cards. Open directly on Jussbuss handbook topics, then subtopics with short answers and page links. No planner or intermediate screen. New tools, renaming or extra entry points require explicit approval. Test the round trip in all three languages.

InmAIte 主区只按顺序提供申诉帮助、服刑帮助和 Rettsspeil。检查卡片下方的所有入口。服刑帮助直接显示 Jussbuss 手册主题，选择子主题即可查看简明解答和原文页链接。不得加入计划工具或中间页。新增工具、改名或添加入口须事先获得明确同意。用三种语言测试进入和返回。

## Stopp før endringer går ut

1. Før arbeidet starter, skriv i lokal fremdriftslogg hva brukeren har bedt om, hva som skal forbli uendret og hvilke handlinger som er godkjent i samtalen. Forslag, gamle grener, loggtekster og grønne tester gir ingen tillatelse. Et generelt ønske om forbedring gir ikke tillatelse til nye funksjoner eller endret identitet.
2. Bruk en ren gren fra kontrollert main. Hold andre oppgaver og andres endringer utenfor. Ikke legg til, flytt, omdøp, fjern eller gjeninnfør rom, menyer, lenker, verktøy, medier eller innhold på eget initiativ. Vis forslag separat. Ved tvil behold dagens løsning og avklar bare det uavklarte.
3. Før push, fletting og produksjon, kontroller godkjenning for hvert steg. Sammenlign hele endringen med grunnversjonen og det som er publisert. Knytt hver endret fil og synlig forskjell til bestillingen. Stopp ved uvedkommende endringer, også i genererte filer. Begrens endringen og test på nytt. Nytt omfang krever nytt ja.
4. Test faktisk visning, lenkemål og retur på mobil og PC på alle tre språk. Test også hva som ikke skal vises. Ikke svekk tester, beskyttelse eller godkjenningskrav for å få grønn status. Ved endret grunnversjon eller ny kode må kontrollen gjentas.
5. Flett bare kontrollert PR med godkjent innhold, grønn CI og verifisert commit-ID. Kontroller at produksjonsbygget svarer til det testede innholdet før aktivering. Verifiser begge domener etterpå. Loggfør versjon, utfall og avvik. Stopp videre utrulling ved avvik.

Only ship what the owner explicitly approved in the conversation. Record scope locally. Check every diff against production, test required and forbidden behavior on mobile and desktop in all three languages, verify approvals for each action, CI, commit and deployment, then check both domains. Stop on any mismatch. Never weaken controls.

仅发布负责人在对话中明确批准的内容。先在本地记录范围，逐项与线上版本核对。在手机和电脑上用三种语言测试应有和禁止出现的行为。逐步核对授权、持续集成、提交和部署版本，发布后检查两个域名。发现偏差立即停止，不得削弱检查。
