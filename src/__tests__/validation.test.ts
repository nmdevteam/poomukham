import { describe, expect, it } from 'vitest';
import { DEFAULT_DEPARTMENTS } from '../data/defaults';
import {
  buildRegistrationId,
  computeDedupeKey,
  generateSecureQrToken,
  isValidIndianMobile,
  normalizeMobileNumber,
  validateRegistrationForm,
} from '../lib/validation';
import type { RegistrationFormInput } from '../types/medicamp';

function makeValidInput(): RegistrationFormInput {
  return {
    fullName: 'Lakshmi Menon',
    age: '44',
    gender: 'female',
    mobile: '9847012345',
    email: 'lakshmi@example.com',
    place: 'Ollur, Ward 10',
    emergencyContact: '',
    hasMedicalConditions: false,
    medicalConditions: [],
    medicalNotes: '',
    selectedDepartments: ['general-medicine'],
    bloodDonationWillingness: 'no',
    bloodGroup: 'O+',
    privacyConsent: true,
  };
}

describe('MEDICAMP validation & identifiers', () => {
  it('normalizes +91 and leading-zero Indian mobile numbers', () => {
    expect(normalizeMobileNumber('+91 98470 12345')).toBe('9847012345');
    expect(normalizeMobileNumber('09847012345')).toBe('9847012345');
    expect(isValidIndianMobile('+91 9847012345')).toBe(true);
    expect(isValidIndianMobile('1234567890')).toBe(false);
  });

  it('passes validation for complete valid input', () => {
    const errors = validateRegistrationForm(makeValidInput(), DEFAULT_DEPARTMENTS, 'en');
    expect(Object.keys(errors)).toHaveLength(0);
  });

  it('enforces conditional medical details when hasMedicalConditions is true', () => {
    const input = makeValidInput();
    input.hasMedicalConditions = true;
    const errors = validateRegistrationForm(input, DEFAULT_DEPARTMENTS, 'ml');
    expect(errors.medicalConditions).toBeTruthy();

    input.medicalConditions = ['diabetes'];
    const fixedErrors = validateRegistrationForm(input, DEFAULT_DEPARTMENTS, 'ml');
    expect(fixedErrors.medicalConditions).toBeUndefined();
  });

  it('enforces between 1 and 2 active doctor departments', () => {
    const noneSelected = makeValidInput();
    noneSelected.selectedDepartments = [];
    expect(
      validateRegistrationForm(noneSelected, DEFAULT_DEPARTMENTS, 'en').selectedDepartments
    ).toBeTruthy();

    const threeSelected = makeValidInput();
    threeSelected.selectedDepartments = ['general-medicine', 'cardiology', 'dental'];
    expect(
      validateRegistrationForm(threeSelected, DEFAULT_DEPARTMENTS, 'en').selectedDepartments
    ).toBeTruthy();
  });

  it('requires blood group regardless of bloodDonationWillingness', () => {
    const input = makeValidInput();
    input.bloodGroup = '';
    input.bloodDonationWillingness = 'no';
    expect(validateRegistrationForm(input, DEFAULT_DEPARTMENTS, 'en').bloodGroup).toBeTruthy();

    input.bloodDonationWillingness = 'yes';
    expect(validateRegistrationForm(input, DEFAULT_DEPARTMENTS, 'en').bloodGroup).toBeTruthy();

    input.bloodGroup = 'O+';
    expect(validateRegistrationForm(input, DEFAULT_DEPARTMENTS, 'en').bloodGroup).toBeUndefined();
  });

  it('generates formatted registration IDs, unique QR tokens, and deterministic dedupe keys', async () => {
    expect(buildRegistrationId(42, 2026)).toBe('MC-2026-00042');
    const t1 = generateSecureQrToken();
    const t2 = generateSecureQrToken();
    expect(t1).toMatch(/^MCQR-[0-9A-F]{32}$/);
    expect(t1).not.toBe(t2);

    const k1 = await computeDedupeKey('+91 98470 12345', 'Lakshmi Menon', 'MEDICAMP-2026');
    const k2 = await computeDedupeKey('9847012345', 'lakshmi   menon', 'MEDICAMP-2026');
    expect(k1).toBe(k2);
  });
});
