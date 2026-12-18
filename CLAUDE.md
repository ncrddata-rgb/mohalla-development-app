# CLAUDE.md: Mohalla Development App

Context and rules for Claude Code in this repository. **Read `HANDOVER.md` first.** `docs/PROJECT_HISTORY.md` is the dated log of what was built and why.

## What this is

A tracker for mohalla development works and welfare in Telangana, built the same way as the owner's House Renovation App (`ncrddata-rgb/renovation-tracker`): plain HTML and JavaScript, Google sign-in and Firestore from Firebase, deployed to Firebase Hosting by GitHub Actions. A Softr version of the same app exists separately and is not touched from here.

## How to work here

- **Edit `src/app.html` and `schema.js` only**, then run `sh build.sh` to regenerate `index.html`. Commit them together. Never hand-edit `index.html`.
- **Pages that aren't module lists** (Home, Day Book, Reports, Import…) are in `PAGES` in `src/app.html`, routed at `#p/...`, and listed in a menu group's `pages` in `schema.js`.
- **Modules and fields live in `schema.js`.** Adding a field there adds it to the form, record page, search, Excel and backup. Add a module by adding it to `modules`, to `menu`, and to `known()` in `firestore.rules`.
- **Code style:** vanilla JS in one file, no framework, bundler or npm. Small helpers, template-string HTML, `esc()` on every user value put into HTML.
- **Libraries** live in `vendor/` and load lazily with `loadScript()`. No CDN script tags.
- **Deploy:** push to `main`. The workflow deploys to Firebase Hosting once the `FIREBASE_SERVICE_ACCOUNT` secret and the project id in `.firebaserc` are set; until then it skips.
- **Test before pushing** in demo mode: leave `apiKey` empty in a local copy of `config.js`, serve the folder (`python3 -m http.server`) and use the "View as" menu to try Admin, Engineer and Viewer. Check phone width too.
- **Permissions have two layers.** Keep `can` in `src/app.html`, the role text in `schema.js` and `firestore.rules` in step. Rules are published by hand in the Firebase console.

## Never do this

- Never bulk-change or delete live Firestore data, or write scripts that do, unless the owner asks in so many words.
- Never commit secrets (service-account JSON, keys, tokens). The values in `config.js` are public Firebase web settings and are fine.
- **This repo is public.** Never commit personal data: beneficiaries', families', donors' or staff details, exports, backups, photos, or the Admin's email (`firestore.rules` keeps the placeholder `ADMIN_GMAIL@gmail.com`).
- Never rename a field `key` or a stored choice value in `schema.js` once live data uses it. Labels are safe to change.
- Never overwrite whole documents where a field-level update will do. Record ids must stay stable.

## The owner's preferences (from the House Renovation App)

- Clean, professional, subtle styling: tinted section headings with a left accent bar, even spacing, no loud colours.
- Every Hide/Show section starts hidden on each page open, with no remembered state.
- **Always include the app link https://mohalla-development-app.web.app in every message or update to the owner** (the owner's standing instruction, 28 Nov 2026).
- The owner isn't a developer. Explain in plain words with click-by-click steps, and confirm before anything that changes live data or settings.
