import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  HeartHandshake,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { MEDICAL_CONDITION_OPTIONS } from '../data/defaults';
import { MAX_DEPARTMENT_SELECTIONS, TRANSLATIONS } from '../i18n/translations';
import { isFirebaseConfigured } from '../lib/firebase';
import { validateRegistrationForm } from '../lib/validation';
import { RegistrationServiceError, submitRegistration } from '../services/campService';
import { UiverseLoader } from './UiverseLoader';
import type {
  BloodDonationWillingness,
  BloodGroup,
  DepartmentConfig,
  FormValidationErrors,
  GenderOption,
  Language,
  MedicalConditionKey,
  RegistrationFormInput,
  RegistrationRecord,
} from '../types/medicamp';

interface RegistrationFormProps {
  language: Language;
  departments: DepartmentConfig[];
  onRegistrationComplete: (record: RegistrationRecord) => void;
}

const INITIAL_INPUT: RegistrationFormInput = {
  fullName: '',
  age: '',
  gender: '',
  mobile: '',
  email: '',
  place: '',
  emergencyContact: '',
  hasMedicalConditions: null,
  medicalConditions: [],
  medicalNotes: '',
  selectedDepartments: [],
  bloodDonationWillingness: '',
  bloodGroup: '',
  privacyConsent: false,
};

const BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'unknown'];

const STEP1_ERROR_KEYS: Array<keyof FormValidationErrors> = [
  'fullName',
  'age',
  'gender',
  'mobile',
  'email',
  'place',
];

function pickStep1Errors(all: FormValidationErrors): FormValidationErrors {
  const subset: FormValidationErrors = {};
  STEP1_ERROR_KEYS.forEach((key) => {
    if (all[key]) subset[key] = all[key];
  });
  return subset;
}

