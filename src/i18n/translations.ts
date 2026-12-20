import type { Language } from '../types/medicamp';

export const MAX_DEPARTMENT_SELECTIONS = 2;
export const REQUIRED_DEPARTMENT_COUNT = 10;

export const SUCCESS_MESSAGE_ML =
  'താങ്കളുടെ രജിസ്ട്രേഷൻ പൂർത്തിയായിട്ടുണ്ട്. കൂടുതൽ വിവരങ്ങൾക്കായി ഞങ്ങളുടെ ടീം നിങ്ങളെ ഉടൻ തന്നെ കോൺടാക്ട് ചെയ്യുന്നതാണ്.';
export const SUCCESS_MESSAGE_EN =
  'Your registration is complete. Our team will contact you shortly with further details.';

export interface CopyDictionary {
  brand: string;
  nav: {
    overview: string;
    departments: string;
    register: string;
    adminPortal: string;
    backToRegistration: string;
  };
  languageSwitch: {
    label: string;
    toggleTo: string;
  };
  hero: {
    kicker: string;
    primaryCta: string;
    secondaryCta: string;
    highlightsTitle: string;
    highlights: Array<{ value: string; label: string }>;
  };
  overviewSection: {
    kicker: string;
    heading: string;
    body: string;
    steps: Array<{ index: string; title: string; detail: string }>;
    consultationCaption: string;
  };
  departmentsSection: {
    kicker: string;
    heading: string;
    subtitle: string;
    availableLabel: string;
    pausedLabel: string;
  };
  form: {
    kicker: string;
    heading: string;
    subtitle: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    ageLabel: string;
    agePlaceholder: string;
    genderLabel: string;
    genderOptions: {
      male: string;
      female: string;
      other: string;
      prefer_not_to_say: string;
    };
    mobileLabel: string;
    mobilePlaceholder: string;
    mobileHint: string;
    emailLabel: string;
    emailOptional: string;
    emailPlaceholder: string;
    placeLabel: string;
    placePlaceholder: string;
    emergencyLabel: string;
    emergencyPlaceholder: string;
    conditionsQuestion: string;
    yes: string;
    no: string;
    maybe: string;
    conditionsChecklistLabel: string;
    medicalNotesLabel: string;
    medicalNotesPlaceholder: string;
    departmentsLabel: string;
    departmentsHint: string;
    selectedCounter: string;
    maxReachedNotice: string;
    bloodDonationQuestion: string;
    bloodDonationHint: string;
    bloodGroupLabel: string;
    bloodGroupUnknown: string;
    privacyConsentText: string;
    submitButton: string;
    submittingButton: string;
    validationSummaryTitle: string;
    firebaseMissingNotice: string;
    duplicateError: string;
    genericError: string;
  };
  validation: {
    fullNameRequired: string;
    fullNameShort: string;
    ageRequired: string;
    ageRange: string;
    genderRequired: string;
    mobileInvalid: string;
    emailInvalid: string;
    placeRequired: string;
    conditionsRequired: string;
    conditionsDetailRequired: string;
    departmentsMin: string;
    departmentsMax: string;
    bloodDonationRequired: string;
    bloodGroupRequired: string;
    privacyRequired: string;
  };
  success: {
    heading: string;
    primaryMessage: string;
    secondaryMessage: string;
    registrationIdLabel: string;
    patientLabel: string;
    mobileLabel: string;
    departmentsLabel: string;
    bloodDonorLabel: string;
    qrCaption: string;
    copyId: string;
    copiedId: string;
    downloadQr: string;
    shareQr: string;
    shareFallbackNotice: string;
    registerAnother: string;
  };
  admin: {
    title: string;
    subtitle: string;
    signInHeading: string;
    signInDesc: string;
    emailLabel: string;
    passwordLabel: string;
    signInButton: string;
    signingIn: string;
    signOut: string;
    unauthorizedNotice: string;
    tabs: {
      registrations: string;
      banner: string;
      departments: string;
    };
    metrics: {
      totalRegistrations: string;
      checkedIn: string;
      bloodDonors: string;
      activeDepartments: string;
    };
    searchPlaceholder: string;
    filterAllDepartments: string;
    exportCsv: string;
    verifyQrLabel: string;
    verifyQrPlaceholder: string;
    verifyQrButton: string;
    checkInButton: string;
    checkedInBadge: string;
    saveBanner: string;
    saveDepartments: string;
    savedNotice: string;
  };
  footer: {
    note: string;
    privacyLine: string;
  };
}

