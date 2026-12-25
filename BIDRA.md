# Bidra · Contribute · 参与开发

Lag en fork av [thevoicefrominside](https://github.com/sendmailtodss-sudo/Thevoicefrominside/fork). Klon din fork og opprett en gren. Eksemplet nedenfor kloner hovedrepoet for lokal lesing. Bytt ut `sendmailtodss-sudo` med GitHub-navnet ditt hvis du vil sende endringer.

Fork the repository, replace `sendmailtodss-sudo` with your GitHub username, then run the commands below. Keep the original URL for a read-only local copy.

请先创建分支仓库（Fork），将下方的 `sendmailtodss-sudo` 改成你的 GitHub 用户名。若只想在本地浏览，可直接使用原地址。

**Git · Node.js 24 · Python 3.11+ · Git Bash / Unix**

```sh
git clone --depth 1 https://github.com/sendmailtodss-sudo/Thevoicefrominside.git tvfi
cd tvfi
git switch -c bidrag/tastatur
export PYTHONUTF8=1
python3 website-tools/check-checkout.py
python3 website-tools/restore-inputs.py
cd website
node restore-media.mjs
node --test tests/*.test.mjs
node build.mjs
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist/public
```

På Windows kan `python` erstatte `python3`. Åpne [lokal visning](http://127.0.0.1:8080/). Stopp med Ctrl+C. Filene hentes fra nettsiden uten nøkler. Ved feil på størrelse eller SHA-256, stopp og meld filstien og versjonen. Behold kontrollsummen. Nettstedet kan ha endret seg.

On Windows, use `python` if needed. Open the [local preview](http://127.0.0.1:8080/). Stop with Ctrl+C. The public website supplies missing files without credentials. If a size or SHA-256 check fails, report the path and revision. Keep the expected hash. The live file may have changed.

## Første endring / First change

1. Rediger kilden i `website/public/`. Kjør `python3 website-tools/update-public.py STI` fra roten med stien relativt til den mappen. / Edit a source file there. Run the command from the root with STI set to its path relative to the public directory.
2. Se gjennom `git diff` og `git status`. Kjør tester og bygg på nytt. Prøv tastatur, mobil og redusert bevegelse. / Review the diff, repeat tests and build, then check keyboard use, mobile and reduced motion.
3. Hold én endring per gren. Forklar i endringsforslaget hvem som får hjelp, hvordan feilen vises, hva du prøvde og hva som gjenstår. / Keep each branch focused. Explain who benefits, how to reproduce the problem, what you tested and what remains.

[Nettleserprøver / Browser checks](website-tools/qa/README.md) · [Sikkerhet / Security](SIKKERHET.md)


## Pull request · Endringsforslag · 提交更改

Send én avgrenset endring til `main`. Beskriv hva du testet og legg ved skjermbilder uten personopplysninger. Oppgi eventuelle mangler for bokmål, engelsk og forenklet kinesisk.

Open a focused pull request against `main`. Include test results and any remaining language or accessibility issues. Use synthetic examples.

在 Windows 中可使用 `python` 替代 `python3`。打开 [本地预览](http://127.0.0.1:8080/)。大型文件从公开网站下载，校验失败时请报告文件路径和版本。修改 `website/public/` 中的文件后，在仓库根目录运行 `python3 website-tools/update-public.py 路径`，路径从 public 目录起算。测试挪威语、英语和简体中文的手机及键盘操作。向主仓库的 `main` 提交拉取请求，附上测试结果。仅使用虚构数据。

[Åpne en pull request · Open a pull request · 创建拉取请求](https://github.com/sendmailtodss-sudo/Thevoicefrominside/compare)
