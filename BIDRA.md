# Bidra / Contribute

Bruk Git, Node.js 24 og Python 3.11 eller nyere. Erstatt KILDE med lokal reposti eller GitHub-adressen når grenen er delt. Erstatt GREN med grenens navn. Kjør i Git Bash eller en Unix-terminal.

Use Git, Node.js 24 and Python 3.11 or newer. Replace KILDE with a local repository path or the GitHub URL once the branch is shared. Replace GREN with the branch name. Run in Git Bash or a Unix shell.

```sh
git clone --single-branch --branch GREN KILDE tvfi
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
