import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';
import { RegistrationSuccessPass } from '../components/RegistrationSuccessPass';
import { DEFAULT_BANNER_CONFIG, DEFAULT_DEPARTMENTS } from '../data/defaults';
import { SUCCESS_MESSAGE_EN, SUCCESS_MESSAGE_ML } from '../i18n/translations';
import type { RegistrationRecord } from '../types/medicamp';

vi.mock('qrcode', () => ({
  default: {
    toDataURL: vi.fn().mockResolvedValue('data:image/png;base64,iVBORw0KGgo='),
  },
}));

describe('MEDICAMP bilingual UI and registration workflow', () => {
  it('switches instantly between Malayalam and English and renders exactly 10 configurable departments with max 2 limit', () => {
    render(<App />);

    // Default starts in Malayalam
    expect(screen.getByText('സൗജന്യ മൾട്ടി-സ്പെഷ്യാലിറ്റി മെഡിക്കൽ ക്യാമ്പ് 2026')).toBeInTheDocument();

    // Instant switch to English
    const toggleBtn = screen.getByTestId('language-toggle-btn');
    fireEvent.click(toggleBtn);
    expect(screen.getByText('Community Multi-Specialty Medical Camp 2026')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Section 1 — Personal Details' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Section 2 — Medical Details' })
    ).toBeInTheDocument();

    // Exactly 10 department selection buttons in the form
    const deptButtons = DEFAULT_DEPARTMENTS.map((d) =>
      screen.getByTestId(`dept-option-${d.id}`)
    );
    expect(deptButtons).toHaveLength(10);

    // Select 2 departments and verify 3rd is disabled
    fireEvent.click(deptButtons[0]);
    fireEvent.click(deptButtons[1]);
    expect(screen.getByTestId('dept-selection-counter')).toHaveTextContent('2 / 2');
    expect(deptButtons[2]).toBeDisabled();
  });

  it('displays the exact required Malayalam and English success message and QR pass actions', async () => {
    const sampleRecord: RegistrationRecord = {
      registrationId: 'MC-2026-00017',
      qrToken: 'MCQR-0123456789ABCDEF0123456789ABCDEF',
      fullName: 'Arjun Raj',
      age: 35,
      gender: 'male',
      mobile: '9847098765',
      place: 'Thrissur',
      hasMedicalConditions: false,
      medicalConditions: [],
      selectedDepartments: ['general-medicine', 'ophthalmology'],
      selectedDepartmentNamesEn: ['General Medicine', 'Ophthalmology (Eye Care)'],
      selectedDepartmentNamesMl: ['ജനറൽ മെഡിസിൻ', 'ഒഫ്താൽമോളജി (നേത്രരോഗ വിഭാഗം)'],
      bloodDonationWillingness: 'yes',
      bloodGroup: 'B+',
      privacyConsent: true,
      status: 'registered',
      language: 'ml',
      campEdition: 'MEDICAMP-2026',
      createdAt: Date.now(),
    };

    const onAnother = vi.fn();
    render(
      <RegistrationSuccessPass
        record={sampleRecord}
        banner={DEFAULT_BANNER_CONFIG}
        language="ml"
        onRegisterAnother={onAnother}
      />
    );

    expect(screen.getByText(SUCCESS_MESSAGE_ML)).toBeInTheDocument();
    expect(screen.getByText(SUCCESS_MESSAGE_EN)).toBeInTheDocument();
    expect(screen.getByTestId('success-registration-id')).toHaveTextContent('MC-2026-00017');

    await waitFor(() => {
      expect(screen.getByAltText('QR Code for MC-2026-00017')).toBeInTheDocument();
    });
  });
});
