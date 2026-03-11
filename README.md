# RepoScout

RepoScout is a dark-mode-first GitHub discovery dashboard built with React, TypeScript, and Vite. It helps you search public repositories, compare a shortlist, and inspect recent repository activity from a single responsive interface.

## Capabilities

- Search public GitHub repositories with query, topic, language, minimum-star, sort, order, and pagination controls.
- Compare up to three repositories side by side across stars, forks, watchers, open issues, size, language, and updated date with visual metric bars.
- Inspect a selected repository with top contributors, latest commits, and open issues.
- Handle loading, empty, and error states with debounced search behavior to be friendlier to GitHub's unauthenticated API rate limits.

## Stack

- React 18
- TypeScript 5
- Vite 6
- GitHub REST API (unauthenticated)

## Local Run

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
```

Type check:

```bash
npm run lint
```

## GitHub Pages

The Vite config sets the production base path to `/nightshift-026-reposcout/`, and the workflow at `.github/workflows/deploy.yml` builds and deploys the `dist/` output to GitHub Pages.

## Challenge Reference

- Project: RepoScout
- Delivery date: March 11, 2026
- Challenge: build a complete Vite + React TypeScript app for GitHub repository discovery, comparison, and deep inspection

## Agent Info

- Built in this repository with Codex
- Build metadata is recorded in `BUILDLOG.md`
- Model reference: `openai-codex/gpt-5.3-codex`

## Future Improvements

- Optional personal access token support for higher GitHub API limits
- Saved comparison sessions in local storage
- Repository trend charts across stars, issues, and release cadence
- Additional filters for license, archived state, and issue activity
