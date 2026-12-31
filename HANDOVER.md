# Developer handover: Mohalla Development App

A single-page web app with no framework and no build tools. Firebase provides Google sign-in and the Firestore database. It follows the same structure as the House Renovation App.

> No passwords, private keys or service-account files belong in this repo. `config.js` holds only Firebase's public web settings. The Firestore rules protect the data.

## 1. Files

| Path | What it is |
|---|---|
| `src/app.html` | **The app source**: all CSS, HTML and JavaScript. |
| `schema.js` | `window.SCHEMA`: every module, its fields, list columns, filters, totals, menu groups, roles and pill colours. |
| `index.html` | Built output. Run `sh build.sh` after changing `src/app.html`; never edit by hand. |
| `config.js` | `window.MOHALLA_CONFIG`: Firebase web settings, `appUrl`, `projectName`. Empty `apiKey` means demo mode. |
| `firestore.rules` | Access rules, with the placeholder `ADMIN_GMAIL@gmail.com`. Published by hand (section 4). |
| `firebase.json`, `.firebaserc` | Hosting config. `.firebaserc` holds the Firebase project id (`FIREBASE_PROJECT_ID` until set). |
| `.github/workflows/firebase-hosting.yml` | Deploys to Firebase Hosting on every push to `main`, once set up. |
| `vendor/` | SheetJS (Excel downloads) and jsPDF, loaded only when needed. |
| `sw.js`, `manifest.webmanifest`, `icons/` | Install on the phone and open without signal. `sw.js` fetches the page, `config.js` and `schema.js` fresh when online (keeping a copy for offline) and keeps Firebase, fonts and `vendor/` files once fetched. `build.sh` adds the manifest and icon tags to the page head. |

### Inside `src/app.html`

1. Helpers (`esc`, dates, money in ₹ with Indian grouping, pills). `byId` and `linked(mod, key, id)` use indexes rebuilt for each batch of data, so keep using them rather than `recs(...).filter` on large modules.
2. Stores with the same interface: `DemoStore()` (localStorage `mohalla-demo-v1`, made-up sample data) and `FirebaseStore()` (Firebase JS SDK 10.12.2, live `onSnapshot` listeners).
3. Permissions: `role()` and `can` (`edit(mod)`, `del()`, `team()`).
4. Routing: `#dashboard`, `#m/<module>`, `#m/<module>/<id>`, `#team`.
5. Views: `viewForm` (full-page add and edit at #m/<module>/new and #m/<module>/<id>/edit; `openForm` just routes there), `viewDashboard`, `viewList` (search, filters, sort, totals, Excel), `viewRecord` (fields by section, photos and documents, and a table for every module that links to this one, each with "+ Add" pre-linked), `viewSettings` (Admin only, opened from the gear beside the profile picture): Plan and Usage (counts, storage, app name, backup, import), User Role and Management (people and roles), Master (the 16 lists from the owner's old software, one page each at `#settings/master/<id>`, including Upload Logo, plus "Other lists"), Beneficiary Data Master (edit dropdown lists), and Email, SMS & Payment Gateway (public settings only; SMS and payments are placeholders).
6. `openForm` builds the add/edit form from the schema. Before saving, `badValues` checks percentages, numbers, emails and the numbers in `UNIQUE` (receipt, voucher and bill numbers, work IDs), then `orgBlocks` applies the organisation rules. `afterSave` moves a work's progress to its newest progress update. Lists draw `LIST_PAGE` (200) rows at a time.

## 2. Data

Each module in `schema.js` is a Firestore collection with the same name (`works`, `beneficiaries`, ...). Records use auto ids. Links store the linked record's id (or a member's email for `members`). Every write adds `updatedBy`/`updatedAt`; creates add `createdBy`/`createdAt`. Auto numbers (Family ID, Beneficiary ID) are the highest existing number plus one. Only the number is stored; the app shows it with the module's `idPrefix` from `schema.js` (FAM-9001, BEN-9001) in lists, forms, dropdowns, search and Excel, and a linked family or beneficiary shows its code beside its name (`fmtCode`, `codeOf`, `linkLabel`). `titleOf`/`linkTitle` stay plain names because saved eligibility rules compare against them.

