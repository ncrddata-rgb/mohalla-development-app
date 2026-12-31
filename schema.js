// Mohalla Development App: the data model.
// One entry per module (a Firestore collection). The app builds every list, form and detail
// page from this file, so adding a field here is usually all a change needs.
//
// Field types: text, long, select, multi (several choices), num, money, pct, date, phone, email,
// url, check, link (to a record in another module), auto (number given on create), files (photos/PDFs),
// questions (answers to the Other Questions from Beneficiary Data Master, kept as { question: answer }).
// Never rename a field `key` or a stored choice once live data uses it. Labels are safe to change.
(() => {
const DISTRICTS = ['Adilabad', 'Bhadradri Kothagudem', 'Hanumakonda', 'Hyderabad', 'Jagtial', 'Jangaon', 'Jayashankar Bhupalpally', 'Jogulamba Gadwal', 'Kamareddy', 'Karimnagar', 'Khammam', 'Kumuram Bheem Asifabad', 'Mahabubabad', 'Mahabubnagar', 'Mancherial', 'Medak', 'Medchal-Malkajgiri', 'Mulugu', 'Nagarkurnool', 'Nalgonda', 'Narayanpet', 'Nirmal', 'Nizamabad', 'Peddapalli', 'Rajanna Sircilla', 'Ranga Reddy', 'Sangareddy', 'Siddipet', 'Suryapet', 'Vikarabad', 'Wanaparthy', 'Warangal', 'Yadadri Bhuvanagiri'];
const MP = ['No MP', 'Adilabad', 'Peddapalle', 'Karimnagar', 'Nizamabad', 'Zahirabad', 'Medak', 'Malkajgiri', 'Secunderabad', 'Hyderabad', 'Chevella', 'Mahbubnagar', 'Nagarkurnool', 'Nalgonda', 'Bhongir', 'Warangal', 'Mahabubabad', 'Khammam'];
const YN = ['Yes', 'No'], YNA = ['Yes', 'No', 'Not Applicable'];
const PAY = ['Cash', 'UPI', 'Cheque', 'Bank Transfer'];
const PRIORITY = ['High', 'Medium', 'Low'];
const RECEIPT_TYPES = ['General Donation', 'Zakat', 'Sadaqah', 'Qurbani', 'CSR Grant', 'In-kind'];
const DONOR_TYPES = ['Individual', 'Corporate / CSR', 'Trust / Foundation', 'NRI'];
const FOLLOW_UP = ['Scheduled', 'Follow-up Needed', 'Pledged', 'Collected', 'Not Interested'];
const FIN_YEARS = ['2024-25', '2025-26', '2026-27'];

// f(key, label, type, options) where options can hold: choices, to (linked module), full (whole row), req (required),
// show: [key, value] (only shown in the form while that field has that value; value can also be a list of values,
// or '!X' for any answer except X), def (starting value on a new record),
// labels ({ stored value: text shown }, when the old software's wording differs from a stored value), row (start a new row in the form),
// radio (show the choices as round buttons; any choice list that starts with 'Yes' is shown this way anyway),
// legacy (kept for old records: left out of the form unless the record already has a value),
// dropdown (for a multi list: a dropdown box that opens to tick boxes, instead of tick boxes on the page),
// noForm (never asked in the form; for a value the app works out, like a beneficiary's Age from Date of Birth),
// calc: [a, b, ...] (worked out as a minus b minus the rest, e.g. Net = Gross − Deductions; shown in the form but not typed)
const f = (key, label, type = 'text', o = {}) => ({ key, label, type, ...o });
const sel = (key, label, choices, o = {}) => f(key, label, 'select', { choices, ...o });
const multi = (key, label, choices, o = {}) => f(key, label, 'multi', { choices, ...o });
const link = (key, label, to, o = {}) => f(key, label, 'link', { to, ...o });
const sec = (label, o = {}) => ({ section: label, ...o });
// A section whose heading carries a tick box (as in the old software's Add Donor page): its fields show
// only while the box is ticked, and are emptied on save when it is not. The box is saved as `key` (true/false).
const togSec = (key, label, fields, o = {}) => [sec(label, { toggle: key, ...o }), f(key, label, 'check', { toggle: true }), ...fields.map(x => x.show ? x : { ...x, show: [key, 'Yes'] })];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const PROFESSIONS = ['AC repair technician', 'Accountant', 'Agriculture', 'Agriculture machinery handling', 'Anganwadi worker', 'Animal husbandry', 'Arrack and liquor production', 'Bangle manufacturing', 'Beads making / piercing', 'Beautician', 'Beedi manufacture', 'Bicycle repair', 'Business', 'Car driver', 'Carpentry', 'Carpet weaving', 'Cashew processing', 'Catering', 'Chef / Bawarchi', 'Chikan work', 'Cine service', 'Civil servant', 'Cloth printing', 'Coaching service', 'Coir processing / manufacture', 'Construction worker', 'Doctor', 'Drummer', 'Electrician', 'Engineer', 'Function hall worker', 'Gardening and parks maintenance', 'Garment manufacture', 'GHMC worker', 'Ginning', 'Glassware manufacturing', 'Goldsmith', 'Government contract labourer', 'Hair dressing', 'Heavy vehicle driver', 'Home maker', 'Hotel worker', 'Lab technician', 'Maid', 'Maistry / Mason', 'Mechanic', 'Mehendi artist', 'Mobile repair technician', 'Newspaper hawker', 'Nurse', 'Nursemaid / Aaya', 'Painter', 'Paper plates manufacturing worker', 'Pharmacist', 'Plumber', 'Political worker', 'Presser / Istriwala', 'Puncture repairer', 'Pushcart / Bandi', 'Retired', 'Rickshaw pulling', 'Safety pin manufacturing worker', 'Service station work', 'Sewage worker', 'Shepherding', 'Shoe shining work / Cobbler', 'Shop and establishment service', 'Small scale industries', 'Snack manufacturing worker', 'Sports shop worker', 'Stone and marble worker', 'Sweet shop worker', 'Tailor', 'Teacher', 'Tutor', 'Vegetable vendor', 'Ward boy at clinic / hospital', 'Web designer', 'Web developer', 'Welding', 'Other'];
// Shown only after the field `key` is answered Yes
const ifYes = key => ({ show: [key, 'Yes'] });
const fix = (key, label, choices) => multi(key, label, choices, { full: true, ...ifYes(key.replace(/Corrections$/, '')) });

window.SCHEMA = {
  // Tones for choice pills. Any choice not listed is shown in the neutral tone.
  tones: {
    done: ['Completed', 'Paid', 'Resolved', 'Active', 'Disbursed', 'Issued', 'Collected', 'Done', 'Registered as Family', 'Yes'],
    progress: ['In Progress', 'Tendered', 'Agreement Signed', 'Converted to Work', 'Pledged', 'Approved', 'Verified', 'Admin Sanctioned', 'Tech Sanctioned'],
    hold: ['On Hold', 'Under Review', 'Under Verification', 'Verifying', 'Follow-up Needed', 'On Leave', 'Lapsed', 'Medium'],
    late: ['Cancelled', 'Rejected', 'Blacklisted', 'Not Eligible', 'Not Interested', 'High', 'No']
  },

  // The one tab at the top of the left menu; Home, Dashboard and every group below open inside it.
  menuRoot: 'Mohalla Development',
  // Other apps shown as their own main tab below it, opened inside this app at #p/<id>. Each keeps its own sign-in and data.
  apps: [
    { id: 'survey', label: 'Telangana Survey', url: 'https://telangana-survey.web.app' }
  ],
  // Menu groups, in order. Each module id must appear in `modules` below.
  // A group lists modules (`items`) and, after them, pages that aren't modules (`pages`, keys of PAGES in src/app.html).
  menu: [
    { label: 'Welfare', items: ['families', 'beneficiaries', 'applications', 'referrals'] },
    { label: 'Development', items: ['works', 'progressUpdates', 'bills', 'citizenRequests', 'mohallas', 'contractors'] },
    { label: 'Fundraising', items: ['donors', 'donorVisits', 'projects'], pages: ['visits/manage', 'visits/mine', 'visits/collection'] },
    { label: 'Accounts', items: ['receipts', 'vouchers', 'contra', 'vendors'], pages: ['acc/daybook', 'acc/ledger', 'acc/cash'] },
    { label: 'Team', items: ['tasks', 'employees'], pages: ['my/tasks'] },
    { label: 'Reports', items: [], pages: ['data', 'reports', 'export', 'import'] }
  ],


  modules: {
    mohallas: {
      label: 'Mohallas', one: 'Mohalla', title: 'name', list: ['name', 'wardNo', 'ulbOrMandal', 'district', 'type', 'population', 'households'],
      filters: ['district', 'type', 'wardNo', 'assemblyConstituency'],
      fields: [
        f('name', 'Name', 'text', { req: true }), sel('wardNo', 'Ward No', [], { master: 'wardNo' }), f('ulbOrMandal', 'ULB or Mandal'),
        sel('district', 'District', DISTRICTS, { master: 'district' }), sel('zone', 'Zone', [], { master: 'zone' }), sel('assemblyConstituency', 'Assembly Constituency', [], { master: 'assemblyConstituency' }),
        sel('type', 'Type', ['Urban Slum', 'Colony', 'Basti', 'Village Habitation']),
        f('population', 'Population', 'num'), f('households', 'Households', 'num'), f('location', 'Location', 'text', { full: true })
      ]
    },
    contractors: {
      label: 'Contractors', one: 'Contractor', title: 'firmName', list: ['firmName', 'contactPerson', 'phone', 'registrationClass', 'status'],
      filters: ['registrationClass', 'status'],
      fields: [
        f('firmName', 'Firm Name', 'text', { req: true }), f('contactPerson', 'Contact Person'), f('phone', 'Phone', 'phone'), f('email', 'Email', 'email'),
        sel('registrationClass', 'Registration Class', ['Special Class', 'Class I', 'Class II', 'Class III', 'Class IV', 'Class V']),
        f('gstin', 'GSTIN'), sel('status', 'Status', ['Active', 'Blacklisted'])
      ]
    },
    works: {
      label: 'Works', one: 'Work', title: 'workName', list: ['workId', 'workName', 'mohalla', 'category', 'status', 'progress', 'sanctionedAmount', 'targetDate'],
      filters: ['status', 'category', 'scheme', 'financialYear', 'mohalla'], progressKey: 'progress', dueKey: 'targetDate',
      openWhen: ['Proposed', 'Admin Sanctioned', 'Tech Sanctioned', 'Tendered', 'Agreement Signed', 'In Progress', 'On Hold'],
      fields: [
        sec('Work'),
        f('workName', 'Work Name', 'text', { req: true, full: true }), f('workId', 'Work ID'), link('mohalla', 'Mohalla', 'mohallas'),
        sel('category', 'Category', ['CC Road', 'BT Road', 'Storm Water Drain', 'Underground Drainage', 'Water Supply Line', 'Street Lights', 'Community Hall', 'Park / Open Gym', 'Public Toilet', 'School / Anganwadi Repair', 'Other']),
        sel('scheme', 'Scheme', ['15th Finance Commission', 'State Finance Commission', 'TUFIDC', 'MLA CDF', 'MP LADS', 'SC Sub-Plan', 'ST Sub-Plan', 'Minority Welfare', 'General Funds', 'Other']),
        sel('financialYear', 'Financial Year', FIN_YEARS, { master: 'financialYear' }),
        sel('status', 'Status', ['Proposed', 'Admin Sanctioned', 'Tech Sanctioned', 'Tendered', 'Agreement Signed', 'In Progress', 'On Hold', 'Completed', 'Cancelled']),
        sel('priority', 'Priority', PRIORITY), f('progress', 'Progress', 'pct'),
        link('engineer', 'Engineer', 'members'), link('contractor', 'Contractor', 'contractors'),
        f('location', 'Location'), f('description', 'Description', 'long', { full: true }),
        sec('Money'),
        f('estimatedCost', 'Estimated Cost', 'money'), f('sanctionedAmount', 'Sanctioned Amount', 'money'), f('expenditure', 'Expenditure', 'money'),
        sec('Sanctions and agreement'),
        f('asNumber', 'AS Number'), f('asDate', 'AS Date', 'date'), f('tsNumber', 'TS Number'), f('tsDate', 'TS Date', 'date'),
        f('tenderId', 'Tender ID'), f('agreementNumber', 'Agreement Number'), f('agreementDate', 'Agreement Date', 'date'),
        sec('Dates'),
        f('startDate', 'Start Date', 'date'), f('targetDate', 'Target Date', 'date'), f('completionDate', 'Completion Date', 'date'),
        sec('Files'),
        f('photos', 'Photos', 'files', { full: true }), f('documents', 'Documents', 'files', { full: true })
      ]
    },
    progressUpdates: {
      label: 'Progress Updates', one: 'Progress Update', title: 'summary', list: ['updateDate', 'work', 'summary', 'stage', 'progress', 'reportedBy'],
      filters: ['stage', 'work'], sort: ['updateDate', 'desc'],
      fields: [
        f('summary', 'Summary', 'text', { req: true, full: true }), link('work', 'Work', 'works'), f('updateDate', 'Update Date', 'date', { today: true }),
        sel('stage', 'Stage', ['Not Started', 'Earthwork', 'Foundation / Base', 'Main Work', 'Finishing', 'Completed']),
        f('progress', 'Progress', 'pct'), link('reportedBy', 'Reported By', 'members', { me: true }),
        f('remarks', 'Remarks', 'long', { full: true }), f('photos', 'Photos', 'files', { full: true })
      ]
    },
    bills: {
      label: 'Bills', one: 'Bill', title: 'billNo', list: ['billNo', 'work', 'billType', 'netAmount', 'status', 'submittedDate'],
      filters: ['status', 'billType', 'work'], sum: ['grossAmount', 'netAmount'],
      fields: [
        f('billNo', 'Bill No', 'text', { req: true }), link('work', 'Work', 'works'), sel('billType', 'Bill Type', ['Running Bill', 'Final Bill']),
        f('mbReference', 'MB Reference'), f('grossAmount', 'Gross Amount', 'money'), f('deductions', 'Deductions', 'money'), f('netAmount', 'Net Amount', 'money', { calc: ['grossAmount', 'deductions'] }),
        sel('status', 'Status', ['Submitted', 'Verified', 'Paid', 'Rejected']),
        f('submittedDate', 'Submitted Date', 'date'), f('paidDate', 'Paid Date', 'date'), f('paymentReference', 'Payment Reference')
      ]
    },
    citizenRequests: {
      label: 'Citizen Requests', one: 'Citizen Request', title: 'title', list: ['title', 'mohalla', 'category', 'citizenName', 'source', 'status'],
      filters: ['status', 'category', 'source', 'mohalla'],
      fields: [
        f('title', 'Title', 'text', { req: true, full: true }), link('mohalla', 'Mohalla', 'mohallas'),
        sel('category', 'Category', ['Roads', 'Drainage', 'Water Supply', 'Street Lights', 'Sanitation', 'Community Facility', 'Other']),
        f('citizenName', 'Citizen Name'), f('citizenPhone', 'Citizen Phone', 'phone'),
        sel('source', 'Source', ['Ward Sabha', 'Praja Vani', 'MLA Office', 'Walk-in', 'Phone']),
        sel('status', 'Status', ['New', 'Under Review', 'Converted to Work', 'Resolved', 'Rejected']), link('linkedWork', 'Linked Work', 'works'),
        f('description', 'Description', 'long', { full: true }), f('reason', 'Reason', 'long', { full: true }), f('photo', 'Photo', 'files', { full: true })
      ]
    },
    families: {
      label: 'Families', one: 'Family', title: 'headOfFamily', idPrefix: 'FAM', list: ['familyId', 'headOfFamily', 'phone', 'houseNo', 'areaCode', 'mohalla', 'members', 'monthlyIncome', 'status'],
      filters: ['status', 'category', 'mohalla', 'areaCode', 'division', 'wardNo', 'rationCardHeld', 'rationCard'],
      fields: [
        sec('Family'),
        f('familyId', 'Family ID', 'auto'), f('headOfFamily', 'Head of Family', 'text', { req: true }), link('mohalla', 'Mohalla', 'mohallas'),
        f('phone', 'Phone', 'phone'), f('whatsAppOnMobile', 'WhatsApp on Mobile', 'check'),
        f('members', 'Members', 'num'), f('monthlyIncome', 'Monthly Income', 'money'),
        sel('category', 'Category', ['Widow-headed', 'Person with Disability', 'Elderly', 'Orphan Care', 'Daily Wage / BPL']),
        sel('status', 'Status', ['Active', 'Under Verification', 'Inactive']), link('surveyedBy', 'Surveyed By', 'employees'),
        sec('Address'),
        // Choosing the Area fills in Division, Sub-Division, constituencies, Ward, District and State from the Master details (areaFill in src/app.html)
        sel('areaCode', 'Area', [], { master: 'areaCode' }),
        sel('division', 'Division', [], { master: 'division' }), sel('subDivision', 'Sub-Division', [], { master: 'subDivision', parentKey: 'division' }),
        sel('mpConstituency', 'MP Constituency', MP, { master: 'mpConstituency' }), sel('assemblyConstituency', 'Assembly Constituency', [], { master: 'assemblyConstituency' }),
        sel('wardNo', 'Ward No', [], { master: 'wardNo' }), sel('country', 'Country', [], { master: 'country', def: 'India' }), sel('state', 'State', [], { master: 'state', parentKey: 'country', def: 'Telangana' }),
        sel('districtOrCity', 'District or City', DISTRICTS, { master: 'district', parentKey: 'state' }), f('houseNo', 'House No'), f('pinCode', 'Pin Code'), f('address', 'Address', 'long', { full: true }),
        f('googleMapLocation', 'Google Map Location', 'url', { full: true }),
        sec('House and amenities'),
        sel('residentType', 'Resident Type', ['Own House', 'Rented', 'Lease', 'Free', 'Living with Relatives', 'Government Quarters', 'Other']),
        f('rentAmount', 'Rented or Lease Amount', 'money', { show: ['residentType', ['Rented', 'Lease']] }),
        sel('houseType', 'House Type', ['RCC', 'Sheet', 'Pucca', 'Semi-Pucca', 'Kutcha', 'Hut / Temporary', 'Apartment']),
        sel('electricity', 'Electricity', YN), f('avgElectricityBill', 'Average Electricity Bill', 'money', ifYes('electricity')),
        sel('waterConnection', 'Water Connection', YN, { def: 'No', row: true }), sel('waterConnectionType', 'Water Connection Type', ['Public', 'Own'], ifYes('waterConnection')),
        sel('toilet', 'Toilet', YN, { def: 'No', row: true }), sel('toiletType', 'Toilet Type', ['Common', 'Separate'], ifYes('toilet')),
        sel('cookingFuel', 'Gas', ['LPG Gas', 'Other Fuel (wood, kerosene)'], { radio: true, labels: { 'LPG Gas': 'Gas', 'Other Fuel (wood, kerosene)': 'Fuel' } }),
        sel('gasType', 'Gas Type', ['HP Gas', 'Bharat Gas', 'Indane'], { show: ['cookingFuel', 'LPG Gas'] }),
        sel('fuelType', 'Fuel Type', ['Coal', 'Kerosene', 'Wood'], { show: ['cookingFuel', 'Other Fuel (wood, kerosene)'] }),
        sel('rationCardHeld', 'Ration Card', YN, { row: true }), sel('rationCard', 'Ration Card Type', ['Food Security Card', 'Antyodaya (AAY)', 'None'], ifYes('rationCardHeld')),
        multi('rationCardChanges', 'Ration Card Corrections', ['Address Update', 'New Member Inclusion', 'Member Name Deletion', 'Change of Shop', 'Circle/Division Correction (If Mistake)'], { full: true, ...ifYes('rationCardHeld') }),
        f('notes', 'Remarks', 'long', { full: true })
      ]
    },
    beneficiaries: {
      label: 'Beneficiaries', one: 'Beneficiary', title: 'name', idPrefix: 'BEN', dateFilter: true, list: ['beneficiaryId', 'name', 'family', 'beneficiaryType', 'gender', 'age', 'educationStatus', 'schoolClassLevel'],
      filters: ['family', 'beneficiaryType', 'gender', 'classification', 'educationStatus', 'workType'],
      fields: [
        sec('Personal'),
        link('family', 'Family', 'families', { hideIfSet: true }), f('beneficiaryId', 'Beneficiary ID', 'auto'), f('name', 'Name', 'text', { req: true }),
        sel('beneficiaryType', 'Beneficiary Type', ['Head of the Family', 'Family Member'], { radio: true }), sel('gender', 'Gender', ['Male', 'Female', 'Other']),
        f('mobileNo', 'Mobile No', 'phone'), f('whatsAppOnMobile', 'WhatsApp on Mobile', 'check'),
        f('age', 'Age', 'num', { noForm: true }), f('dateOfBirth', 'Date of Birth', 'date'), f('dobIsApproximate', 'DOB Is Approximate', 'check'),
        sel('maritalStatus', 'Marital Status', ['Single', 'Married', 'Widowed', 'Divorced', 'Separated']),
        multi('languagesKnown', 'Languages Known', ['Urdu', 'Telugu', 'Hindi', 'English', 'Arabic', 'Assamese', 'Bengali', 'Bodo', 'Dogri', 'Gujarati', 'Kannada', 'Kashmiri', 'Konkani', 'Maithili', 'Malayalam', 'Manipuri', 'Marathi', 'Nepali', 'Odia', 'Punjabi', 'Sanskrit', 'Santali', 'Sindhi', 'Tamil', 'Other'], { dropdown: true }), sel('classification', 'Classification', [], { master: 'classification' }),
        sel('religion', 'Religion', ['Hindu', 'Muslim', 'Christian', 'Sikh', 'Buddhist', 'Jain', 'Other']),
        sel('bloodGroup', 'Blood Group', ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Not Known']), f('bloodDonor', 'Blood Donor', 'check'),
        f('nearestPlaceOfWorship', 'Nearest Place of Worship', 'long', { full: true }), f('profilePicture', 'Profile Picture', 'files', { full: true, one: true }),
        f('oldReferenceNo', 'Old Reference No'), link('surveyedBy', 'Surveyed By', 'employees'),
        sec('Education and work'),
        sel('educationStatus', 'Education Status', ['Illiterate', 'Primary (1-5)', 'Upper Primary (6-8)', 'SSC (10th)', 'Intermediate (12th)', 'Diploma / ITI', 'Graduate', 'Post Graduate']),
        sel('schoolClassLevel', 'School Class Level', ['Not in School', 'Nursery', 'LKG', 'UKG', 'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Intermediate 1st Year', 'Intermediate 2nd Year', 'Degree', 'Other']),
        f('illiterateReason', 'Illiterate Reason', 'long', { full: true }),
        // Same Profession list as donors (Settings → Master → Profession); picking Other asks for the profession in words
        sel('profession', 'Profession', PROFESSIONS, { master: 'profession' }), f('professionOther', 'Other Profession', 'text', { show: ['profession', 'Other'] }), f('designation', 'Designation'), f('skills', 'Skills'), multi('technicalSkills', 'Technical Skills', [], { master: 'technicalSkill', dropdown: true }), f('searchingForAJob', 'Searching for a Job', 'check'),
        sel('workType', 'Work Type', ['Self Employed', 'Employed', 'Unemployed', 'Home Maker', 'Student', 'Retired Govt. Employee', 'NA']),
        sec('Documents'),
        sel('aadhaarCard', 'Aadhaar Card', YNA), f('aadhaarNo', 'Aadhaar No', 'text', ifYes('aadhaarCard')),
        fix('aadhaarCardCorrections', 'Aadhaar Card Corrections', ['Name', 'Father / Husband Name', 'Date of Birth', 'Address', 'Bio Metric Update', 'Mobile Number Update', 'Gender']),
        sel('inRationCard', 'In Ration Card', ['Yes', 'Have to Add', 'NA']),
        multi('rationCardCorrections', 'Ration Card Corrections', ['Name', 'Father Name', 'Mother Name', 'Date of Birth'], { full: true, ...ifYes('inRationCard') }),
        sel('birthCertificate', 'Birth Certificate', YN), fix('birthCertificateCorrections', 'Birth Certificate Corrections', ['Name', "Father's Name", "Mother's Name", 'Date of Birth', 'Gender', 'Birth Place']),
        sel('passport', 'Passport', YN), fix('passportCorrections', 'Passport Corrections', ['Name', 'Father Name', 'Mother Name', 'Spouse Name', 'Date of Birth', 'Address Update', 'ECR / ECNR']),
        sel('bankDetails', 'Bank Details', YN),
        sel('bankAccountType', 'Bank A/C Type', ['Savings', 'Current', 'Jan Dhan (PMJDY)', 'Salary', 'Joint', 'Other'], ifYes('bankDetails')),
        fix('bankDetailsCorrections', 'Bank Details Corrections', ['Name', "Father / Husband's Name", 'Change Photo (if required)', 'Address Update', 'Change of Nominee', 'Change of Mobile Number']),
        sel('voterId', 'Voter ID', YNA), fix('voterIdCorrections', 'Voter ID Corrections', ['Name', 'Father / Husband Name', 'Date of Birth', 'Change of Address', 'Gender']),
        sel('panCard', 'PAN Card', YNA), sel('drivingLicense', 'Driving License', YNA),
        fix('drivingLicenseCorrections', 'Driving License Corrections', ['Name', 'Father Name', 'Date of Birth', 'Address']),
        sec('SIR voter list'),
        sel('inSir2002VoterList', 'In SIR 2002 Voter List', YN), sel('sirRelationship', 'SIR Relationship', ['Self', 'Father', 'Mother', 'Husband', 'Wife', 'Grandparent', 'Other']),
        f('nameOfTheRelative', 'Name of the Relative'), f('voterEpicNo', 'Voter EPIC No'),
        ...[['sir1PensionPaymentOrder', 'SIR 1 Pension Payment Order'], ['sir2GovtIdBefore1987', 'SIR 2 Govt ID before 1.7.1987'],
          ['sir3BirthCertificate', 'SIR 3 Birth Certificate'], ['sir4Passport', 'SIR 4 Passport'], ['sir5ClassXCertificate', 'SIR 5 Class X Certificate'],
          ['sir6PermanentResidenceCertificate', 'SIR 6 Permanent Residence Certificate'], ['sir7CasteCertificate', 'SIR 7 Caste Certificate'],
          ['sir8NrcCertificate', 'SIR 8 NRC Certificate'], ['sir9FamilyRegister', 'SIR 9 Family Register'],
          ['sir10LandOrHouseAllotment', 'SIR 10 Land or House Allotment by Govt'], ['sir11ForestRightCertificate', 'SIR 11 Forest Right Certificate'],
          ['sir12AadhaarCard', 'SIR 12 Aadhaar Card']].flatMap(([k, l]) => [sel(k, l, YN), sel(k + 'Corrections', l + ': Corrections', YN, ifYes(k))]),
        // The old single list, before each SIR document had its own Corrections answer. Kept for records that use it.
        multi('sirDocumentsNeedingCorrection', 'SIR Documents Needing Correction (old list)', ['Pension Payment Order', 'Govt ID before 1.7.1987', 'Birth Certificate', 'Passport', 'Class X Certificate', 'Permanent Residence Certificate', 'Caste Certificate', 'NRC Certificate', 'Family Register', 'Land or House Allotment', 'Forest Right Certificate', 'Aadhaar Card'], { full: true, legacy: true }),
        sec('Health'),
        sel('anyHealthIssues', 'Any Health Issues', YN), f('healthIssues', 'Health Issues', 'text', ifYes('anyHealthIssues')), f('healthRemark', 'Health Remark', 'long', { full: true, ...ifYes('anyHealthIssues') }),
        sel('takingMedicinesAsPrescribed', 'Taking Medicines as Prescribed', YN, ifYes('anyHealthIssues')), f('monthlyMedicalExpense', 'Monthly Medical Expense', 'money', ifYes('anyHealthIssues')),
        sec('Disability'),
        sel('disabled', 'Disabled', YN), sel('disabilityType', 'Disability Type', ['Locomotor', 'Visual', 'Hearing and Speech', 'Intellectual', 'Mental Illness', 'Multiple', 'Other'], ifYes('disabled')),
        f('disabilityPercentage', 'Disability Percentage', 'num', ifYes('disabled')), sel('disabledCertificate', 'Disabled Certificate', YN, ifYes('disabled')), sel('disabilityPension', 'Disability Pension', YN, ifYes('disabled')),
        f('disabilityRemarks', 'Disability Remarks', 'long', { full: true, ...ifYes('disabled') }),
        sec('Other questions'),
        f('otherAnswers', 'Other Questions', 'questions', { full: true }),
        sec('Volunteering and remarks'),
        sel('interestedToVolunteer', 'Interested to Volunteer', YN), f('aboutActivity', 'About Activity', 'long', { full: true, ...ifYes('interestedToVolunteer') }), f('remarks', 'Remarks', 'long', { full: true })
      ]
    },
    applications: {
      // Laid out like the old software's Add Application page. Older keys (title, aidType, amountRequested,
      // amountApproved, status...) are kept as they were; title is now only shown on older records that have one.
      label: 'Applications', one: 'Application', title: 'applicantName', altTitle: 'title', idPrefix: 'APP',
      list: ['applicationId', 'applicantName', 'beneficiary', 'fund', 'problem', 'mobileNo', 'aidStatus', 'amountRequested', 'amountApproved', 'status'],
      filters: ['fund', 'aidStatus', 'aidType', 'ngo', 'family'], sum: ['amountRequested', 'amountApproved'],
      // Status tabs above the list, named as in the old software
      tabs: { key: 'status', items: [['New Application', 'Submitted'], ['Pending Application', 'Under Verification'], ['Active Application', 'Approved'], ['Previous Application', 'Disbursed'], ['Rejected Application', 'Rejected']] },
      fields: [
        sec('Personal Details'),
        // Picking the beneficiary fills in the name, date of birth, mobile and address from their records (appPreset in src/app.html)
        link('beneficiary', 'Beneficiary', 'beneficiaries'), f('applicantName', 'Name', 'text', { req: true }), f('applicationId', 'Application ID', 'auto'),
        // Date of Birth is asked, as on the beneficiary form; Age is worked out from it
        f('age', 'Age', 'num', { noForm: true }), f('dateOfBirth', 'Date of Birth', 'date'),
        f('mobileNo', 'Mobile No.', 'phone', { wa: 'whatsAppOnMobile' }), f('whatsAppOnMobile', 'WhatsApp on Mobile No.', 'check', { inline: true }),
        link('family', 'Family', 'families'), f('title', 'Title', 'text', { full: true, legacy: true }),
        f('problem', 'Problem', 'long', { full: true }),
        sel('ngo', 'NGO', [], { master: 'ngo' }), sel('fund', 'Fund', [], { master: 'fund' }),
        sel('aidStatus', 'Aid or Pension', ['Aid', 'Pension'], { radio: true }),
        sel('aidType', 'Aid Type', ['Education', 'Medical', 'Ration Kit', 'Housing Repair', 'Livelihood', 'Marriage Support', 'Other']),
        f('appliedDate', 'Applied Date', 'date', { today: true }),
        f('photo', 'Photo', 'files', { full: true, one: true }),
        // "More Details +": these sections start folded away on the form, as in the old software
        sec('Monetary Assistance Details', { more: true }),
        f('income', 'Income', 'money'), f('estimatedExpenditure', 'Estimated Expenditure', 'money'), f('amountRequested', 'Requested Amount', 'money'),
        sec('Bank Details', { more: true }),
        f('accountNo', 'Account No.'), f('bankName', 'Bank Name'), f('branchName', 'Branch Name'), f('ifscCode', 'IFSC Code'),
        sec('Contact Details', { more: true }),
        sel('country', 'Country', [], { master: 'country', def: 'India' }), sel('state', 'State', [], { master: 'state', parentKey: 'country', def: 'Telangana' }),
        sel('districtOrCity', 'District/City', DISTRICTS, { master: 'district', parentKey: 'state' }), f('pinCode', 'Pin Code'),
        f('address', 'Address', 'long', { full: true }), f('googleMapLocation', 'Google Map Location', 'url', { full: true }),
        ...togSec('sponsorAvailable', 'Sponsor Available', [link('sponsor', 'Sponsor', 'donors'), f('sponsorAmount', 'Sponsorship Amount', 'money')], { more: true }),
        sec('Approval'),
        sel('status', 'Status', ['Submitted', 'Under Verification', 'Approved', 'Disbursed', 'Rejected'], { def: 'Submitted' }),
        sel('pendingDocuments', 'Pending Documents', YN), f('amountApproved', 'Sanction Amount', 'money'),
        link('verifiedBy', 'Verified By', 'employees'), sel('verificationCategory', 'Verification Category', [], { master: 'verificationCategory' }), link('referral', 'Referral', 'referrals'),
        sec('Remarks'),
        f('remarks', 'Remarks', 'long', { full: true }), f('otherApplicationIds', 'Other Application Ids', 'long', { full: true }),
        f('documents', 'Documents', 'files', { full: true })
      ]
    },
    referrals: {
      label: 'Referrals', one: 'Referral', title: 'personName', list: ['personName', 'phone', 'mohalla', 'need', 'referredBy', 'status'],
      filters: ['status', 'need', 'referrerType', 'mohalla'],
      fields: [
        f('personName', 'Person Name', 'text', { req: true }), f('phone', 'Phone', 'phone'), link('mohalla', 'Mohalla', 'mohallas'),
        sel('need', 'Need', ['Medical', 'Education', 'Ration', 'Housing', 'Livelihood', 'Other']),
        f('referredBy', 'Referred By'), sel('referrerType', 'Referrer Type', ['Donor', 'Volunteer', 'Corporator / Sarpanch', 'Staff', 'Walk-in']),
        f('referredDate', 'Referred Date', 'date', { today: true }),
        sel('status', 'Status', ['New', 'Verifying', 'Registered as Family', 'Not Eligible']), link('family', 'Family', 'families'),
        f('notes', 'Notes', 'long', { full: true })
      ]
    },
    donors: {
      label: 'Donors', one: 'Donor', title: 'donorName', list: ['donorName', 'donorType', 'phone', 'city', 'relationshipManager', 'status'],
      filters: ['status', 'donorType', 'relationshipManager', 'zone'],
      // Laid out like the old software's Add Donor page. Older keys (phone, city, pan, address, notes,
      // relationshipManager, zone, status) are kept as they were, with new labels.
      fields: [
        sec('Personal Details'),
        f('donorName', 'Name', 'text', { req: true }), f('phone', 'Mobile No.', 'phone', { req: true, wa: 'phoneWhatsApp' }), f('phoneWhatsApp', 'WhatsApp on Mobile No.', 'check', { inline: true }),
        f('age', 'Age', 'num'),
        sel('gender', 'Gender', ['Male', 'Female', 'Other']), sel('religion', 'Religion', ['Islam', 'Hinduism', 'Christianity', 'Sikhism', 'Buddhism', 'Jainism', 'Jewish', 'Atheism', 'Other'], { def: 'Islam' }),
        sel('profession', 'Profession', PROFESSIONS, { master: 'profession' }), f('designation', 'Designation'),
        sel('donorType', 'Donor Type', DONOR_TYPES, { master: 'donorType' }),
        f('mobile2', 'Mobile No. 2', 'phone', { wa: 'mobile2WhatsApp' }), f('mobile2WhatsApp', 'WhatsApp on Mobile No. 2', 'check', { inline: true }),
        f('mobile3', 'Mobile No. 3', 'phone', { wa: 'mobile3WhatsApp' }), f('mobile3WhatsApp', 'WhatsApp on Mobile No. 3', 'check', { inline: true }),
        f('mobile4', 'Mobile No. 4', 'phone', { wa: 'mobile4WhatsApp' }), f('mobile4WhatsApp', 'WhatsApp on Mobile No. 4', 'check', { inline: true }),
        f('address', 'Address', 'long', { full: true }),
        sel('country', 'Country', [], { master: 'country', def: 'India' }), sel('state', 'State', [], { master: 'state', parentKey: 'country', def: 'Telangana' }),
        sel('city', 'District/City', DISTRICTS, { master: 'district', parentKey: 'state' }), f('email', 'Email Address', 'email'),
        f('pinCode', 'Pincode'), f('googleMapLocation', 'Google Map Location', 'url'),
        sel('status', 'Status', ['Prospect', 'Active', 'Lapsed']),
        sec('ID Proof Details'),
        f('panVerified', 'Verify PAN', 'check'), f('pan', 'PAN'),
        sel('idProofType', 'Id Proof Type', ['Aadhaar Card', 'Passport', 'Driving License', 'Voter Id']), f('idProofNumber', 'Id Proof Number'),
        f('idProofDocument', 'Id Proof Document', 'files', { full: true }),
        ...togSec('amountDonation', 'Amount Donation', [
          sel('donationTerm', 'Donation Term', ['1 month', '2 month', '3 month', '6 month', '1 year'], { radio: true }),
          sel('collectionMode', 'Collection Mode', ['As Per Week', 'As Per Date'], { radio: true }),
          multi('collectionWeekdays', 'Collection Days', WEEKDAYS, { show: ['collectionMode', 'As Per Week'] }),
          multi('collectionDates', 'Collection Dates', Array.from({ length: 31 }, (_, i) => String(i + 1)), { full: true, show: ['collectionMode', 'As Per Date'] }),
          sel('wantDonationBox', 'Want a donation box', YN, { row: true }),
          f('donationBoxes', 'Donation Boxes', 'rows', { full: true, show: ['wantDonationBox', 'Yes'], cols: [f('boxNumber', 'Box Number'), f('remarks', 'Remarks')], addLabel: '+ Add box' }),
          sel('collectionType', 'Collection Type', ['Pickup at Location', 'Pay Online'], { radio: true, row: true }),
          f('preferredTime', 'Preferred Time (if any)', 'time', { show: ['collectionType', 'Pickup at Location'] })
        ]),
        ...togSec('bloodDonation', 'Blood Donation', [
          f('healthStatus', 'Health Status'), sel('bloodGroup', 'Blood Group', ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']),
          multi('bloodCollectionDays', 'Collection Days', WEEKDAYS), f('bloodCollectionTime', 'Collection Time', 'time')
        ]),
        ...togSec('loanAccountHolder', 'Loan Account Holder', [
          f('eligibleForLoan', 'Eligible for Loan', 'check'), f('eligibleForMedicalSponsorship', 'Eligible for Medical Sponsorship', 'check')
        ]),
        ...togSec('notifications', 'Notifications', [
          multi('receiveNotifications', 'Receive Notifications', ['Call', 'SMS', 'Email']), multi('whatsappNotification', 'WhatsApp Notification', ['Group', 'Personalized'])
        ]),
        ...togSec('monthlyMagazine', 'Monthly Magazine', [
          multi('magazineCopy', 'Monthly Magazine', ['Soft Copy Email', 'Hard Copy (Address)'])
        ]),
        ...togSec('volunteer', 'Interested to be a Volunteer?', [
          multi('volunteerAvailability', 'Volunteer Availability', ['Week Days', 'Week Ends']), multi('volunteerType', 'Volunteer Type', ['Professional Work', 'Field Work'])
        ]),
        ...togSec('assignExecutive', 'Assign Executive', [
          link('relationshipManager', 'Assignee', 'employees', { empInfo: true }), sel('zone', 'Zone', [], { master: 'zone' })
        ]),
        sec('Remarks'),
        f('notes', 'Remarks', 'long', { full: true })
      ]
    },
    donorVisits: {
      label: 'Donor Visits', one: 'Donor Visit', title: 'purpose', list: ['visitDate', 'donor', 'purpose', 'visitedBy', 'outcome', 'pledgedAmount', 'nextFollowUp'],
      filters: ['outcome', 'donor', 'visitedBy'], sort: ['visitDate', 'desc'], sum: ['pledgedAmount'],
      fields: [
        f('purpose', 'Purpose', 'text', { req: true, full: true }), link('donor', 'Donor', 'donors'), f('visitDate', 'Visit Date', 'date', { today: true }),
        link('visitedBy', 'Visited By', 'employees'), sel('outcome', 'Outcome', FOLLOW_UP, { master: 'followUpStatus' }),
        f('pledgedAmount', 'Pledged Amount', 'money'), f('nextFollowUp', 'Next Follow-up', 'date'),
        sel('dateChangeReason', 'Date Change Reason', [], { master: 'donorDateChange' }), f('movedFrom', 'Moved From Date', 'date', { legacy: true }), sel('rejectReason', 'Reject Reason', [], { master: 'donorReject' }), f('notes', 'Notes', 'long', { full: true })
      ]
    },
    receipts: {
      label: 'Receipts', one: 'Receipt', title: 'receiptNo', list: ['receiptNo', 'receiptDate', 'donor', 'receiptType', 'amount', 'paymentMode', 'status'],
      filters: ['status', 'receiptType', 'paymentMode', 'donor'], sort: ['receiptDate', 'desc'], sum: ['amount'], finance: true,
      fields: [
        f('receiptNo', 'Receipt No', 'text', { req: true }), link('donor', 'Donor', 'donors'), f('receiptDate', 'Receipt Date', 'date', { today: true }),
        sel('receiptType', 'Receipt Type', RECEIPT_TYPES, { master: 'receiptType' }),
        f('amount', 'Amount', 'money'), sel('paymentMode', 'Payment Mode', PAY, { master: 'paymentType' }), f('paymentReference', 'Payment Reference'),
        sel('fund', 'Fund', [], { master: 'fund' }), sel('bankBranch', 'Bank Branch', [], { master: 'bankBranch' }), sel('financialYear', 'Financial Year', FIN_YEARS, { master: 'financialYear' }),
        link('project', 'Project', 'works'), link('sponsorProject', 'Sponsorship Project', 'projects'), link('collectedBy', 'Collected By', 'employees'), f('receipt80G', '80G Receipt', 'check'),
        sel('status', 'Status', ['Issued', 'Cancelled']),
        sec('Qurbani'),
        sel('qurbaniAnimal', 'Qurbani Animal', ['Goat', 'Sheep', 'Large Animal Share']), f('qurbaniShares', 'Qurbani Shares', 'num'), sel('qurbaniArea', 'Qurbani Area', [], { master: 'qurbaniArea' }),
        f('qurbaniNames', 'Qurbani Names', 'long', { full: true })
      ]
    },
    vouchers: {
      label: 'Vouchers', one: 'Voucher', title: 'voucherNo', list: ['voucherNo', 'voucherDate', 'payee', 'expenseHead', 'amount', 'paymentMode', 'status'],
      filters: ['status', 'expenseHead', 'paymentMode'], sort: ['voucherDate', 'desc'], sum: ['amount'], finance: true,
      fields: [
        f('voucherNo', 'Voucher No', 'text', { req: true }), f('voucherDate', 'Voucher Date', 'date', { today: true }), f('payee', 'Payee'),
        sel('expenseHead', 'Expense Head', ['Project Material', 'Beneficiary Aid', 'Salaries', 'Travel', 'Office and Admin', 'Other']),
        f('amount', 'Amount', 'money'), sel('paymentMode', 'Payment Mode', PAY, { master: 'paymentType' }),
        sel('fund', 'Fund', [], { master: 'fund' }), sel('bankBranch', 'Bank Branch', [], { master: 'bankBranch' }), sel('financialYear', 'Financial Year', FIN_YEARS, { master: 'financialYear' }),
        link('project', 'Project', 'works'), link('application', 'Application', 'applications'), link('vendor', 'Vendor', 'vendors'), link('preparedBy', 'Prepared By', 'employees'),
        sel('status', 'Status', ['Draft', 'Approved', 'Paid', 'Rejected']),
        f('narration', 'Narration', 'long', { full: true }), f('billCopy', 'Bill Copy', 'files', { full: true })
      ]
    },
    // Fundraising projects that donors sponsor (the old software's Projects page). Development works stay in Works.
    projects: {
      label: 'Projects', one: 'Project', title: 'name', list: ['projectId', 'name', 'fund', 'budget', 'unitPrice', 'totalUnits', 'supervisorName', 'status'],
      filters: ['status', 'fund'], sum: ['budget'],
      fields: [
        sec('Project Details'),
        f('name', 'Name', 'text', { req: true }), f('projectId', 'Project ID'), sel('fund', 'Fund', [], { master: 'fund' }),
        f('unitPrice', 'Unit Price', 'money'), f('totalUnits', 'Total Unit', 'num'), f('budget', 'Budget', 'money'),
        sel('status', 'Status', ['Active', 'Previous'], { def: 'Active' }), link('donor', 'Donor', 'donors'),
        f('description', 'Description', 'long', { full: true }), f('accountDetails', 'Account Details', 'long', { full: true }),
        sel('country', 'Country', [], { master: 'country', def: 'India' }), sel('state', 'State', [], { master: 'state', parentKey: 'country', def: 'Telangana' }),
        sel('city', 'District/City', DISTRICTS, { master: 'district', parentKey: 'state' }), f('address', 'Address', 'long', { full: true }),
        f('googleMapLocation', 'Google Map Location', 'url'), f('projectLink', 'Project Link', 'url'), f('paymentLink', 'Manual Payment Gateway Link', 'url'),
        f('photo', 'Project Profile Picture', 'files', { full: true, one: true }),
        sec('Supervisor Details'),
        f('supervisorName', 'Name'), f('supervisorPhone', 'Mobile No.', 'phone'), f('supervisorEmail', 'Email', 'email'),
        sec('Remarks'),
        f('remarks', 'Remarks', 'long', { full: true })
      ]
    },
    // Accounts: the people and firms vouchers pay, and money moved between cash and bank (Contra)
    vendors: {
      label: 'Vendors', one: 'Vendor', title: 'name', list: ['vendorId', 'name', 'serviceType', 'contactPerson', 'phone', 'status'],
      filters: ['status', 'serviceType'], finance: true,
      fields: [
        sec('Vendor Details'),
        f('name', 'Name', 'text', { req: true }), f('vendorId', 'Vendor ID', 'text', { req: true }), f('contactPerson', 'Contact Person Name'), f('serviceType', 'Service Type'),
        sel('status', 'Status', ['Active', 'Inactive'], { def: 'Active' }),
        sec('Contact Details'),
        f('phone', 'Mobile No.', 'phone', { req: true }), f('email', 'Email', 'email'),
        sel('country', 'Country', [], { master: 'country', def: 'India' }), sel('state', 'State', [], { master: 'state', parentKey: 'country', def: 'Telangana' }),
        sel('city', 'District/City', DISTRICTS, { master: 'district', parentKey: 'state' }), f('address', 'Address', 'long', { full: true }),
        f('googleMapLocation', 'Google Map Location', 'url'), f('accountDetails', 'Account Details', 'long', { full: true }), f('gstin', 'GSTN'),
        sec('Remarks'),
        f('remarks', 'Remarks', 'long', { full: true })
      ]
    },
    contra: {
      label: 'Contra', one: 'Contra Entry', title: 'contraNo', list: ['contraNo', 'contraDate', 'contraType', 'amount', 'fromAccount', 'toAccount', 'refNo'],
      filters: ['contraType', 'financialYear'], sort: ['contraDate', 'desc'], sum: ['amount'], finance: true,
      fields: [
        f('contraNo', 'Contra ID', 'text', { req: true }), f('contraDate', 'Date', 'date', { today: true, req: true }),
        sel('contraType', 'Type', ['Deposit', 'Withdrawal', 'A/C to A/C Transfer'], { req: true, radio: true, labels: { Deposit: 'Deposit (cash into bank)', Withdrawal: 'Withdrawal (bank to cash)' } }),
        f('amount', 'Amount', 'money', { req: true }),
        sel('fromAccount', 'From Account', [], { master: 'bankBranch', show: ['contraType', ['Withdrawal', 'A/C to A/C Transfer']] }),
        sel('toAccount', 'Deposited in Account', [], { master: 'bankBranch', show: ['contraType', ['Deposit', 'A/C to A/C Transfer']] }),
        f('refNo', 'Reference Number'), sel('financialYear', 'Financial Year', FIN_YEARS, { master: 'financialYear' }),
        f('notes', 'Notes', 'long', { full: true }), f('attachments', 'Attach files', 'files', { full: true }), f('remarks', 'Remarks', 'long', { full: true })
      ]
    },
    tasks: {
      label: 'Tasks & Events', one: 'Task or Event', title: 'title', list: ['title', 'type', 'assignedTo', 'mohalla', 'dueDate', 'priority', 'status'],
      filters: ['status', 'type', 'priority', 'assignedTo'], sort: ['dueDate', 'asc'], dueKey: 'dueDate', openWhen: ['To Do', 'In Progress'],
      fields: [
        f('title', 'Title', 'text', { req: true, full: true }), sel('type', 'Type', ['Task', 'Meeting', 'Field Visit', 'Distribution Drive', 'Event']),
        link('assignedTo', 'Assigned To', 'employees'), link('mohalla', 'Mohalla', 'mohallas'), f('dueDate', 'Due Date', 'date'),
        sel('priority', 'Priority', PRIORITY), sel('status', 'Status', ['To Do', 'In Progress', 'Done', 'Cancelled']), f('notes', 'Notes', 'long', { full: true })
      ]
    },
    employees: {
      label: 'Employees', one: 'Employee', title: 'name', list: ['name', 'designation', 'department', 'phone', 'joiningDate', 'status'],
      filters: ['department', 'status'],
      fields: [
        f('name', 'Name', 'text', { req: true }), f('designation', 'Designation'),
        sel('department', 'Department', ['Field Operations', 'Fundraising', 'Accounts', 'Engineering', 'Administration']),
        f('phone', 'Phone', 'phone'), f('email', 'Email', 'email'), f('joiningDate', 'Joining Date', 'date'),
        sel('status', 'Status', ['Active', 'On Leave', 'Inactive']), f('photo', 'Photo', 'files', { full: true, one: true })
      ]
    }
  },

  // Settings → Master: lists an Admin edits, used by every field that names the list as `master`.
  // `cols` are extra details kept for each option (like the old software's extra columns), saved in
  // the same bag under `_details[<list key>]` as [{ name, ...cols, createdBy, createdAt, updatedBy, updatedAt }].
  // Options switched off (Active) are listed in `_off[<list key>]`: kept on old records, not offered for new ones.
  // State belongs to a Country and District/City to a State (`parent`); their defaults are keyed by
  // the parent. Saved lists are kept in settings/main `masters`, keyed by id (or `state:India`).
  // Never change an id once live data uses it.
  masters: [
    { id: 'country', label: 'Country', defaults: ['India'] },
    { id: 'state', label: 'State', parent: 'country', defaults: { India: ['Telangana'] } },
    { id: 'district', label: 'District/City', parent: 'state', defaults: { Telangana: DISTRICTS } },
    { id: 'logo', label: 'Upload Logo', kind: 'logo' },
    { id: 'bankBranch', label: 'Bank Branch', defaults: [], cols: [f('bank', 'Bank Name'), f('accountNo', 'Account No'), f('ifsc', 'IFSC Code'), f('openingBalance', 'Bank Opening Balance', 'money')] },
    { id: 'ngo', label: 'NGO', about: 'NGOs an application can be linked to.', defaults: [] },
    { id: 'fund', label: 'Fund', defaults: ['General Fund', 'Zakat Fund', 'Sadaqah Fund', 'Qurbani Fund', 'CSR Fund'] },
    { id: 'receiptType', label: 'Receipt Type', defaults: RECEIPT_TYPES },
    { id: 'verificationCategory', label: 'Verification Category', defaults: ['Home Visit', 'Document Check', 'Phone Verification', 'Neighbour Reference'] },
    { id: 'donorType', label: 'Donor Type', defaults: DONOR_TYPES },
    { id: 'profession', label: 'Profession', defaults: PROFESSIONS },
    { id: 'paymentType', label: 'Payment Type', defaults: PAY },
    { id: 'qurbaniArea', label: 'Qurbani Area Allotment', defaults: [], cols: [
      sel('district', 'District/City', [], { master: 'district' }), f('areaCode', 'Area Code'), sel('beneficiaryArea', 'Link With Beneficiary Area', [], { master: 'areaCode' }),
      f('repName', 'Area Rep. Name'), f('repMobile', 'Area Rep. Mobile No', 'phone'), f('mapLink', 'Google Map Location', 'url'),
      f('day1', 'Day 1 Allotted', 'num', { day: 1 }), f('day2', 'Day 2 Allotted', 'num', { day: 2 }), f('day3', 'Day 3 Allotted', 'num', { day: 3 }),
      f('notes', 'Notes & Remarks', 'long')] },
    { id: 'zone', label: 'Zone', defaults: ['North', 'South', 'East', 'West', 'Central'] },
    { id: 'donorReject', label: 'Donor Reject', about: 'Reasons a donor visit or pledge was turned down.', defaults: ['Not interested', 'Already giving elsewhere', 'Not reachable', 'Wrong contact details'] },
    { id: 'donorDateChange', label: 'Donor Date Change', about: 'Reasons a donor visit was moved to another date.', defaults: ['Donor not available', 'Donor asked for another date', 'Staff not available', 'Holiday or festival'] },
    { id: 'followUpStatus', label: 'Follow Up Status', defaults: FOLLOW_UP },
    { id: 'financialYear', label: 'Financial Year', defaults: FIN_YEARS, cols: [f('fromDate', 'From Date', 'date'), f('toDate', 'To Date', 'date')] }
  ],

  // Settings → Beneficiary Data Master: lists for family and beneficiary forms, kept in settings/main
  // `benMasters` (so a role can be given this page without the main Master). Same shape as `masters`.
  // Other Questions belong to a category; Sub-Division belongs to a Division. Eligibility Template
  // is a set of criteria, kept under `benMasters.eligibility`.
  benMasters: [
    { id: 'classification', label: 'Classification', defaults: ['General', 'BC', 'SC', 'ST', 'Minority'] },
    { id: 'technicalSkill', label: 'Technical Skill', defaults: ['Tailoring', 'Electrician', 'Plumbing', 'Driving', 'Computer Operator', 'Mobile Repair', 'Carpentry', 'Beautician', 'Welding', 'Masonry'] },
    { id: 'otherQuestionCategory', label: 'Other Question Category', defaults: ['Household', 'Livelihood', 'Health'], cols: [f('manualNumber', 'Manual Number', 'num')] },
    { id: 'otherQuestions', label: 'Other Questions', parent: 'otherQuestionCategory', about: 'Extra questions asked about each beneficiary, grouped by category. They appear in the beneficiary form under Other questions.',
      defaults: { Household: ['How many children go to school?'], Livelihood: ['Main source of family income?'], Health: ['Any family member needing regular treatment?'] },
      cols: [f('option1', 'Option 1'), f('option2', 'Option 2'), f('option3', 'Option 3'), f('option4', 'Option 4'), f('manualNumber', 'Manual Number', 'num')] },
    { id: 'areaCode', label: 'Area Code', defaults: [], cols: [sel('district', 'District/City', [], { master: 'district' }), f('code', 'Code'), f('mapLink', 'Google Map Location', 'url')] },
    { id: 'division', label: 'Division', defaults: [], cols: [sel('areaCode', 'Area Code', [], { master: 'areaCode' }), sel('assemblyConstituency', 'Assembly Constituency', [], { master: 'assemblyConstituency' }), sel('wardNo', 'Ward No', [], { master: 'wardNo' })] },
    { id: 'subDivision', label: 'Sub-Division', parent: 'division', defaults: {},
      cols: [sel('areaCode', 'Area Code', [], { master: 'areaCode' }), link('assignee', 'Assignee', 'employees'), f('description', 'Description', 'long'), f('houseNos', 'House Nos', 'long')] },
    { id: 'mpConstituency', label: 'MP Constituency', defaults: MP, cols: [f('code', 'Code')] },
    { id: 'assemblyConstituency', label: 'Assembly Constituency', defaults: ['Amberpet', 'Bahadurpura', 'Chandrayangutta', 'Charminar', 'Goshamahal', 'Jubilee Hills', 'Karwan', 'Khairatabad', 'Malakpet', 'Musheerabad', 'Nampally', 'Sanathnagar', 'Secunderabad', 'Secunderabad Cantonment', 'Yakutpura'],
      cols: [sel('mpConstituency', 'MP Constituency', [], { master: 'mpConstituency' }), f('code', 'Code')] },
    { id: 'wardNo', label: 'Ward No', defaults: [], cols: [sel('assemblyConstituency', 'Assembly Constituency', [], { master: 'assemblyConstituency' }), f('number', 'Ward Number')] },
    { id: 'eligibilityTemplate', label: 'Eligibility Template', kind: 'eligibility' }
  ],

  // App users (sign-in accounts). Stored in `members`, one document per lower-case email.
  roles: [
    { id: 'admin', label: 'Admin', about: 'Everything, including adding people, deleting records, finance and settings.' },
    { id: 'engineer', label: 'Engineer', about: 'Add and edit records in every module except the Accounts ones (Receipts, Vouchers, Contra and Vendors), which they can view. Cannot delete.' },
    { id: 'viewer', label: 'Viewer', about: 'View everything, download Excel and print. Cannot change anything.' }
  ],
  memberFields: [
    f('name', 'Name', 'text', { req: true }), f('email', 'Gmail address', 'email', { req: true }),
    sel('role', 'Role', ['admin', 'engineer', 'viewer'], { req: true }), f('designation', 'Designation'),
    sel('district', 'District', DISTRICTS, { master: 'district' }), f('phone', 'Phone', 'phone')
  ]
};
})();
