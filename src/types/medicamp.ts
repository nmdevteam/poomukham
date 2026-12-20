export type Language = 'en' | 'ml';

export type GenderOption = 'male' | 'female' | 'other' | 'prefer_not_to_say';

export type BloodDonationWillingness = 'yes' | 'no' | 'maybe';

export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-' | 'unknown';

export type RegistrationStatus = 'registered' | 'checked_in' | 'completed';

export type MedicalConditionKey =
  | 'diabetes'
  | 'hypertension'
  | 'asthma'
  | 'heart_disease'
  | 'thyroid'
  | 'kidney_care'
  | 'allergies'
  | 'on_medication';

export interface BannerConfig {
  titleEn: string;
  titleMl: string;
  subtitleEn: string;
  subtitleMl: string;
  dateEn: string;
  dateMl: string;
  venueEn: string;
  venueMl: string;
  hoursEn: string;
  hoursMl: string;
  ctaEn: string;
  ctaMl: string;
  imageUrl: string;
  visible: boolean;
  updatedAt?: number;
}

export interface DepartmentConfig {
  id: string;
  order: number;
  nameEn: string;
  nameMl: string;
  descriptionEn: string;
  descriptionMl: string;
  doctorEn: string;
  doctorMl: string;
  roomLabel: string;
  active: boolean;
  showDoctor?: boolean;
}

export interface CampAnnouncement {
  id: string;
  title: string;
  titleMl?: string;
  description?: string;
  descriptionMl?: string;
  date?: string;
  dateMl?: string;
  venue?: string;
  venueMl?: string;
  hours?: string;
  hoursMl?: string;
  imageUrl?: string;
  status?: 'open' | 'upcoming' | 'closed';
  registrationOpen?: boolean;
  additionalInfo?: string;
  additionalInfoMl?: string;
  visible?: boolean;
  order?: number;
  updatedAt?: number;
}

export interface HeroConfig {
  imageUrl: string;
  altText?: string;
  useCustomImage: boolean;
  updatedAt?: number;
}

export interface CampSettings {
  banner: BannerConfig;
  departments: DepartmentConfig[];
  hero?: HeroConfig;
  hasLiveBanner?: boolean;
  announcements?: CampAnnouncement[];
}

export interface RegistrationFormInput {
  fullName: string;
  age: string;
  gender: GenderOption | '';
  mobile: string;
  email: string;
  place: string;
  emergencyContact: string;
  hasMedicalConditions: boolean | null;
  medicalConditions: MedicalConditionKey[];
  medicalNotes: string;
  selectedDepartments: string[];
  bloodDonationWillingness: BloodDonationWillingness | '';
  bloodGroup: BloodGroup | '';
  privacyConsent: boolean;
}

export interface RegistrationRecord {
  regKey?: string;
  registrationId: string;
  qrToken: string;
  fullName: string;
  age: number;
  gender: GenderOption;
  mobile: string;
  email?: string;
  place: string;
  emergencyContact?: string;
  hasMedicalConditions: boolean;
  medicalConditions: MedicalConditionKey[];
  medicalNotes?: string;
  selectedDepartments: string[];
  selectedDepartmentNamesEn: string[];
  selectedDepartmentNamesMl: string[];
  bloodDonationWillingness: BloodDonationWillingness;
  bloodGroup?: BloodGroup;
  privacyConsent: true;
  status: RegistrationStatus;
  language: Language;
  campEdition: string;
  createdAt: number;
}

export interface FormValidationErrors {
  fullName?: string;
  age?: string;
  gender?: string;
  mobile?: string;
  email?: string;
  place?: string;
  conditionsRequired?: string;
  hasMedicalConditions?: string;
  medicalConditions?: string;
  selectedDepartments?: string;
  bloodDonationWillingness?: string;
  bloodGroup?: string;
  privacyConsent?: string;
}