export function RegistrationForm({
  language,
  departments,
  onRegistrationComplete,
}: RegistrationFormProps) {
  const copy = TRANSLATIONS[language];
  const shouldReduceMotion = useReducedMotion();

  const [form, setForm] = useState<RegistrationFormInput>(INITIAL_INPUT);
  const [errors, setErrors] = useState<FormValidationErrors>({});
  const [currentStep, setCurrentStep] = useState<1 | 2>(1);
  const [attemptedStep1, setAttemptedStep1] = useState(false);
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const selectedCount = form.selectedDepartments.length;
  const maxReached = selectedCount >= MAX_DEPARTMENT_SELECTIONS;

  const scrollToFormTop = () => {
    const el = document.getElementById('register');
    if (el) {
      el.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const updateField = <K extends keyof RegistrationFormInput>(
    field: K,
    value: RegistrationFormInput[K]
  ) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (hasAttemptedSubmit) {
        setErrors(validateRegistrationForm(next, departments, language));
      } else if (attemptedStep1 && currentStep === 1) {
        setErrors(pickStep1Errors(validateRegistrationForm(next, departments, language)));
      }
      return next;
    });
    if (submitError) setSubmitError(null);
  };

  const toggleCondition = (key: MedicalConditionKey) => {
    const exists = form.medicalConditions.includes(key);
    const updated = exists
      ? form.medicalConditions.filter((c) => c !== key)
      : [...form.medicalConditions, key];
    updateField('medicalConditions', updated);
  };

  const toggleDepartment = (deptId: string, active: boolean) => {
    if (!active) return;
    const isSelected = form.selectedDepartments.includes(deptId);
    if (isSelected) {
      updateField(
        'selectedDepartments',
        form.selectedDepartments.filter((id) => id !== deptId)
      );
      return;
    }
    if (form.selectedDepartments.length >= MAX_DEPARTMENT_SELECTIONS) {
      return;
    }
    updateField('selectedDepartments', [...form.selectedDepartments, deptId]);
  };

  const handleNextStep = () => {
    setAttemptedStep1(true);
    setSubmitError(null);

    const allErrors = validateRegistrationForm(form, departments, language);
    const step1Errors = pickStep1Errors(allErrors);
    setErrors(step1Errors);

    if (Object.keys(step1Errors).length > 0) {
      const firstInvalid = document.querySelector('[aria-invalid="true"]') as HTMLElement | null;
      firstInvalid?.focus();
      return;
    }

    setErrors({});
    setCurrentStep(2);
    scrollToFormTop();
  };

  const handleBackStep = () => {
    setCurrentStep(1);
    scrollToFormTop();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    // If user pressed Enter on Step 1, validate and advance to Step 2 instead of submitting prematurely
    if (currentStep === 1) {
      handleNextStep();
      return;
    }

    setHasAttemptedSubmit(true);
    setSubmitError(null);

    const validationErrors = validateRegistrationForm(form, departments, language);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      const step1Errors = pickStep1Errors(validationErrors);
      if (Object.keys(step1Errors).length > 0) {
        setCurrentStep(1);
        window.setTimeout(() => {
          const firstInvalid = document.querySelector('[aria-invalid="true"]') as HTMLElement | null;
          firstInvalid?.focus();
        }, 60);
      } else {
        const firstInvalid = document.querySelector('[aria-invalid="true"]') as HTMLElement | null;
        firstInvalid?.focus();
      }
      return;
    }

    setIsSubmitting(true);
    try {
      const record = await submitRegistration(form, departments, language);
      setForm(INITIAL_INPUT);
      setAttemptedStep1(false);
      setHasAttemptedSubmit(false);
      setCurrentStep(1);
      setErrors({});
      onRegistrationComplete(record);
    } catch (err) {
      if (err instanceof RegistrationServiceError) {
        if (err.code === 'FIREBASE_NOT_CONFIGURED') {
          setSubmitError(copy.form.firebaseMissingNotice);
        } else if (err.code === 'DUPLICATE_REGISTRATION') {
          setSubmitError(copy.form.duplicateError);
        } else {
          setSubmitError(copy.form.genericError);
        }
      } else {
        setSubmitError(copy.form.genericError);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasErrors = Object.keys(errors).length > 0;
  const step1HasError = Object.keys(pickStep1Errors(errors)).length > 0;

  return (
    <section id="register" className="mx-auto max-w-4xl px-4 py-5 pb-12 sm:px-6 sm:py-7 sm:pb-14">
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
      >
        {/* Form Document Header */}
        <div className="border-b border-slate-200 bg-slate-50/70 px-5 py-5 sm:px-8 sm:py-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wide text-teal-700">
                {copy.form.kicker}
              </p>
              <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                {copy.form.heading}
              </h2>
              <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                {copy.form.subtitle}
              </p>
            </div>
            <div className="shrink-0">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold tabular-nums">
                <button
                  type="button"
                  onClick={() => {
                    if (currentStep === 2) handleBackStep();
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-colors ${
                    currentStep === 1
                      ? 'bg-teal-700 text-white'
                      : 'bg-teal-50 text-teal-800 hover:bg-teal-100'
                  }`}
                >
                  {currentStep === 2 ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <span>01</span>
                  )}
                  <span>{language === 'ml' ? 'വ്യക്തിഗതം' : 'Personal'}</span>
                </button>
                <span aria-hidden="true" className="text-slate-300">
                  →
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (currentStep === 1) handleNextStep();
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-colors ${
                    currentStep === 2
                      ? 'bg-teal-700 text-white'
                      : 'bg-slate-200/70 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <span>02</span>
                  <span>{language === 'ml' ? 'ആരോഗ്യം' : 'Medical'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Slim progress bar */}
          <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
            <motion.div
              aria-hidden="true"
              initial={false}
              animate={{ width: currentStep === 1 ? '50%' : '100%' }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="h-full rounded-full bg-teal-700"
            />
          </div>

          {!isFirebaseConfigured && (
            <div
              role="status"
              className="mt-5 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950 sm:text-sm"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <span>{copy.form.firebaseMissingNotice}</span>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} noValidate className="divide-y divide-slate-200">
          <AnimatePresence mode="wait" initial={false}>
            {currentStep === 1 ? (
              <motion.fieldset
                key="form-step-1"
                initial={shouldReduceMotion ? false : { opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, x: -16 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="px-6 py-7 sm:px-10 sm:py-9"
              >
                <legend className="sr-only">{copy.form.step1Title}</legend>
                <div className="mb-6">
              <h3 className="text-lg font-bold text-slate-900">{copy.form.step1Title}</h3>
              <p className="mt-1 text-xs text-slate-600 sm:text-sm">{copy.form.step1Desc}</p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-12">
              {/* Full Name */}
              <div className="lg:col-span-6">
                <label
                  htmlFor="mc-fullName"
                  className="block text-sm font-semibold text-slate-800"
                >
                  {copy.form.fullNameLabel} <span className="text-rose-700">*</span>
                </label>
                <input
                  id="mc-fullName"
                  type="text"
                  autoComplete="name"
                  required
                  value={form.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  placeholder={copy.form.fullNamePlaceholder}
                  aria-invalid={Boolean(errors.fullName)}
                  className={`mt-1.5 min-h-[46px] w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.fullName
                      ? 'border-rose-500 focus:ring-rose-500/20'
                      : 'border-slate-300 focus:border-teal-700 focus:ring-teal-700/20'
                  }`}
                />
                {errors.fullName && (
                  <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-700">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.fullName}</span>
                  </p>
                )}
              </div>

              {/* Age */}
              <div className="lg:col-span-2">
                <label
                  htmlFor="mc-age"
                  className="block text-sm font-semibold text-slate-800"
                >
                  {copy.form.ageLabel} <span className="text-rose-700">*</span>
                </label>
                <input
                  id="mc-age"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={120}
                  required
                  value={form.age}
                  onChange={(e) => updateField('age', e.target.value)}
                  placeholder={copy.form.agePlaceholder}
                  aria-invalid={Boolean(errors.age)}
                  className={`mt-1.5 min-h-[46px] w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 tabular-nums placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.age
                      ? 'border-rose-500 focus:ring-rose-500/20'
                      : 'border-slate-300 focus:border-teal-700 focus:ring-teal-700/20'
                  }`}
                />
                {errors.age && (
                  <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-700">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.age}</span>
                  </p>
                )}
              </div>

              {/* Gender */}
              <div className="lg:col-span-4">
                <label
                  htmlFor="mc-gender"
                  className="block text-sm font-semibold text-slate-800"
                >
                  {copy.form.genderLabel} <span className="text-rose-700">*</span>
                </label>
                <select
                  id="mc-gender"
                  value={form.gender}
                  onChange={(e) => updateField('gender', e.target.value as GenderOption | '')}
                  aria-invalid={Boolean(errors.gender)}
                  className={`mt-1.5 min-h-[46px] w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                    errors.gender
                      ? 'border-rose-500 focus:ring-rose-500/20'
                      : 'border-slate-300 focus:border-teal-700 focus:ring-teal-700/20'
                  }`}
                >
                  <option value="">—</option>
                  <option value="female">{copy.form.genderOptions.female}</option>
                  <option value="male">{copy.form.genderOptions.male}</option>
                  <option value="other">{copy.form.genderOptions.other}</option>
                  <option value="prefer_not_to_say">{copy.form.genderOptions.prefer_not_to_say}</option>
                </select>
                {errors.gender && (
                  <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-700">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.gender}</span>
                  </p>
                )}
              </div>

              {/* Mobile Number */}
              <div className="lg:col-span-4">
                <label
                  htmlFor="mc-mobile"
                  className="block text-sm font-semibold text-slate-800"
                >
                  {copy.form.mobileLabel} <span className="text-rose-700">*</span>
                </label>
                <input
                  id="mc-mobile"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  value={form.mobile}
                  onChange={(e) => updateField('mobile', e.target.value)}
                  placeholder={copy.form.mobilePlaceholder}
                  aria-invalid={Boolean(errors.mobile)}
                  className={`mt-1.5 min-h-[46px] w-full rounded-xl border bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 tabular-nums placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.mobile
                      ? 'border-rose-500 focus:ring-rose-500/20'
                      : 'border-slate-300 focus:border-teal-700 focus:ring-teal-700/20'
                  }`}
                />
                <p className="mt-1 text-xs text-slate-500">{copy.form.mobileHint}</p>
                {errors.mobile && (
                  <p role="alert" className="mt-1 flex items-center gap-1.5 text-xs font-medium text-rose-700">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.mobile}</span>
                  </p>
                )}
              </div>

              {/* Place / Ward */}
              <div className="lg:col-span-4">
                <label
                  htmlFor="mc-place"
                  className="block text-sm font-semibold text-slate-800"
                >
                  {copy.form.placeLabel} <span className="text-rose-700">*</span>
                </label>
                <input
                  id="mc-place"
                  type="text"
                  required
                  value={form.place}
                  onChange={(e) => updateField('place', e.target.value)}
                  placeholder={copy.form.placePlaceholder}
                  aria-invalid={Boolean(errors.place)}
                  className={`mt-1.5 min-h-[46px] w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.place
                      ? 'border-rose-500 focus:ring-rose-500/20'
                      : 'border-slate-300 focus:border-teal-700 focus:ring-teal-700/20'
                  }`}
                />
                {errors.place && (
                  <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-700">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.place}</span>
                  </p>
                )}
              </div>

              {/* Email (Optional) */}
              <div className="lg:col-span-4">
                <label
                  htmlFor="mc-email"
                  className="block text-sm font-semibold text-slate-800"
                >
                  {copy.form.emailLabel}{' '}
                  <span className="text-xs font-normal text-slate-500">
                    ({copy.form.emailOptional})
                  </span>
                </label>
                <input
                  id="mc-email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder={copy.form.emailPlaceholder}
                  aria-invalid={Boolean(errors.email)}
                  className={`mt-1.5 min-h-[46px] w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.email
                      ? 'border-rose-500 focus:ring-rose-500/20'
                      : 'border-slate-300 focus:border-teal-700 focus:ring-teal-700/20'
                  }`}
                />
                {errors.email && (
                  <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-700">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.email}</span>
                  </p>
                )}
              </div>

              {/* Emergency Contact (Optional) */}
              <div className="sm:col-span-2 lg:col-span-12">
                <label
                  htmlFor="mc-emergency"
                  className="block text-sm font-semibold text-slate-800"
                >
                  {copy.form.emergencyLabel}
                </label>
                <input
                  id="mc-emergency"
                  type="text"
                  value={form.emergencyContact}
                  onChange={(e) => updateField('emergencyContact', e.target.value)}
                  placeholder={copy.form.emergencyPlaceholder}
                  className="mt-1.5 min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                />
              </div>
            </div>
              </motion.fieldset>
            ) : (
              <motion.fieldset
                key="form-step-2"
                initial={shouldReduceMotion ? false : { opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, x: 16 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="px-6 py-7 sm:px-10 sm:py-9"
              >
                <legend className="sr-only">{copy.form.step2Title}</legend>
                <div className="mb-6">
              <h3 className="text-lg font-bold text-slate-900">{copy.form.step2Title}</h3>
              <p className="mt-1 text-xs text-slate-600 sm:text-sm">{copy.form.step2Desc}</p>
            </div>

            <div className="space-y-8">
              {/* Blood Group */}
              <div className="space-y-6">
                <div className="max-w-xs">
                  <label
                    htmlFor="mc-blood-group"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    {copy.form.bloodGroupLabel} <span className="text-rose-700">*</span>
                  </label>
                  <select
                    id="mc-blood-group"
                    value={form.bloodGroup}
                    onChange={(e) =>
                      updateField('bloodGroup', e.target.value as BloodGroup | '')
                    }
                    aria-invalid={Boolean(errors.bloodGroup)}
                    className={`mt-1.5 min-h-[46px] w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                      errors.bloodGroup
                        ? 'border-rose-500 focus:ring-rose-500/20'
                        : 'border-slate-300 focus:border-teal-700 focus:ring-teal-700/20'
                    }`}
                  >
                    <option value="">—</option>
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>
                        {bg === 'unknown' ? copy.form.bloodGroupUnknown : bg}
                      </option>
                    ))}
                  </select>
                  {errors.bloodGroup && (
                    <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-700">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.bloodGroup}</span>
                    </p>
                  )}
                </div>

                {/* Blood Donation Preference */}
                <div>
                  <div className="flex items-start gap-2.5">
                    <HeartHandshake className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {copy.form.bloodDonationQuestion} <span className="text-rose-700">*</span>
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600">{copy.form.bloodDonationHint}</p>
                    </div>
                  </div>

                  <div
                    role="radiogroup"
                    aria-label={copy.form.bloodDonationQuestion}
                    aria-invalid={Boolean(errors.bloodDonationWillingness)}
                    className="mt-3 grid max-w-lg grid-cols-3 gap-2.5"
                  >
                    {(
                      [
                        { value: 'yes', label: copy.form.yes },
                        { value: 'no', label: copy.form.no },
                        { value: 'maybe', label: copy.form.maybe },
                      ] as Array<{ value: BloodDonationWillingness; label: string }>
                    ).map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={form.bloodDonationWillingness === option.value}
                        onClick={() => updateField('bloodDonationWillingness', option.value)}
                        className={`min-h-[46px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                          form.bloodDonationWillingness === option.value
                            ? 'border-teal-700 bg-teal-700 text-white'
                            : 'border-slate-300 bg-white text-slate-800 hover:border-slate-400'
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>

                  {errors.bloodDonationWillingness && (
                    <p role="alert" className="mt-2 flex items-center gap-1.5 text-xs font-medium text-rose-700">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.bloodDonationWillingness}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Conditional Medical Conditions */}
              <div className="border-t border-slate-200 pt-7">
                <p className="text-sm font-semibold text-slate-800">
                  {copy.form.conditionsQuestion} <span className="text-rose-700">*</span>
                </p>
                <div
                  role="radiogroup"
                  aria-label={copy.form.conditionsQuestion}
                  aria-invalid={Boolean(errors.conditionsRequired)}
                  className="mt-3 grid max-w-sm grid-cols-2 gap-3"
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={form.hasMedicalConditions === true}
                    onClick={() => updateField('hasMedicalConditions', true)}
                    className={`min-h-[46px] rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                      form.hasMedicalConditions === true
                        ? 'border-teal-700 bg-teal-700 text-white'
                        : 'border-slate-300 bg-white text-slate-800 hover:border-slate-400'
                    }`}
                  >
                    {copy.form.yes}
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={form.hasMedicalConditions === false}
                    onClick={() => {
                      updateField('hasMedicalConditions', false);
                    }}
                    className={`min-h-[46px] rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
                      form.hasMedicalConditions === false
                        ? 'border-teal-700 bg-teal-700 text-white'
                        : 'border-slate-300 bg-white text-slate-800 hover:border-slate-400'
                    }`}
                  >
                    {copy.form.no}
                  </button>
                </div>

                {errors.conditionsRequired && (
                  <p role="alert" className="mt-2 flex items-center gap-1.5 text-xs font-medium text-rose-700">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.conditionsRequired}</span>
                  </p>
                )}

                <AnimatePresence initial={false}>
                  {form.hasMedicalConditions === true && (
                    <motion.div
                      initial={shouldReduceMotion ? false : { opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className="mt-5 border-t border-slate-200 pt-5"
                    >
                      <p className="text-xs font-semibold text-slate-700 sm:text-sm">
                        {copy.form.conditionsChecklistLabel}
                      </p>
                      <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                        {MEDICAL_CONDITION_OPTIONS.map((item) => {
                          const checked = form.medicalConditions.includes(item.key);
                          return (
                            <label
                              key={item.key}
                              className={`flex min-h-[46px] cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-xs font-medium transition-colors sm:text-sm ${
                                checked
                                  ? 'border-teal-700 bg-teal-50/70 text-teal-950'
                                  : 'border-slate-200 bg-slate-50/60 text-slate-800 hover:border-slate-300'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleCondition(item.key)}
                                className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700"
                              />
                              <span>{language === 'ml' ? item.labelMl : item.labelEn}</span>
                            </label>
                          );
                        })}
                      </div>

                      <div className="mt-4">
                        <label
                          htmlFor="mc-medical-notes"
                          className="block text-xs font-semibold text-slate-700 sm:text-sm"
                        >
                          {copy.form.medicalNotesLabel}
                        </label>
                        <textarea
                          id="mc-medical-notes"
                          rows={2}
                          maxLength={400}
                          value={form.medicalNotes}
                          onChange={(e) => updateField('medicalNotes', e.target.value)}
                          placeholder={copy.form.medicalNotesPlaceholder}
                          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                        />
                      </div>

                      {errors.medicalConditions && (
                        <p role="alert" className="mt-2 flex items-center gap-1.5 text-xs font-medium text-rose-700">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.medicalConditions}</span>
                        </p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* 10 Doctor Departments (Max 2) */}
              <div className="border-t border-slate-200 pt-7">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {copy.form.departmentsLabel} <span className="text-rose-700">*</span>
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600">{copy.form.departmentsHint}</p>
                  </div>
                  <p
                    data-testid="dept-selection-counter"
                    className="font-mono text-xs font-semibold text-teal-800 tabular-nums sm:text-sm"
                  >
                    {copy.form.selectedCounter}: {selectedCount} / {MAX_DEPARTMENT_SELECTIONS}
                  </p>
                </div>

                {maxReached && (
                  <p className="mt-2 text-xs font-medium text-teal-800">
                    {copy.form.maxReachedNotice}
                  </p>
                )}

                <div
                  role="group"
                  aria-label={copy.form.departmentsLabel}
                  aria-invalid={Boolean(errors.selectedDepartments)}
                  className="mt-3.5 grid gap-3 sm:grid-cols-2"
                >
                  {departments.map((dept) => {
                    const isSelected = form.selectedDepartments.includes(dept.id);
                    const isDisabled = !dept.active || (!isSelected && maxReached);
                    const deptName = language === 'ml' ? dept.nameMl : dept.nameEn;
                    const docName = (language === 'ml' ? dept.doctorMl : dept.doctorEn)?.trim();
                    const showDoctor = dept.showDoctor !== false && Boolean(docName);

                    return (
                      <button
                        key={dept.id}
                        type="button"
                        data-testid={`dept-option-${dept.id}`}
                        aria-pressed={isSelected}
                        disabled={isDisabled}
                        onClick={() => toggleDepartment(dept.id, dept.active)}
                        className={`flex min-h-[60px] items-start justify-between gap-3 rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                          isSelected
                            ? 'border-teal-700 bg-teal-50/80 text-slate-950'
                            : isDisabled
                              ? 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400'
                              : 'border-slate-200 bg-white text-slate-900 hover:border-teal-600'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-xs font-mono text-slate-500 tabular-nums">
                            <span>{String(dept.order).padStart(2, '0')}</span>
                            <span aria-hidden="true">·</span>
                            <span>{dept.roomLabel}</span>
                          </div>
                          <div className="mt-1 text-sm font-semibold">{deptName}</div>
                          {showDoctor && (
                            <div className="mt-0.5 text-xs text-slate-600">{docName}</div>
                          )}
                        </div>

                        <span
                          aria-hidden="true"
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                            isSelected
                              ? 'border-teal-700 bg-teal-700 text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {isSelected && <Check className="h-3.5 w-3.5" />}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {errors.selectedDepartments && (
                  <p role="alert" className="mt-2 flex items-center gap-1.5 text-xs font-medium text-rose-700">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.selectedDepartments}</span>
                  </p>
                )}
              </div>

              {/* Privacy Consent */}
              <div className="border-t border-slate-200 pt-7">
                <label
                  className={`flex min-h-[48px] cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                    errors.privacyConsent
                      ? 'border-rose-400 bg-rose-50/40'
                      : form.privacyConsent
                        ? 'border-teal-700 bg-teal-50/40'
                        : 'border-slate-200 bg-slate-50/60'
                  }`}
                >
                  <input
                    id="mc-privacy-consent"
                    type="checkbox"
                    checked={form.privacyConsent}
                    onChange={(e) => updateField('privacyConsent', e.target.checked)}
                    aria-invalid={Boolean(errors.privacyConsent)}
                    className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 text-teal-700 focus:ring-teal-700"
                  />
                  <span className="text-xs leading-relaxed text-slate-700 sm:text-sm">
                    {copy.form.privacyConsentText}
                  </span>
                </label>

                {errors.privacyConsent && (
                  <p role="alert" className="mt-2 flex items-center gap-1.5 text-xs font-medium text-rose-700">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.privacyConsent}</span>
                  </p>
                )}
                  </div>
                </div>
              </motion.fieldset>
            )}
          </AnimatePresence>

          {/* Step Footer Navigation & Submit */}
          <div className="bg-slate-50/70 px-6 py-6 sm:px-10 sm:py-7">
            {((currentStep === 1 && attemptedStep1 && step1HasError) ||
              (currentStep === 2 && hasAttemptedSubmit && hasErrors)) && (
              <div
                role="alert"
                className="mb-4 flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-900 sm:text-sm"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
                <span>{copy.form.validationSummaryTitle}</span>
              </div>
            )}

            {submitError && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-900 sm:text-sm"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            )}

            {currentStep === 1 ? (
              <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                  <span>{language === 'ml' ? 'ഘട്ടം 1 / 2 · വ്യക്തിഗത വിവരങ്ങൾ' : 'Step 1 of 2 · Personal Details'}</span>
                </div>

                <button
                  type="button"
                  data-testid="next-step-btn"
                  onClick={handleNextStep}
                  className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-teal-700 px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                >
                  <span>{language === 'ml' ? 'അടുത്തത്' : 'Next'}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={handleBackStep}
                  className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>{language === 'ml' ? 'പിന്നോട്ട്' : 'Back'}</span>
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  data-testid="submit-registration-btn"
                  className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                >
                  {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  <span>{isSubmitting ? copy.form.submittingButton : copy.form.submitButton}</span>
                </button>
              </div>
            )}
          </div>
        </form>
      </motion.div>

      <AnimatePresence>
        {isSubmitting && (
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <UiverseLoader overlay size="md" label={copy.form.submittingButton} />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