Other collections:

| Collection | Document ID | Contents |
|---|---|---|
| `members` | lower-case email | `name`, `role` (`admin`, `engineer`, `viewer` or a custom role id), `designation`, `district`, `phone`, `disabled`, and `grant` / `deny` (`{ key: [actions] }`: what this person has on top of, or less than, their role; saved whole by `saveAccess`). Each person may change their own `name`, `phone`, `designation` and `district` (My Profile); everything else is Admin-only. |
| `settings` | `main` | `projectName`, `subtitle`, `choices` (edited dropdown lists, keyed `module.field`; a list here replaces the default in `schema.js`), `gateways` (public EmailJS IDs, SMS and payment placeholders; never secrets), `masters` (Settings → Master lists keyed by the ids in `SCHEMA.masters`; State and District/City are keyed `state:<country>` and `district:<state>`; `null` means the default), `logo` (a data URL under 300 KB, shown in the top bar, tab icon and sign-in page), `org` (organisation settings from Master → Upload Logo: `receiptLogo`, `thermalLogo`, `applicantLogo` (data URLs under 100 KB), `whatsappNo`, `callingNo`, `note`, `cashOpening`, and the rules `receiptPanReq`, `benAadhaarReq`, `dupAadhaar` (Allow/Warn/Block), `mobile10`, `imageQuality` (Normal/HD), `qurbaniDays`), `benMasters` (Beneficiary Data Master lists, same shape as `masters`, plus `eligibility`: templates `{ id, name, mod, match: all/any, rules: [{ key, op, value }] }`), `templates` (`{ email: [], sms: [] }`, each `{ id, name, subject, body }` with `{{placeholders}}`), `campaigns` (WhatsApp campaigns `{ id, name, audience, body, status, sent: [record ids] }`) |
| `roles` | role id (`role-…`) | `name`, `about` (display text), `active` (false: not offered to anyone new), `v` (2: the pages have their own ticks), `access` (custom, full, view), `perms` `{ module or set_<page>: [view, add, edit, delete, upload, download, print] }`. Saved whole. Members' `role` is admin, engineer, viewer or one of these ids. |
| `files` | auto | `mod`, `recId`, `field`, `name`, `type`, `data` (data URL under 900 KB; photos are downscaled), `by`, `at` |

### Roles

| Role | Can do |
|---|---|
| Admin | Everything: team, settings, delete, finance (Receipts, Vouchers, Contra, Vendors), backup, import. |
| Engineer | Add and edit records in every module except the finance ones (view only there). Cannot delete. |
| Viewer | View everything. |

## 3. Setting up Firebase (once)

1. Create the Firebase project, turn on **Authentication → Google**, and create **Firestore** (asia-south1, production mode).
2. Register a web app and paste its `firebaseConfig` values into `config.js`. Put the project id in `.firebaserc`.
3. Publish the rules (section 4) with the first Admin's Gmail filled in.
4. For automatic deploys: Firebase console → Project settings → Service accounts → **Generate new private key**. In GitHub → Settings → Secrets and variables → Actions, add it as **`FIREBASE_SERVICE_ACCOUNT`** (paste the whole JSON). Never commit that file.
5. Add the Hosting address and the GitHub Pages address to **Authentication → Settings → Authorized domains** if they are not listed.

## 4. Firestore rules (not auto-deployed)

Copy `firestore.rules`, replace `ADMIN_GMAIL@gmail.com` with the Admin's Gmail in lower case (don't commit that), paste it into **Firestore Database → Rules** and click **Publish**. Test changes in the Rules Playground first.

## 5. Run it locally

```sh
sh build.sh
python3 -m http.server 8000
```

With an empty `apiKey` it is a demo; use "View as" in the yellow bar to switch roles and "Start the demo again" to reset.