export const TRANSLATIONS: Record<Language, CopyDictionary> = {
  en: {
    brand: 'MEDICAMP',
    nav: {
      overview: 'Overview',
      departments: 'Departments',
      register: 'Register',
      adminPortal: 'Medical Camp Admin Portal',
      backToRegistration: 'Back to Camp Form',
    },
    languageSwitch: {
      label: 'Language',
      toggleTo: 'മലയാളം',
    },
    hero: {
      kicker: 'Public Health Initiative · Free Registration',
      primaryCta: 'Register for Camp',
      secondaryCta: 'View 10 Departments',
      highlightsTitle: 'Camp Services at a Glance',
      highlights: [
        { value: '10', label: 'Specialist Clinics' },
        { value: '2 Max', label: 'Consultations per Pass' },
        { value: '100%', label: 'Free Screening & Pass' },
        { value: 'Instant', label: 'Digital QR Token' },
      ],
    },
    overviewSection: {
      kicker: 'How MEDICAMP Works',
      heading: 'Structured check-in from registration to specialist consultation',
      body: 'Complete the two-part registration form before arriving at the venue. Your instant digital pass carries a unique QR code so volunteers can route you smoothly to your chosen clinics without long queue delays.',
      steps: [
        {
          index: '01.',
          title: 'Enter participant details',
          detail: 'Provide basic contact information, age, and locality for camp triage.',
        },
        {
          index: '02.',
          title: 'Select up to two clinics',
          detail: 'Note any existing medical conditions and choose up to 2 specialist departments.',
        },
        {
          index: '03.',
          title: 'Download your QR pass',
          detail: 'Save or share your PNG pass immediately for quick verification at the camp desk.',
        },
      ],
      consultationCaption: 'Volunteer physicians and nursing staff assist every visitor from triage to pharmacy guidance.',
    },
    departmentsSection: {
      kicker: 'Medical Directory',
      heading: 'Ten specialist departments available at the camp',
      subtitle: 'Review the active specialist desks below. During registration, each participant may choose a maximum of two departments.',
      availableLabel: 'Open for registration',
      pausedLabel: 'Slot full / paused',
    },
    form: {
      kicker: 'Camp Registration Form',
      heading: 'Patient & Participant Registration',
      subtitle: 'Please fill in the details below accurately to complete your registration.',
      step1Title: 'Section 1 — Personal Details',
      step1Desc: 'Basic participant identification and contact details.',
      step2Title: 'Section 2 — Medical Details',
      step2Desc: 'Existing health conditions, up to 2 doctor departments, and blood donation.',
      fullNameLabel: 'Full Name',
      fullNamePlaceholder: 'Enter full name',
      ageLabel: 'Age',
      agePlaceholder: 'e.g. 42',
      genderLabel: 'Gender',
      genderOptions: {
        male: 'Male',
        female: 'Female',
        other: 'Other',
        prefer_not_to_say: 'Prefer not to say',
      },
      mobileLabel: 'Mobile Number',
      mobilePlaceholder: '10-digit mobile number',
      mobileHint: 'Used for camp updates and duplicate protection.',
      emailLabel: 'Email Address',
      emailOptional: 'Optional',
      emailPlaceholder: 'name@example.com',
      placeLabel: 'Place',
      placePlaceholder: 'e.g. Kochannur',
      emergencyLabel: 'Emergency Contact (Name & Phone)',
      emergencyPlaceholder: 'Optional family contact',
      conditionsQuestion: 'Do you have any existing medical conditions or allergies?',
      yes: 'Yes',
      no: 'No',
      maybe: 'Maybe Later',
      conditionsChecklistLabel: 'Select all applicable conditions',
      medicalNotesLabel: 'Current medications or extra notes (Optional)',
      medicalNotesPlaceholder: 'List current tablets, allergies, or symptoms doctors should know...',
      departmentsLabel: 'Select Doctor Departments',
      departmentsHint: 'Choose 1 or up to 2 specialist departments.',
      selectedCounter: 'Selected',
      maxReachedNotice: 'Maximum of 2 departments selected. Deselect one to change.',
      bloodDonationQuestion: 'Would you like to volunteer for Blood Donation?',
      bloodDonationHint: 'Optional community donor registry for future urgent blood requests.',
      bloodGroupLabel: 'Select Blood Group',
      bloodGroupUnknown: 'Not sure / Unknown',
      privacyConsentText:
        'I confirm that the above details are accurate and consent to MEDICAMP volunteers and doctors using this information strictly for medical camp triage and follow-up contact.',
      submitButton: 'Submit Registration & Generate QR Pass',
      submittingButton: 'Securing Registration...',
      validationSummaryTitle: 'Please review the highlighted fields before submitting.',
      firebaseMissingNotice:
        'Backend configuration needed: Firebase Realtime Database environment variables are not set in .env yet. Configure VITE_FIREBASE_* keys to enable live registration submission.',
      duplicateError:
        'A registration with this mobile number and name has already been recorded for this camp edition.',
      genericError: 'Unable to submit registration right now. Please verify your connection and try again.',
    },
    validation: {
      fullNameRequired: 'Please enter the participant full name.',
      fullNameShort: 'Name must be at least 2 characters.',
      ageRequired: 'Please enter age.',
      ageRange: 'Age must be between 1 and 120 years.',
      genderRequired: 'Please select a gender option.',
      mobileInvalid: 'Enter a valid 10-digit Indian mobile number starting with 6–9.',
      emailInvalid: 'Enter a valid email address or leave this field blank.',
      placeRequired: 'Please enter your place.',
      conditionsRequired: 'Please indicate whether you have existing medical conditions.',
      conditionsDetailRequired: 'Please select at least one condition or add brief medical notes.',
      departmentsMin: 'Please select at least 1 doctor department.',
      departmentsMax: 'You can select at most 2 doctor departments.',
      bloodDonationRequired: 'Please choose an option for blood donation willingness.',
      bloodGroupRequired: 'Please select your blood group (or choose Not sure).',
      privacyRequired: 'Please accept the privacy consent to complete registration.',
    },
    success: {
      heading: 'Registration Confirmed',
      primaryMessage: SUCCESS_MESSAGE_EN,
      secondaryMessage: SUCCESS_MESSAGE_ML,
      registrationIdLabel: 'Registration ID',
      patientLabel: 'Participant',
      mobileLabel: 'Mobile',
      departmentsLabel: 'Selected Clinics',
      bloodDonorLabel: 'Blood Donor Registry',
      qrCaption: 'Present this QR code at the MEDICAMP reception counter.',
      copyId: 'Copy Registration ID',
      copiedId: 'ID Copied',
      downloadQr: 'Download QR (PNG)',
      shareQr: 'Share QR Pass',
      shareFallbackNotice: 'Sharing directly is unavailable on this browser; QR pass downloaded instead.',
      registerAnother: 'Register Another Person',
    },
    admin: {
      title: 'Medical Camp Admin Portal',
      subtitle: 'Authorized team workspace for check-in verification, banner updates, and department management.',
      signInHeading: 'Authorized Staff Sign In',
      signInDesc: 'Public camp visitors never need to log in. Sign in with your verified admin Firebase account.',
      emailLabel: 'Staff Email',
      passwordLabel: 'Password',
      signInButton: 'Sign In to Portal',
      signingIn: 'Verifying Account...',
      signOut: 'Sign Out',
      unauthorizedNotice: 'Your account is authenticated, but this UID is not authorized under /admins in Realtime Database.',
      tabs: {
        registrations: 'Registrations & Check-In',
        banner: 'Banner & Hero Images',
        departments: '10 Departments',
      },
      metrics: {
        totalRegistrations: 'Total Registered',
        checkedIn: 'Checked In',
        bloodDonors: 'Blood Donors',
        activeDepartments: 'Active Clinics',
      },
      searchPlaceholder: 'Search by ID, name, mobile, or place...',
      filterAllDepartments: 'All Departments',
      exportCsv: 'Export CSV',
      verifyQrLabel: 'Quick QR / Token Verification',
      verifyQrPlaceholder: 'Paste QR token or Registration ID (e.g. PKM-4821)',
      verifyQrButton: 'Verify & Check In',
      checkInButton: 'Check In',
      checkedInBadge: 'Checked In',
      saveBanner: 'Save Banner Configuration',
      saveDepartments: 'Save All 10 Departments',
      savedNotice: 'Changes saved to Firebase Realtime Database.',
    },
    footer: {
      note: 'MEDICAMP Community Health Initiative · Bilingual Registration Portal',
      privacyLine: 'Patient registration records are protected and accessible only to authorized camp coordinators.',
    },
  },
  ml: {
    brand: 'MEDICAMP',
    nav: {
      overview: 'വിവരങ്ങൾ',
      departments: 'വിഭാഗങ്ങൾ',
      register: 'രജിസ്ട്രേഷൻ',
      adminPortal: 'മെഡിക്കൽ ക്യാമ്പ് അഡ്മിൻ പോർട്ടൽ',
      backToRegistration: 'രജിസ്ട്രേഷൻ പേജിലേക്ക്',
    },
    languageSwitch: {
      label: 'ഭാഷ',
      toggleTo: 'English',
    },
    hero: {
      kicker: 'സാമൂഹ്യ ആരോഗ്യ സംരംഭം · സൗജന്യ രജിസ്ട്രേഷൻ',
      primaryCta: 'ഇപ്പോൾ രജിസ്റ്റർ ചെയ്യുക',
      secondaryCta: '10 വിഭാഗങ്ങൾ കാണുക',
      highlightsTitle: 'ക്യാമ്പ് സേവനങ്ങൾ ഒറ്റനോട്ടത്തിൽ',
      highlights: [
        { value: '10', label: 'വിദഗ്ധ ക്ലിനിക്കുകൾ' },
        { value: 'പരമാവധി 2', label: 'വിഭാഗങ്ങൾ ഒരാൾക്ക്' },
        { value: '100%', label: 'സൗജന്യ പരിശോധന' },
        { value: 'ഉടൻ', label: 'ഡിജിറ്റൽ QR പാസ്' },
      ],
    },
    overviewSection: {
      kicker: 'രജിസ്ട്രേഷൻ നടപടിക്രമം',
      heading: 'രജിസ്ട്രേഷൻ മുതൽ ഡോക്ടർ പരിശോധന വരെ ലളിതമായ ക്രമീകരണം',
      body: 'ക്യാമ്പിൽ എത്തുന്നതിന് മുൻപ് രണ്ട് ഘട്ടങ്ങളുള്ള ഈ ഫോം പൂരിപ്പിക്കുക. നിങ്ങൾക്ക് ഉടൻ ലഭിക്കുന്ന QR പാസ് വഴി രജിസ്ട്രേഷൻ കൗണ്ടറിൽ കാത്തുനിൽക്കാതെ തിരഞ്ഞെടുത്ത വിഭാഗങ്ങളിലേക്ക് പ്രവേശിക്കാം.',
      steps: [
        {
          index: '01.',
          title: 'വ്യക്തിഗത വിവരങ്ങൾ നൽകുക',
          detail: 'പേര്, പ്രായം, മൊബൈൽ നമ്പർ, സ്ഥലം എന്നിവ കൃത്യമായി രേഖപ്പെടുത്തുക.',
        },
        {
          index: '02.',
          title: 'പരമാവധി 2 വിഭാഗങ്ങൾ തിരഞ്ഞെടുക്കുക',
          detail: 'നിലവിലുള്ള ആരോഗ്യപ്രശ്നങ്ങൾ രേഖപ്പെടുത്തി ആവശ്യമായ രണ്ട് വിഭാഗങ്ങൾ തിരഞ്ഞെടുക്കുക.',
        },
        {
          index: '03.',
          title: 'QR പാസ് ഡൗൺലോഡ് ചെയ്യുക',
          detail: 'ലഭിക്കുന്ന QR പാസ് PNG ആയി സേവ് ചെയ്യുകയോ ഷെയർ ചെയ്യുകയോ ചെയ്യുക.',
        },
      ],
      consultationCaption: 'രജിസ്ട്രേഷൻ മുതൽ മരുന്ന് വിവരങ്ങൾ വരെ വോളണ്ടിയർമാരുടെയും ഡോക്ടർമാരുടെയും സഹായം ലഭ്യമാണ്.',
    },
    departmentsSection: {
      kicker: 'ഡോക്ടർ വിഭാഗങ്ങൾ',
      heading: 'ക്യാമ്പിൽ ലഭ്യമായ പത്ത് സ്പെഷ്യലിസ്റ്റ് വിഭാഗങ്ങൾ',
      subtitle: 'താഴെ നൽകിയിട്ടുള്ള 10 വിഭാഗങ്ങൾ പരിശോധിക്കുക. രജിസ്ട്രേഷൻ സമയത്ത് ഒരാൾക്ക് പരമാവധി 2 വിഭാഗങ്ങൾ മാത്രം തിരഞ്ഞെടുക്കാം.',
      availableLabel: 'രജിസ്ട്രേഷൻ ലഭ്യം',
      pausedLabel: 'താൽക്കാലികമായി നിർത്തി',
    },
    form: {
      kicker: 'ക്യാമ്പ് രജിസ്ട്രേഷൻ ഫോം',
      heading: 'പങ്കെടുക്കുന്നവരുടെ രജിസ്ട്രേഷൻ',
      subtitle: 'താഴെയുള്ള വിവരങ്ങൾ കൃത്യമായി പൂരിപ്പിച്ച് രജിസ്ട്രേഷൻ പൂർത്തിയാക്കുക.',
      step1Title: 'വിഭാഗം 1 — വ്യക്തിഗത വിവരങ്ങൾ (Personal)',
      step1Desc: 'പങ്കെടുക്കുന്നയാളുടെ പേര്, പ്രായം, ഫോൺ, സ്ഥലം എന്നിവ നൽകുക.',
      step2Title: 'വിഭാഗം 2 — ആരോഗ്യ വിവരങ്ങൾ (Medical)',
      step2Desc: 'ആരോഗ്യസ്ഥിതി, പരമാവധി 2 ഡോക്ടർ വിഭാഗങ്ങൾ, രക്തദാന സന്നദ്ധത എന്നിവ നൽകുക.',
      fullNameLabel: 'മുഴുവൻ പേര്',
      fullNamePlaceholder: 'നിങ്ങളുടെ പേര് നൽകുക',
      ageLabel: 'പ്രായം',
      agePlaceholder: 'ഉദാ: 42',
      genderLabel: 'ലിംഗഭേദം',
      genderOptions: {
        male: 'പുരുഷൻ',
        female: 'സ്ത്രീ',
        other: 'മറ്റുള്ളവ',
        prefer_not_to_say: 'വെളിപ്പെടുത്താൻ ആഗ്രഹിക്കുന്നില്ല',
      },
      mobileLabel: 'മൊബൈൽ നമ്പർ',
      mobilePlaceholder: '10 അക്ക മൊബൈൽ നമ്പർ',
      mobileHint: 'ക്യാമ്പ് അറിയിപ്പുകൾക്കും ആവർത്തന രജിസ്ട്രേഷൻ തടയാനുമായി ഉപയോഗിക്കുന്നു.',
      emailLabel: 'ഇമെയിൽ വിലാസം',
      emailOptional: 'നിർബന്ധമില്ല',
      emailPlaceholder: 'name@example.com',
      placeLabel: 'സ്ഥലം',
      placePlaceholder: 'ഉദാ: കൊച്ചന്നൂർ',
      emergencyLabel: 'അടിയന്തര ബന്ധപ്പെടാനുള്ള നമ്പർ (നിർബന്ധമില്ല)',
      emergencyPlaceholder: 'കുടുംബാംഗത്തിന്റെ പേരും ഫോൺ നമ്പറും',
      conditionsQuestion: 'നിലവിൽ എന്തെങ്കിലും അസുഖങ്ങളോ അലർജികളോ ഉണ്ടോ?',
      yes: 'ഉണ്ട്',
      no: 'ഇല്ല',
      maybe: 'പിന്നീട് തീരുമാനിക്കാം',
      conditionsChecklistLabel: 'ബാധകമായവ തിരഞ്ഞെടുക്കുക',
      medicalNotesLabel: 'നിലവിൽ കഴിക്കുന്ന മരുന്നുകളോ മറ്റ് വിവരങ്ങളോ (നിർബന്ധമില്ല)',
      medicalNotesPlaceholder: 'കഴിക്കുന്ന മരുന്നുകൾ, അലർജി, മറ്റ് ലക്ഷണങ്ങൾ എന്നിവ ഇവിടെ എഴുതാം...',
      departmentsLabel: 'ഡോക്ടർ വിഭാഗങ്ങൾ തിരഞ്ഞെടുക്കുക',
      departmentsHint: 'കുറഞ്ഞത് 1 അല്ലെങ്കിൽ പരമാവധി 2 വിഭാഗങ്ങൾ തിരഞ്ഞെടുക്കുക.',
      selectedCounter: 'തിരഞ്ഞെടുത്തത്',
      maxReachedNotice: 'പരമാവധി 2 വിഭാഗങ്ങൾ തിരഞ്ഞെടുത്തു. മാറ്റാൻ ഒന്ന് ഒഴിവാക്കുക.',
      bloodDonationQuestion: 'സന്നദ്ധ രക്തദാനത്തിന് താല്പര്യമുണ്ടോ?',
      bloodDonationHint: 'അത്യാവശ്യ ഘട്ടങ്ങളിൽ രക്തദാനത്തിനായി ബന്ധപ്പെടാനുള്ള സന്നദ്ധ പട്ടിക.',
      bloodGroupLabel: 'രക്തഗ്രൂപ്പ് തിരഞ്ഞെടുക്കുക',
      bloodGroupUnknown: 'അറിയില്ല / ഉറപ്പില്ല',
      privacyConsentText:
        'മുകളിൽ നൽകിയ വിവരങ്ങൾ ശരിയാണെന്നും ക്യാമ്പിലെ ചികിത്സാ നിർണ്ണയത്തിനും തുടർ വിവരങ്ങൾ അറിയിക്കുന്നതിനുമായി MEDICAMP ടീമിന് ഉപയോഗിക്കാമെന്നും ഞാൻ സമ്മതിക്കുന്നു.',
      submitButton: 'രജിസ്റ്റർ ചെയ്ത് QR പാസ് നേടുക',
      submittingButton: 'രജിസ്ട്രേഷൻ പൂർത്തിയാക്കുന്നു...',
      validationSummaryTitle: 'ദയവായി അടയാളപ്പെടുത്തിയ ഭാഗങ്ങൾ ശരിയായി പൂരിപ്പിക്കുക.',
      firebaseMissingNotice:
        'Firebase കോൺഫിഗറേഷൻ ആവശ്യമാണ്: .env ഫയലിൽ VITE_FIREBASE_* വിവരങ്ങൾ ചേർത്താൽ മാത്രമേ ലൈവ് രജിസ്ട്രേഷൻ സേവ് ചെയ്യാൻ സാധിക്കൂ.',
      duplicateError:
        'ഈ മൊബൈൽ നമ്പറും പേരും ഉപയോഗിച്ച് ഈ ക്യാമ്പിലേക്ക് ഇതിനകം രജിസ്ട്രേഷൻ പൂർത്തിയാക്കിയിട്ടുണ്ട്.',
      genericError: 'രജിസ്ട്രേഷൻ സമർപ്പിക്കാനായില്ല. ഇന്റർനെറ്റ് കണക്ഷൻ പരിശോധിച്ച് വീണ്ടും ശ്രമിക്കുക.',
    },
    validation: {
      fullNameRequired: 'ദയവായി മുഴുവൻ പേര് നൽകുക.',
      fullNameShort: 'പേര് കുറഞ്ഞത് 2 അക്ഷരങ്ങളെങ്കിലും വേണം.',
      ageRequired: 'ദയവായി പ്രായം നൽകുക.',
      ageRange: 'പ്രായം 1 നും 120 നും ഇടയിലായിരിക്കണം.',
      genderRequired: 'ദയവായി ലിംഗഭേദം തിരഞ്ഞെടുക്കുക.',
      mobileInvalid: '6–9 ൽ തുടങ്ങുന്ന ശരിയായ 10 അക്ക മൊബൈൽ നമ്പർ നൽകുക.',
      emailInvalid: 'ശരിയായ ഇമെയിൽ വിലാസം നൽകുക അല്ലെങ്കിൽ ഒഴിച്ചിടുക.',
      placeRequired: 'ദയവായി നിങ്ങളുടെ സ്ഥലം നൽകുക.',
      conditionsRequired: 'നിലവിൽ അസുഖങ്ങളുണ്ടോ എന്ന് തിരഞ്ഞെടുക്കുക.',
      conditionsDetailRequired: 'കുറഞ്ഞത് ഒരു ആരോഗ്യവിവരമെങ്കിലും തിരഞ്ഞെടുക്കുകയോ കുറിപ്പ് നൽകുകയോ ചെയ്യുക.',
      departmentsMin: 'കുറഞ്ഞത് 1 ഡോക്ടർ വിഭാഗമെങ്കിലും തിരഞ്ഞെടുക്കുക.',
      departmentsMax: 'പരമാവധി 2 ഡോക്ടർ വിഭാഗങ്ങൾ മാത്രമേ തിരഞ്ഞെടുക്കാൻ സാധിക്കൂ.',
      bloodDonationRequired: 'രക്തദാന താല്പര്യം വ്യക്തമാക്കുക.',
      bloodGroupRequired: 'ദയവായി രക്തഗ്രൂപ്പ് തിരഞ്ഞെടുക്കുക.',
      privacyRequired: 'രജിസ്ട്രേഷൻ പൂർത്തിയാക്കാൻ സ്വകാര്യതാ സമ്മതം നൽകുക.',
    },
    success: {
      heading: 'രജിസ്ട്രേഷൻ വിജയകരം',
      primaryMessage: SUCCESS_MESSAGE_ML,
      secondaryMessage: SUCCESS_MESSAGE_EN,
      registrationIdLabel: 'രജിസ്ട്രേഷൻ ഐഡി',
      patientLabel: 'പങ്കെടുക്കുന്നയാൾ',
      mobileLabel: 'മൊബൈൽ',
      departmentsLabel: 'തിരഞ്ഞെടുത്ത വിഭാഗങ്ങൾ',
      bloodDonorLabel: 'രക്തദാന സന്നദ്ധത',
      qrCaption: 'ക്യാമ്പ് റിസപ്ഷൻ കൗണ്ടറിൽ ഈ QR കോഡ് കാണിക്കുക.',
      copyId: 'രജിസ്ട്രേഷൻ ഐഡി പകർത്തുക',
      copiedId: 'ഐഡി പകർത്തി',
      downloadQr: 'QR ഡൗൺലോഡ് (PNG)',
      shareQr: 'QR പാസ് ഷെയർ ചെയ്യുക',
      shareFallbackNotice: 'ഈ ബ്രൗസറിൽ നേരിട്ട് ഷെയർ ചെയ്യാൻ കഴിയില്ല; QR പാസ് ഡൗൺലോഡ് ചെയ്തു.',
      registerAnother: 'മറ്റൊരാളെ രജിസ്റ്റർ ചെയ്യുക',
    },
    admin: {
      title: 'മെഡിക്കൽ ക്യാമ്പ് അഡ്മിൻ പോർട്ടൽ',
      subtitle: 'രജിസ്ട്രേഷൻ പരിശോധന, ബാനർ ക്രമീകരണം, 10 വിഭാഗങ്ങളുടെ നിയന്ത്രണം എന്നിവയ്ക്കായുള്ള ഔദ്യോഗിക പോർട്ടൽ.',
      signInHeading: 'അംഗീകൃത സ്റ്റാഫ് ലോഗിൻ',
      signInDesc: 'പൊതു രജിസ്ട്രേഷന് ലോഗിൻ ആവശ്യമില്ല. അംഗീകൃത അഡ്മിൻ Firebase അക്കൗണ്ട് ഉപയോഗിച്ച് പ്രവേശിക്കുക.',
      emailLabel: 'ഇമെയിൽ',
      passwordLabel: 'പാസ്‌വേഡ്',
      signInButton: 'പോർട്ടലിൽ പ്രവേശിക്കുക',
      signingIn: 'പരിശോധിക്കുന്നു...',
      signOut: 'ലോഗ് ഔട്ട്',
      unauthorizedNotice: 'അക്കൗണ്ട് ലോഗിൻ ആയിട്ടുണ്ട്, എന്നാൽ Realtime Database ലെ /admins പട്ടികയിൽ ഈ UID ഉൾപ്പെടുത്തിയിട്ടില്ല.',
      tabs: {
        registrations: 'രജിസ്ട്രേഷനുകളും ചെക്ക്-ഇൻ',
        banner: 'ബാനർ & ഹീറോ ചിത്രങ്ങൾ',
        departments: '10 വിഭാഗങ്ങൾ',
      },
      metrics: {
        totalRegistrations: 'ആകെ രജിസ്ട്രേഷൻ',
        checkedIn: 'ചെക്ക്-ഇൻ പൂർത്തിയായത്',
        bloodDonors: 'രക്തദാതാക്കൾ',
        activeDepartments: 'സജീവ വിഭാഗങ്ങൾ',
      },
      searchPlaceholder: 'ഐഡി, പേര്, മൊബൈൽ, സ്ഥലം എന്നിവ തിരയുക...',
      filterAllDepartments: 'എല്ലാ വിഭാഗങ്ങളും',
      exportCsv: 'CSV എക്സ്പോർട്ട്',
      verifyQrLabel: 'QR / ടോക്കൺ പരിശോധന',
      verifyQrPlaceholder: 'QR ടോക്കൺ അല്ലെങ്കിൽ രജിസ്ട്രേഷൻ ഐഡി നൽകുക',
      verifyQrButton: 'പരിശോധിച്ച് ചെക്ക്-ഇൻ ചെയ്യുക',
      checkInButton: 'ചെക്ക്-ഇൻ',
      checkedInBadge: 'ചെക്ക്-ഇൻ ചെയ്തു',
      saveBanner: 'ബാനർ വിവരങ്ങൾ സേവ് ചെയ്യുക',
      saveDepartments: '10 വിഭാഗങ്ങളും സേവ് ചെയ്യുക',
      savedNotice: 'മാറ്റങ്ങൾ Firebase Realtime Database ൽ സേവ് ചെയ്തു.',
    },
    footer: {
      note: 'MEDICAMP സാമൂഹ്യ ആരോഗ്യ സംരംഭം · ദ്വിഭാഷാ രജിസ്ട്രേഷൻ പോർട്ടൽ',
      privacyLine: 'രജിസ്ട്രേഷൻ വിവരങ്ങൾ സുരക്ഷിതമാണ്; അംഗീകൃത ക്യാമ്പ് കോർഡിനേറ്റർമാർക്ക് മാത്രമേ ലഭ്യമാകൂ.',
    },
  },
};
