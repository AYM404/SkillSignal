# Git and GitHub Pages in PowerShell

The repository is [AYM404/SkillSignal](https://github.com/AYM404/SkillSignal). Use the existing checkout for updates. Clone only once on a new machine.

## Before editing

Open PowerShell in the SkillSignal folder. Check the current branch and author identity.

```powershell
git status -sb
git remote -v
git config user.name
git config user.email
```

Git records your configured name and email in public commits. To change them for this repository only, replace the examples below. GitHub provides a private commit address in [Email settings](https://github.com/settings/emails).

```powershell
git config --local user.name "Your preferred name"
git config --local user.email "Your GitHub no-reply email"
```

With a clean working tree, update your local main branch.

```powershell
git switch main
git pull --ff-only origin main
```

## Publish a small change

Edit and save the files first. For a README update run

```powershell
git status --short
git add -- README.md
git diff --cached
git commit -m "docs: clarify the offline setup"
git push origin main
```

Use the actual paths and a message that describes your work. If Git says the working tree is clean, there is nothing to commit. To unstage a file without deleting your edits, run `git restore --staged -- path/to/file`.

For code changes run `npm.cmd test`, `npm.cmd run build` and `npm.cmd run test:browser` before pushing. Install dependencies with `npm.cmd ci` on a fresh clone or after the lockfile changes.

## Work through a pull request

Start from updated main. Create a branch before making your edits.

```powershell
git switch -c docs/improve-guide
# Edit docs/guide.md and save it.
git add -- docs/guide.md
git diff --cached
git commit -m "docs: improve the import guide"
git push -u origin docs/improve-guide
```

Open [Pull requests](https://github.com/AYM404/SkillSignal/pulls), choose **New pull request**, compare your branch against main and review the checks. After merging, switch back to main and pull again.

## Check the deployment

Open [Publish SkillSignal](https://github.com/AYM404/SkillSignal/actions/workflows/pages.yml). Once it succeeds, open the [live site](https://aym404.github.io/SkillSignal/) in a fresh browser window.

If the push is rejected because main advanced, run `git fetch origin` and inspect `git log --oneline --left-right HEAD...origin/main`. If you have local commits on main and a clean working tree, use `git pull --rebase origin main`. Resolve conflicts before continuing or run `git rebase --abort` to return to the previous state. Avoid force-pushing shared history.

Keep résumés, real uploads, keys, local settings and generated builds out of commits. Git tracks files, so a folder appears on GitHub once it contains a tracked file.