## 6. Common changes

- **Add a field:** add `f('key', 'Label', 'type')` to the module in `schema.js`. Add it to `list` to show it as a column, `filters` for a filter, `sum` for a total.
- **Add a module:** add it to `modules` and `menu` in `schema.js`, and to `known()` in `firestore.rules` (then publish the rules).
- **Change a role's rights:** `can` in `src/app.html`, `roles` text in `schema.js`, and `firestore.rules`.
- **Pill colours:** `tones` in `schema.js`.

## 7. Importing the Softr data

Team and settings → **Import from file** takes a JSON file shaped `{ "works": [{ "id": "...", ...fields }], ... }` using the field keys in `schema.js`. Records with the same id are updated and new ones added; nothing is deleted. Keep such files out of this repo.

## Master lists

`SCHEMA.masters` in `schema.js` defines the Settings → Master lists. A field uses one by naming it, e.g. `sel('fund', 'Fund', [], { master: 'fund' })`; `parentKey` makes a select depend on another field in the same form (Families: Country → State → District or City). Where there is no parent field (Mohallas, Users), District shows every state's districts together. Fields that use a master list are left out of "Other lists". Never change a master `id` once live data uses it.

## Roles and permissions

Admin, Engineer and Viewer are built in. Admins add custom roles under Settings → User Role and Management → Role Assignment (the `roles` collection). `PERM_TREE` and `presetPerms()` in `src/app.html` define the module tree and the built-in roles' permissions; `can.*` reads them. `firestore.rules` mirrors this with `perm()`, `canView/canAdd/canEdit/canDelete/canUpload`, and `settingKeys()` (which parts of settings/main a custom role may change, by the Settings pages it may edit). People and roles always stay Admin-only. The live app only subscribes to modules the user may view. If roles can't be read (rules not yet published), the app carries on with the built-in roles.

### Access Management (27 Dec 2026)

Settings → Access Management (`#settings/access/roles/<id>`, `#settings/access/users/<email>`, Admins only) sets role permissions and per-person exceptions.

- **The tree** (`accessTree()`) is built from `S.menu`, so new modules appear by themselves. A new page needs an entry in `ACCESS_PAGES` (actions, and `req`/`any`: the module permissions it depends on) and `can.page('<page>')` in its `ok()`. Page permissions are stored as `pg_<page>` with `/` as `_`. Settings pages store `edit`, shown under Manage.
- **What someone may do** is `permsFor(member)`: the role, plus `grant`, less `deny`, with anything that cannot work removed (`trimPerms`). It is cached; call `resetPerms()` after changing `state.me` or `state.roles`.
- **Roles saved before this** (no `v: 2`) and the built-in roles get their pages from their module permissions (`withPages`), so they behave as before. Role Assignment still works and keeps the page ticks.
- **Live changes**: the `members` and `roles` listeners re-run `follow()`, which opens or closes module listeners, and `boot()` redraws when the person's permissions change. `store.save`, `remove`, `addFile` and `saveSettings` are also checked by `guard`.
- **Database rules** check View, Add, Edit, Delete and Upload on modules and edit on settings, including `grant` and `deny`. Download, Print and pages are app-only. The app reads `rulesInfo/access` to see whether these rules are published and shows Admins a reminder if not.

## Beneficiary Data Master and gateways

`SCHEMA.benMasters` works like `SCHEMA.masters` but is stored in `benMasters`. In the family form, choosing an Area fills the other address fields from these lists' details (`areaFill` in `src/app.html`). Other Questions (by category) are answered in the beneficiary field `otherAnswers` (type `questions`). Eligibility templates show on family and beneficiary pages. A master-backed select whose list is empty shows as a text box. Email, SMS & Payment Gateway has seven pages (`GW_ITEMS`); only public IDs are saved and anything that looks like a secret is refused. WhatsApp Campaign opens each message with wa.me; automatic sending needs the paid API and a server function.

## Master option details and Active switch

