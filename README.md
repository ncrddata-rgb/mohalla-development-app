# Mohalla Development App

A web app to track mohalla development works and welfare in Telangana: works, progress updates,
bills, citizen requests, families and beneficiaries, applications, referrals, donors, receipts,
vouchers, tasks and employees. Sign in with Google; only people on the Team list can see anything.

- `index.html` is the app (built from `src/app.html` by `build.sh`).
- `schema.js` describes every module and field. Lists, forms and record pages are built from it.
- `config.js` holds the Firebase settings. With no settings it runs as a demo with sample data.
- `firestore.rules` are the access rules to paste into Firebase.

**Developers: start with [HANDOVER.md](HANDOVER.md).**
