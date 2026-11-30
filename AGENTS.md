# GuitarGuider Workspace Rules

## Auto Build, Verify, Commit & Push Workflow
1. After making any code or data changes in this repository, always run `npm.cmd run build` (using `npm.cmd` / `npx.cmd` in Windows PowerShell) and verify UI/audio behavior in `/browser` first.
2. Once build and verification pass without errors, **automatically stage, commit, and push changes to `origin main`** (`git push origin main`) without waiting for an extra prompt.
3. **NEVER** stage, commit, or push `.music source/` or `.chords source/`. Always stage changed source/config files explicitly and inspect `git status -s` / `git diff --cached --name-only` before committing.