A master list in `schema.js` can have `cols` (extra details per option, built with the same `f()`/`sel()`/`link()` helpers). They are saved beside the lists in the same bag (`masters` or `benMasters`) as `_details[<list key>]`: `[{ name, ...cols, createdBy, createdAt, updatedBy, updatedAt }]`. Options switched off are in `_off[<list key>]`. Forms use `formChoices()`, which leaves switched-off options out but keeps a record's own value. Other Questions with Option 1 to 4 become dropdowns in the beneficiary form, ordered by Manual Number. Qurbani Area day columns follow `org.qurbaniDays`.

Organisation rules are checked in `orgBlocks()` when a form is saved, and `isReq()` adds the Aadhaar No star. `printHead()` prints the right logo and contacts on record pages; `thermalPrint()` prints an 80 mm receipt. Custom roles with Master edit may change `org` (in `settingKeys()` of `firestore.rules`, which must be published again).

## Search, phone lists, record summary, dashboard filter, offline

- **Search everything** (`searchIndex`, `searchAll`, `wireSearch`): the box in the top bar finds records in every module the person may view by title, code (FAM-9001), phone numbers and number-like text fields (keys ending in No, Id, Number, `pan`, `gstin`). "/" focuses it. "See all" opens the list with the search filled in (`gsSeeAll`).
- **Lists on phones** (under 640 px): each cell carries `data-label`, and CSS shows rows as cards; filters sit behind a "Filters" button and a "Sort" dropdown replaces the column headers.
- **Record summary bar** (`recSummary`): code, status, progress, due date (with "Late by" when open), up to three amounts, Call and WhatsApp for the first 10-digit phone, and quick "+ Add" buttons from `QUICK`, shown only when the role may add there.
- **Dashboard filter** (`dashUi.moh`, `dashUi.fy`, `dashRecs`): records follow their mohalla through the record they link to (`DASH_MOH`); a financial year comes from the record's Financial Year field, else its date (`DASH_DATE`, or the date added), using the From/To dates in Settings → Master → Financial Year where set, else April to March. Opening a list from a filtered dashboard starts it with the same filters where the list has them (`listPreset`).
- **Needs attention** (`needsAttention`): late works, works in progress with no update for 30 days, overdue tasks, applications and bills waiting over 15 days, citizen requests still New after 7 days, donor follow-ups due. Each line starts hidden.
- **Offline**: Firestore already keeps data on the device. Writes go through `sent()` in `FirebaseStore`, which stops waiting for the server after 0.3 s offline (10 s online), so forms finish offline and the change uploads later; a later refusal shows a message. New records get their id on the device (`fs.doc(col(mod))`). A blue bar shows while offline, and an "Install" button appears where the browser offers it (Android, desktop Chrome and Edge; iPhone uses Share → Add to Home Screen).

## Other apps as tabs

`apps` in `schema.js` lists other web apps, each shown as a main tab under `menuRoot` and opened in an iframe at `#p/<id>` (icon: `p:<id>` in `NAV_ICONS`). The iframe is kept outside `#app` and laid over `#embedSlot` by `placeEmbed()`, because `render()` rewrites `#app` on every live update and would reload it. It is hidden, not removed, on other pages, and removed on sign-out. The other app has its own sign-in and access list; browsers may keep its sign-in inside this app separate from its own tab, so people may sign in once more here. The tab is not part of Access Management. The other site must allow being shown in a frame (no `X-Frame-Options` or `frame-ancestors`).

**Its tabs in our menu.** The survey app's `public/embed.js` posts `{ type: 'survey-tabs', signedIn, tabs: [{ id, label }], cur }` to `https://mohalla-development-app.web.app` only, whenever its tabs change. We check the sender, list the tabs under the main tab (`appTabs`, `appNav`), answer `survey-menu` (it then hides its own menu) and send `{ type: 'survey-open', tab }` when one is picked (`#p/survey/<tab>`). `paintAppNav` redraws only that part of the menu, never a page being filled in. Tab icons are `survey:<tab id>` in `NAV_ICONS`; an unknown tab gets a plain dot. If this app's address changes, change `HOST` in `embed.js`.

