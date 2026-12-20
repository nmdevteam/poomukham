import { MAX_DEPARTMENT_SELECTIONS, TRANSLATIONS } from '../i18n/translations';
import type {
  DepartmentConfig,
  FormValidationErrors,
  Language,
  RegistrationFormInput,
} from '../types/medicamp';

export function normalizeMobileNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

export function isValidIndianMobile(raw: string): boolean {
  const normalized = normalizeMobileNumber(raw);
  return /^[6-9]\d{9}$/.test(normalized);
}

export function isValidEmail(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function validateRegistrationForm(
  input: RegistrationFormInput,
  departments: DepartmentConfig[],
  lang: Language
): FormValidationErrors {
  const v = TRANSLATIONS[lang].validation;
  const errors: FormValidationErrors = {};

  const trimmedName = input.fullName.trim();
  if (!trimmedName) {
    errors.fullName = v.fullNameRequired;
  } else if (trimmedName.length < 2) {
    errors.fullName = v.fullNameShort;
  }

  const parsedAge = Number(input.age);
  if (!input.age.trim()) {
    errors.age = v.ageRequired;
  } else if (!Number.isInteger(parsedAge) || parsedAge < 1 || parsedAge > 120) {
    errors.age = v.ageRange;
  }

  if (!input.gender) {
    errors.gender = v.genderRequired;
  }

  if (!isValidIndianMobile(input.mobile)) {
    errors.mobile = v.mobileInvalid;
  }

  if (!isValidEmail(input.email)) {
    errors.email = v.emailInvalid;
  }

  if (input.place.trim().length < 2) {
    errors.place = v.placeRequired;
  }

  if (input.hasMedicalConditions === null) {
    errors.conditionsRequired = v.conditionsRequired;
  } else if (
    input.hasMedicalConditions === true &&
    input.medicalConditions.length === 0 &&
    input.medicalNotes.trim().length === 0
  ) {
    errors.medicalConditions = v.conditionsDetailRequired;
  }

  const activeDeptIds = new Set(departments.filter((d) => d.active).map((d) => d.id));
  const validSelected = input.selectedDepartments.filter((id) => activeDeptIds.has(id));
  if (validSelected.length < 1) {
    errors.selectedDepartments = v.departmentsMin;
  } else if (validSelected.length > MAX_DEPARTMENT_SELECTIONS) {
    errors.selectedDepartments = v.departmentsMax;
  }

  if (!input.bloodGroup) {
    errors.bloodGroup = v.bloodGroupRequired;
  }

  if (!input.bloodDonationWillingness) {
    errors.bloodDonationWillingness = v.bloodDonationRequired;
  }

  if (!input.privacyConsent) {
    errors.privacyConsent = v.privacyRequired;
  }

  return errors;
}

export function buildRegistrationId(sequence: number): string {
  const safeSeq = Math.max(1, Math.floor(sequence));
  // Full-period linear permutation mod 10000 (gcd(4913, 10000) === 1):
  // Produces random-looking 4-digit codes with zero collisions across 10,000 registrations.
  const code = (safeSeq * 4913 + 3187) % 10000;
  return `PKM-${String(code).padStart(4, '0')}`;
}

export function generateSecureQrToken(): string {
  const bytes = new Uint8Array(16);
  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `MCQR-${hex.toUpperCase()}`;
}

export async function computeDedupeKey(
  mobile: string,
  fullName: string,
  campEdition: string
): Promise<string> {
  const normalized = `${campEdition.trim().toUpperCase()}|${normalizeMobileNumber(mobile)}|${fullName
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')}`;

  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.subtle) {
    const encoded = new TextEncoder().encode(normalized);
    const digest = await globalThis.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  let hash = 2166136261;
  for (let i = 0; i < normalized.length; i += 1) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv-${(hash >>> 0).toString(16).padStart(8, '0')}-${normalizeMobileNumber(mobile)}`;
}
