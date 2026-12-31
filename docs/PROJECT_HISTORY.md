# Project history

Dated log of what was built and decided, oldest first.

## 28 Nov 2026: first version

- Built as a plain HTML/JS + Firebase app with the same structure and look as the House Renovation App, using the owner's Softr app "Mohalla Development Tracker - Telangana" as the spec for modules and fields.
- 16 modules in four groups: Development (Works, Progress Updates, Bills, Citizen Requests, Mohallas, Contractors), Welfare (Families, Beneficiaries, Applications, Referrals), Fundraising (Donors, Donor Visits, Receipts, Vouchers), Team (Tasks & Events, Employees).
- Roles Admin, Engineer, Viewer, enforced in the UI and in `firestore.rules`.
- Every record page lists the records that link to it, with "+ Add" pre-linked (for example a family's members, or Add Beneficiary from the family page).
- Dashboard, Excel download per list, photos and PDFs per record, full backup, and JSON import.
- Runs as a demo with made-up data until the Firebase settings are added.

## 28 Nov 2026: connected to Firebase

- `config.js` now points at the Firebase project `mohalla-development-app` (Google sign-in, Firestore in asia-south1). Hosting address: https://mohalla-development-app.web.app once the deploy secret is added. GitHub Pages serves the same app.

## 28 Nov 2026: live address

- Renamed to "Mohalla Development App".
- Live at https://mohalla-development-app.web.app (Firebase Hosting, auto-deploy on push to `main`). GitHub Pages mirror: https://ncrddata-rgb.github.io/mohalla-development-app/.
- `mohalla-development.web.app` is held by another of the owner's Firebase projects (it shows a copy of the House Renovation App), so it was not used. The owner chose to stay on mohalla-development-app.web.app for now.

## 28 Nov 2026: test data

- Added made-up test records (`tools/test-data.json`, every id starts with `test-` and every name ends with "(test)"). The "Test data" workflow in the Actions tab loads them or removes exactly those records.

## 28 Nov 2026: Settings

- Gear icon beside the profile picture (Admin only) opens Settings: Plan and Usage, User Role and Management, Master, Beneficiary Data Master, and Email, SMS & Payment Gateway. Modelled on the owner's earlier software.
- Admins can add, remove and reorder dropdown options. Options are not renamed, so saved records keep their values.
- SMS and payment gateway are placeholder screens: they need paid services and a server function (Blaze plan). Only public IDs are saved.
- Added School Class Level to beneficiaries.

## 28 Nov 2026: Master lists

- Settings → Master now has the owner's old software's items: Country, State, District/City, Upload Logo, Bank Branch, Fund, Receipt Type, Verification Category, Donor Type, Payment Type, Qurbani Area Allotment, Zone, Donor Reject, Donor Date Change, Follow Up Status and Financial Year. The gear menu's Master entry opens them as a sub-menu.
- State belongs to a Country and District/City to a State; the family form filters them as you choose.
- New fields using these lists: Zone (Mohallas, Donors), Fund, Bank Branch and Financial Year (Receipts, Vouchers), Qurbani Area (Receipts), Verification Category (Applications), Date Change Reason and Reject Reason (Donor Visits). Families' State and Country became dropdowns (same keys, old text kept).
- The logo is stored in the settings document as a small image, because Firebase Storage needs the paid plan.

## 28 Nov 2026: Role Assignment, Beneficiary Data Master, gateway pages

- Role Assignment under User Role and Management: custom roles with Module Access (Custom, Full access, View only) and a module tree of permission ticks (view, add, edit, delete, upload, download, print) with Select All and Reset, matching the owner's old software as far as this app has the features. Enforced in the app and in `firestore.rules` (needs publishing by hand). Admin, Engineer and Viewer stay as built-in roles.
- Beneficiary Data Master: Classification, Technical Skill, Other Question Category, Other Questions, Area Code, Division, Sub-Division (by Division), MP Constituency, Assembly Constituency, Ward No and Eligibility Template. Family and beneficiary fields now use them; beneficiaries gained Technical Skills and Other Questions; families gained Area Code.
- Email, SMS & Payment Gateway split into Email Template, Email Setting, SMS Template, SMS Setting, Payment Gateway, WhatsApp SecretKey (public IDs only) and WhatsApp Campaign (click-to-send through WhatsApp).

- Settings removed from the left menu at the owner's request; they open only from the gear beside the profile picture.
- Left-menu groups (Development, Welfare, Fundraising, Team) have a small arrow to hide or show them (first Hide and Show buttons, changed to an arrow at the owner's request). They start shown and are not remembered after a reload, in line with the owner's no-remembered-state preference.
- Left-menu group headings restyled: tinted row with a left accent bar, hover highlight, the group holding the open page in the accent colour, smooth arrow turn and a soft focus ring.
- Left menu reordered: Dashboard, Welfare, Development, then the rest. Dashboard styled like the group headings.

## 28 Nov 2026: new look, after the owner's SIR Audit app

- Navy top bar, line icons in the left menu, active item as a soft blue pill with an accent bar.
- Dashboard is one "Mohalla overview" card with Refresh, Print and Hide, an "updated" time, KPI tiles with coloured icon squares and left edges, and chart cards (navy top edge, accent-bar titles, donuts with the total in the middle, progress bars) that switch to a table view. Lists of due works, updates, tasks and follow-ups sit below in the same cards. Tiles and charts only show modules the person's role may view.
- Lighter colours at the owner's request: pale blue top bar with dark text, soft tinted icon squares, lighter chart colours and card edges.
- Add and edit now open as a full page (not a pop-up) for every module and for people: #m/<module>/new, #m/<module>/<id>/edit and #settings/users/person/<email or new>. Wide multi-column grid by section, with Reset, Submit or Update, and Cancel at the bottom. Live updates don't redraw over a form being filled in.
- Team access page (#team, Admin only, also in Settings → Users): access note, + Add person, table with name and Gmail, role, designation, phone, open items, and Edit, Enable/Disable, Invite (opens an email) and Remove. Share button beside the profile copies the app link (or opens the phone's share sheet). Disabled people are already blocked by the rules (isMember checks disabled), so no rules change.

## 17 Dec 2026: family and beneficiary flow from the old software

Compared with a screen recording of the old software's Family and Beneficiary pages, and added what was missing:

- Family list: each row has a Members button (with the count) that opens a Family Members pop-up, and an Add member button. The pop-up lists the members with View, Edit and Applications, and "+ Add Beneficiary". New columns Applied and Approved count the family's applications (Approved counts Approved and Disbursed).
- A new beneficiary added from a family starts with that family, its mobile number and WhatsApp tick, and "Head of the Family" with the head's name if no head has been added yet (otherwise "Family Member"). This also applies to "+ Add Beneficiary" on the family page.
- "After saving" choices at the foot of new forms. Family: Open the record, Proceed to Beneficiary, Add New. Beneficiary: Open the record, Add New (same family), Proceed to Application.
- "Check Name in SIR 2002 Voter List" button in the beneficiary form and page, opening the CEO Telangana SIR 2002 page (https://ceotelangana.nic.in/SIR_2002.html) in a new tab.
- Beneficiary list: Applications button on each row (pop-up with "+ Add Application"), and an "Added from / to" date filter on the date the record was added (`dateFilter: true` in schema.js; Download Excel follows it).
- No new fields or stored values, so no data or rules changes.

## 17 Dec 2026: organisation settings and richer master lists

Compared with a screen recording of the old software's Settings menu.

- Master → Upload Logo is now the organisation settings page, like the old one: App, Receipt & Voucher, Thermal printer and Applicant logos; WhatsApp and calling numbers, a note and NGO cash opening balance; and rules: PAN mandatory for receipts, beneficiary Aadhaar No mandatory, duplicate Aadhaar (Allow, Warn, Block), 10-digit mobile numbers, image quality (Normal, HD) and Qurbani days shown. Stored in settings `org`.
- The logos and contact numbers print at the top of record pages. Receipts have a Thermal print button (80 mm). The dashboard shows Cash in hand when an opening balance is set.
- Beneficiaries gained an Aadhaar No field (`aadhaarNo`), checked for 12 digits and duplicates.
- Master lists have an Active switch: switched-off options stay on old records but are not offered in forms. Each option shows who added or changed it and when. Lists over 12 options get a search box.
- Extra details per option, as in the old software: Bank Branch (bank, account no, IFSC, opening balance), Qurbani Area Allotment (district, area code, linked beneficiary area, rep name and mobile, map link, Day 1 to 3 allotted, notes), Financial Year (from and to dates), Area Code (district, code, map link), Division (area code, assembly constituency, ward), Sub-Division (area code, assignee, description, house nos), MP Constituency (code), Assembly Constituency (MP constituency, code), Ward No (assembly constituency, ward number), Other Question Category (manual number) and Other Questions (Option 1 to 4, manual number). Questions with options become dropdowns.
- Old options not carried over because this app has no matching feature: Guardian/Sponsor ID, Aadhaar on receipts, On Behalf Of, other org types, donor login (banner, redirect, notes, sponsors), Qurbani tracking page, payment link generation and route message.
- `firestore.rules`: custom roles with Master edit may also change `org`. Needs publishing by hand.

## 17 Dec 2026: Yes/No questions as in the old software

From a second screen recording of the old software's Add Beneficiary and Add Family forms:

- Every Yes/No style question (any choice list starting with "Yes") and Beneficiary Type are round buttons instead of drop-down lists. Stored values are unchanged.
- Follow-up fields show only after Yes (`show: [key, 'Yes']` in schema.js): Aadhaar No and corrections, Ration Card, Birth Certificate, Passport, Voter ID and Driving License corrections, Bank A/C Type and corrections, each SIR document's "Corrections: Yes/No", the health details, About Activity, and the disability details. If a question is changed away from Yes, its follow-up answers are emptied on save. A saved follow-up answer whose question was never answered stays on view, so nothing saved is hidden.
- New fields: Aadhaar Card Corrections (Name, Father / Husband Name, Date of Birth, Address, Bio Metric Update, Mobile Number Update, Gender), Bank A/C Type, Bank Details Corrections (Name, Father / Husband's Name, Change Photo, Address Update, Change of Nominee, Change of Mobile Number) and SIR 1 to 12 "Corrections". The single "SIR Documents Needing Correction" list is kept for old records only (`legacy: true`).
- New families start with Water Connection and Toilet on No.
- Each form section has its own Reset button.
- No Firestore rules change: the rules don't list record fields.

## 17 Dec 2026: full end-to-end test and fixes

Tested every page as Admin, Engineer, Viewer and a custom role in demo mode (about 120 automated checks: add, check, edit, delete and Excel in all 16 modules, the family and beneficiary flow, rules from organisation settings, uploads, search, filters, sorting, dashboard, every Settings page, backup and import, phone width and speed with 12,000 records), and tested the database rules in the Firebase emulator (36 checks). Fixed:

- Phones: the list pages were wider than the screen, so "+ Add" and "Download Excel" were off to the right. The page now fits and only the table scrolls sideways.
- Beneficiary Aadhaar No mandatory (organisation setting) blocked saving even when Aadhaar Card was No or Not Applicable. A follow-up field that is not on view is no longer required.
- Saving a form could empty a link that wasn't in the dropdown: a disabled person (such as a work's Engineer), a removed record, or a module the person's role can't open. The saved link is now kept.
- Checks before saving: percentages must be 0 to 100, numbers and amounts can't be below 0, email addresses must look like one, and a Receipt No, Voucher No, Bill No or Work ID already used asks before saving a second one.
- Long lists: lists show 200 rows at a time with "Show 200 more"; search, filters, totals and Excel still cover every row. Look-ups by id and by linked record are indexed. A 6,000-beneficiary list went from about 1.3 s to under 0.1 s to open, and searching no longer stalls.
- List filters also offer values that records use but the dropdown no longer lists (older or imported values).
- Live updates from other users no longer wipe what someone is typing on the App details, Upload Logo (organisation) and gateway setting forms, or take the cursor out of a list's search box.
- Family ID and Beneficiary ID download to Excel as numbers.
- Clearer messages when a save is refused on a few Settings buttons (logo remove, back to default list, remove person) instead of failing silently.
- `firestore.rules`: custom roles given "edit" on a Settings page could not save anything there (the rules went over Firebase's limit on look-ups per request); the role is now read once. A person whose access is turned off now sees "Access has been turned off" instead of "not on the team list". A custom role that may delete records may also delete their photos, so its deletes no longer fail. Needs publishing by hand.

## 18 Dec 2026: Add Family form as in the old software's door-to-door survey

From a screen recording of the old software's Add Family Details page:

- Address starts with **Area**. Choosing an Area fills in Division, Sub-Division, Assembly Constituency, MP Constituency, Ward No, District/City (and its State) and the Google Map link, using the details saved for each option in Settings → Beneficiary Data Master (Area Code's District and map link; the Division whose Area Code is that Area, with its Assembly Constituency and Ward No; that Division's Sub-Division for the Area; the Assembly Constituency's MP Constituency). Everything stays editable. The address fields follow the old order.
- House and amenities follow-ups, shown only when they apply: Rented or Lease Amount (Resident Type Rented or Lease), Average Electricity Bill (Electricity Yes), Water Connection Type: Public, Own (Water Connection Yes), Toilet Type: Common, Separate (Toilet Yes), Gas Type: HP Gas, Bharat Gas, Indane (LPG Gas) or Fuel Type: Coal, Kerosene, Wood (Other Fuel), and Ration Card Corrections: Address Update, New Member Inclusion, Member Name Deletion, Change of Shop, Circle/Division Correction (Ration Card Yes).
- Yes/No questions laid out as in the old software: Water Connection, Toilet and Ration Card each start a new row with their follow-up beside them. Gas is round buttons reading Gas and Fuel (stored values unchanged; `labels` in schema.js). Ration Card is now a Yes/No question (`rationCardHeld`); Yes shows Ration Card Type (the old `rationCard` field) and the corrections. Notes is labelled Remarks.
- New choices: Resident Type Lease and Free; House Type RCC and Sheet. Stored values are unchanged.
- `show` in schema.js also takes a list of values or `'!X'` (any answer except X).
- No Firestore rules change.
- Family list columns as in the old software: Family ID, Head of Family, Phone, House No, Area, Mohalla, Members, Monthly Income, Status, Applied, Approved, Created On, Created By.

## 18 Dec 2026: Every Master list feeds its dropdowns

Checked each list in Settings → Master and Beneficiary Data Master against the forms that use it.

- A field that uses a Master list is now always a dropdown of that list. Before, while a list was still empty (Area Code, Division, Sub-Division, Ward No out of the box) the field was a plain text box, so options added later did not seem to arrive. While a list is empty, a note under the dropdown says where to add the options, with a link for people who may edit that Settings page.
- Mohallas → Ward No now uses the Ward No master list (stored values unchanged; a mohalla's existing ward is kept even if it isn't in the list).
- New list filters: Families by Area, Division and Ward No; Beneficiaries by Classification; Mohallas by Ward No and Assembly Constituency.
- No Firestore rules change.

## 18 Dec 2026: search, phone lists, record summary, dashboard filter and "Needs attention", install and offline

The owner's top 6 from the improvement suggestions:

- **Search everything** in the top bar: any family, beneficiary, work, donor, receipt and so on by name, ID (FAM-9001, W-001), phone or number. Only modules the person's role can open are searched. On phones it is a search icon.
- **Phone-friendly lists**: on a phone each row is a card with its column names; filters fold behind a "Filters" button and a "Sort" dropdown replaces the column headers. Desktop is unchanged.
- **Record summary bar** under each record's title: ID, status, progress, target or due date ("Late by N days"), key amounts, Call and WhatsApp buttons for the record's mobile number, and quick "+ Add" buttons (progress update or bill on a work, family member on a family, application on a beneficiary, visit or receipt on a donor, work on a citizen request, work or family on a mohalla).
- **Dashboard filter** by Mohalla and Financial Year: every tile, chart and list follows it, and opening a list from the dashboard starts it with the same filters.
- **Needs attention** box at the top of the dashboard: late works, works with no progress update for 30 days, overdue tasks, applications and bills waiting over 15 days, citizen requests still New after 7 days, donor follow-ups due.
- **Install and work offline**: the app can be added to the home screen with its own icon, opens without signal once it has been opened online, and changes made offline are kept on the phone and upload by themselves. Tested against the Firebase emulator: a work saved offline appeared on the server once back online.
- No new fields, no stored values changed, no Firestore rules change.

## 19 Dec 2026: Add Donor laid out like the old software

The owner sent a screen recording of the old software's Add Donor page and asked for the same here.

- **Donor form** now follows it: Personal Details (name, four mobile numbers each with a WhatsApp tick, age, gender, religion, profession, designation, donor type, address with Country → State → District/City, email, pincode, map link), ID Proof Details (Verify PAN, PAN, ID proof type and number, ID proof document on the record page), then sections whose heading is a tick box: Amount Donation (term, collection by week day or date of month, donation boxes, pickup or online, preferred time), Blood Donation, Loan Account Holder, Notifications, Monthly Magazine, Interested to be a Volunteer?, Assign Executive (assignee with their details shown, zone), and Remarks.
- New in the app: `togSec` in `schema.js` (a tick box in a section heading shows its fields; unticked, they are emptied on save; on old records it starts ticked when anything in it is filled), field types `rows` (repeating small table, e.g. donation boxes) and `time`, phone option `wa`, and a Profession list in Settings → Master.
- Existing donor keys (`donorName`, `phone`, `city`, `pan`, `address`, `notes`, `relationshipManager`, `zone`, `status`, `donorType`, `email`) are unchanged; only labels changed. No rules change. Mobile No. is now required on the donor form.

## 19 Dec 2026: Features from the NCRD reference app

The owner asked for a full audit of the NCRD app (ncrd.co.in/user, the old software) and its features in this app. Every menu page and add form was opened read-only (147 pages); nothing was changed there. Settings, Masters, roles, families, beneficiaries, applications, donors, receipts, vouchers, employees and tasks were already here. Added:

- Modules: Projects (sponsorship projects with budget, unit price, units, supervisor), Vendors, Contra (deposit, withdrawal, account-to-account transfer).
- Accounts: Day Book (cash and bank opening, receipts, payments, contra, closing, with the transaction list), Ledger (receipts and payments grouped by type, fund, mode, project, vendor; graph), Cash In Hand (per person and organisation).
- Donor visits: Manage Donor Visits (create the day's collection visits from donors' schedules, bulk assign, move date with reason, approve rejects), My Donor Visits, Donor Collection.
- My Tasks (mine and given), Home tiles, a notifications bell, My Profile.
- Data Dashboard (answer counts by section for every module), Reports (filters on any field, columns, print, Excel, share link), Export (Excel by date range, bulk receipt and voucher print with amount in words), Import (Excel or CSV with column matching and row checks).
- Rules: three new collections and a self-update rule for members; to be published by hand.
- Not built: payment gateway status pages (Razorpay, PayPal, Stripe) need a paid server function; "Collect" cash from an employee; NCRD's organisation switcher (this app has one organisation).

## 19 Dec 2026: App made private to team members

The owner asked to make the app private, not public. Firebase Hosting can't hide the web address itself on the free plan, so the link still opens the sign-in page, but nothing else:

- Anyone who signs in with a Google account that is not on the team list, or whose access is turned off, is signed out at once and sees a red "No access" note on the sign-in page. Before, they stayed signed in on a "not on the team list" screen.
- If an Admin removes someone or turns their access off while they have the app open, they are signed out within seconds (the app watches their own team record), and the saved offline copy of the data on that device is wiped.
- Search engines are told not to list the site: a `robots` noindex tag in the page (added by `build.sh`), an `X-Robots-Tag` header on every file (`firebase.json`) and a `robots.txt` that disallows everything.
- No self sign-up exists: only Admins add people. Firestore rules are unchanged; they already refuse all data to anyone not on the team.

## 19 Dec 2026: One Head of the Family per family

On Add Beneficiary, choosing a family that already has a Head of the Family now switches Beneficiary Type to Family Member. Picking Head of the Family for such a family shows a note naming the existing head (for example "Mohammed Saleem (BEN-9001) is already added as Head of the Family") and goes back to Family Member; Submit or Update is also refused in that case. A record that was already the head of its family keeps its choice, so older data with two heads can still be edited. Longer notes stay on screen a little longer and wrap neatly on phones.

## 19 Dec 2026: Age worked out from Date of Birth

The Add/Edit Beneficiary form no longer asks for Age (the owner: "remove age, DOB is already there"). Wherever a beneficiary's age is shown (lists, record page, family members, filters, reports, Excel) it is worked out from the Date of Birth. An age typed in earlier is still shown for a record that has no date of birth; nothing stored was changed. The field is kept in `schema.js` with `noForm: true`.

## 19 Dec 2026: Languages Known as a tick list

Languages Known on the beneficiary form is now a list to tick (Urdu, Telugu, Hindi and English first, then the other scheduled Indian languages, Arabic and Other) instead of a typed box. The key is unchanged. An answer typed before is split at commas when the record is edited, so the matching boxes start ticked.

## 19 Dec 2026: Profession as a dropdown

Profession on the beneficiary form is now a dropdown using the same Profession list as donors (Settings → Master → Profession), ending in Other. Picking Other shows an "Other Profession" box to type it (new field `professionOther`). A profession typed in before still shows as the record's choice.

## 19 Dec 2026: Languages Known and Technical Skills as dropdowns

The owner wanted dropdowns, not tick boxes on the page. Both fields are now a dropdown box that shows what is picked ("Urdu, Telugu") and opens to a list where several can be ticked; clicking elsewhere closes it. New `dropdown: true` option for `multi` fields in `schema.js` (`mselInput` and `wireMsel` in `src/app.html`). Stored values are unchanged (a list of choices).

## 19 Dec 2026: Yes / No questions as dropdowns on the beneficiary form

Every Yes / No (and Yes / No / Not Applicable) question on the beneficiary form (documents, SIR voter list, health, disability and the rest) is now a dropdown instead of round buttons. Saved values are the same. Other forms keep round buttons (`YN_DROPDOWN` in `src/app.html` lists the modules that use dropdowns). Beneficiary Type stays as round buttons.

## 19 Dec 2026: Bill Net Amount worked out automatically

On the bill form, Net Amount now fills in by itself as Gross Amount minus Deductions, and can't be typed over. Deductions larger than the Gross Amount stop the save with a plain message. Excel import works out Net Amount the same way when Gross or Deductions are given. New `calc: [a, b, ...]` field option in `schema.js` (`calcOf` and `wireCalc` in `src/app.html`); the stored key `netAmount` is unchanged.

## 20 Dec 2026: Applications laid out like the old software

The owner shared a screen recording of the old software's Applications pages and asked for the module to match, keeping the Date of Birth field. The form now has Personal Details (Beneficiary, Name, Application ID, Date of Birth with Age worked out from it, Mobile No. with WhatsApp, Family, Problem, NGO, Fund, Aid or Pension, Aid Type, Applied Date, Photo), then a "More Details +" button that unfolds Monetary Assistance Details (Income, Estimated Expenditure, Requested Amount), Bank Details, Contact Details and a Sponsor Available tick box. Approval (Status, Pending Documents, Sanction Amount, Verified By...) and Remarks (with Other Application Ids) follow. Picking a beneficiary fills in their name, date of birth, mobile and family address where blank. The list has tabs: New (Submitted), Pending (Under Verification), Active (Approved), Previous (Disbursed) and Rejected. New NGO list under Settings → Master. Old keys are unchanged; the old Title is shown only on records that have one and is used as their name. New schema options: `sec(..., { more: true })`, module `tabs` and `altTitle`.

## 20 Dec 2026: Pages fill the screen at any browser zoom

The owner's recording showed that zooming the browser out left the page in a fixed-width box with empty space on the right, and at 75–90% the Families table was cut off while space sat unused. The main content area had a 1240px width cap; it now fills the space beside the side menu at every zoom level (`main` in `src/app.html`). Forms keep their own width limit, and phone layout is unchanged.

## 27 Dec 2026: Access Management

- New Settings page for Admins, modelled on the role page of the owner's Telangana Survey App but built from this app's own menu: every module, extra page and settings page, with View, Add, Edit, Delete, Upload, Download, Print and Manage where they exist.
- Roles tab: create, duplicate, rename, make inactive and delete roles. Built-in roles stay fixed and can be duplicated. Users tab: give a role, allow or block single actions for one person, turn sign-in on or off.
- Changes apply at once to people who have the app open. Existing roles keep exactly what they had.
- `firestore.rules` changed (per-person extra and blocked permissions) and must be published by hand.

## 31 Dec 2026: One Mohalla Development tab in the left menu

The owner asked for the whole left-menu list to sit under a single tab. The menu now shows only **Mohalla Development**; clicking it opens Home, Dashboard and all the groups, and clicking again hides them. It starts closed each time the app is opened and stays as left while moving between pages. Folded to icons, it is one icon, with the group icons below it while the tab is open. The name is `menuRoot` in `schema.js`; `rootOpen` in `src/app.html` holds the open state.

## 31 Dec 2026: Telangana Survey tab

The owner asked for one more tab with their Telangana Survey App (https://telangana-survey.web.app) in it. The left menu now has a second main tab, **Telangana Survey**, below Mohalla Development. It opens the survey app inside this app at `#p/survey`, with an "Open in a new tab" button. The survey app itself was not changed: it keeps its own data, invited people and sign-in. Everyone signed in here sees the tab. Listed under `apps` in `schema.js`.

## 31 Dec 2026: Survey tabs in the left menu

The owner asked for the survey app's tabs to show on the left like the Mohalla Development list, instead of a second menu column. **Telangana Survey** now opens and closes a list of the survey app's tabs, and picking one opens it. The list comes from the survey app itself, so each person sees only the tabs they may use there, with its live names (such as the Pending count). This needs the small `public/embed.js` file in the survey app's repository; without it the survey app shows its own menu as before.