## Pages from the NCRD reference app (19 Dec 2026)

Pages that aren't a module list live in `PAGES` in `src/app.html` and open at `#p/<page>[/<arg>[/<extra>]]`. `S.menu[].pages` in `schema.js` puts them in the side menu after the group's modules; each page's `ok()` decides who sees it, from the module permissions it needs.

| Page | Route | Who | What |
|---|---|---|---|
| Home | `#p/home` | everyone | Quick tiles (Add Receipt, Add Qurbani Receipt, Add Family, Manage Donor Visit…), only those the role may use. |
| Manage Donor Visits | `#p/visits/manage/<date>` | edit Donor Visits | Day's visits by status (`visitState`), creates visits for donors whose Amount Donation schedule falls on the day (`donorsDue`), bulk assign / remove / change date (saves `movedFrom`, `dateChangeReason`) / approve reject / back to pending. |
| My Donor Visits | `#p/visits/mine/<date>` | view Donor Visits | Visits for the person's Employee record (matched by Email, `myEmp`); Collected (offers the receipt form), Not interested (reject reason, waits for approval), Change date. |
| Donor Collection | `#p/visits/collection/<date>` | view Donor Visits | Per-assignee totals and percentage done. |
| Day Book, Ledger, Cash In Hand | `#p/acc/daybook`, `#p/acc/ledger`, `#p/acc/cash` | view Receipts and Vouchers | From `moneyLegs()`: receipts not Cancelled, vouchers Paid, contra entries (Deposit cash→bank, Withdrawal bank→cash, transfer bank→bank). Cash is Payment Mode "Cash"; everything else is bank, by Bank Branch. Openings: `org.cashOpening` and each Bank Branch's Opening Balance. |
| My Tasks | `#p/my/tasks/mine` or `/given` | view Tasks | Tasks assigned to the person's Employee record, or created by them; status changes in place. |
| Data Dashboard | `#p/data/<module>/<section>` | view the module | Counts of each answer for every select, multi and tick field, section by section, optionally narrowed by one field. A card opens Reports filtered. |
| Reports | `#p/reports/<module>[/<shared state>]` | view the module | Filters on any field (`repMatch`), column chooser, sort, Print Statement, Excel (download right), Share (link with the state encoded). |
| Export | `#p/export` | download right | Excel per module for a date range, everything in one workbook, bulk Receipts / Voucher Print (A5, amount in words). |
| Import | `#p/import/<module>` | add right | Excel or CSV: columns matched to fields by label, every row checked (`impRow`: numbers, dates, lists, links by name or code, required fields, duplicate numbers), good rows added as new records with `store.save`. Nothing existing is changed. |
| My Profile | `#p/profile` (the avatar) | everyone | Own details and a read-only table of what the role can do. |

- New modules: **Projects** (fundraising projects; receipts link through `sponsorProject`; the list adds Sponsored and Sponsorship Balance), **Vendors** (vouchers link through `vendor`; the list adds Total Amount Paid) and **Contra**. Vendors and Contra are finance, like Receipts and Vouchers.
- The bell in the top bar (`bellItems`) lists the dashboard's Needs attention items plus the person's tasks due and visits for today, rejects waiting for approval, and (Admins) sections the published rules don't know yet.
- If the published Firestore rules don't yet list a module, its listener's permission error now leaves that module empty instead of stopping the whole app from loading (`state.unread`).
- Pages keep their filters in module-level objects (`repUi`, `accUi`, `visUi`, `dataUi`, `expUi`, `impUi`) and redraw through `render()`. A live update doesn't redraw a `#p/` page while someone is typing in one of its boxes.
- **Firestore rules changed**: `projects`, `vendors`, `contra` added to `known()`, `vendors` and `contra` to `finance()`, and the self-update rule on `members`. Publish by hand (section 4).
