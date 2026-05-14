export enum RequestStatus {
  PENDING = 'PENDING',
  EMAIL_VERIFIED = 'EMAIL_VERIFIED',
  IN_PROGRESS = 'IN_PROGRESS',
  SUBMITTED = 'SUBMITTED',
  UNDER_REVIEW = 'UNDER_REVIEW',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED',
}

export enum PathStep {
  IDENTIFICATION = 'IDENTIFICATION',
  PERSONAL = 'PERSONAL',
  PROFESSIONAL = 'PROFESSIONAL',
  FINANCIAL = 'FINANCIAL',
  AGENCY = 'AGENCY',
  DOCUMENTS = 'DOCUMENTS',
  OFFRE = 'OFFRE',
  RECAP = 'RECAP',
  SUBMITTED = 'SUBMITTED',
}

export enum AdminRole {
  AGENT = 'AGENT',
  MANAGER = 'MANAGER',
  SUPER_ADMIN = 'SUPER_ADMIN',
}

export enum ActionType {
  CREATED = 'CREATED',
  SUBMITTED = 'SUBMITTED',
  UNDER_REVIEW = 'UNDER_REVIEW',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  EMAIL_SENT = 'EMAIL_SENT',
  NOTE_ADDED = 'NOTE_ADDED',
  STATUS_CHANGED = 'STATUS_CHANGED',
}

export enum DocumentType {
  RECTO = 'RECTO',
  VERSO = 'VERSO',
  OTHER = 'OTHER',
}

export enum UploadMethod {
  DIRECT = 'DIRECT',
  QR_CODE = 'QR_CODE',
  EMAIL = 'EMAIL',
}

export interface FamilySituation {
  id: string;
  libelle: string;
}

export interface PersonalInformation {
  id: string;
  nom: string;
  prenom: string;
  cin: string;
  dateBirth: string;
  numTel: string;
  adresse: string;
  ville: string;
  codePostal: string;
  americanite: boolean;
  sexe: string;
  nombreEnfants?: number;
  familySituation?: FamilySituation;
}

export interface ProfessionalInformation {
  id: string;
  isProfessional: boolean;
  activite?: string;
  secteur?: string;
  employeur?: string;
  adresseEmployeur?: string;
}

export interface FinancialInformation {
  id: string;
  salaire: number;
  autreRevenu: number;
}

export interface Document {
  id: string;
  fileName: string;
  storageKey: string;
  fileSize: number;
  documentType: DocumentType;
  uploadMethod: UploadMethod;
  uploadedAt: string;
}

export interface Agency {
  id: string;
  name: string;
  address: string;
  city: string;
  code: string;
}

export interface Offre {
  offerId: string;
  libelle: string;
  price: number;
  codeOffre: string;
  packType: string;
}

export interface AccountType {
  id: string;
  libelle: string;
  code: string;
}

export interface AccountNature {
  id: string;
  libelle: string;
  code: string;
}

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  role: AdminRole;
  firstName: string;
  lastName: string;
}

export interface RequestAction {
  id: string;
  actionType: ActionType;
  comment?: string;
  details?: string;
  actionDate: string;
  adminUser?: AdminUser;
}

export interface Request {
  id: string;
  email: string;
  nomJeuneFille?: string;
  pathStep: PathStep;
  status: RequestStatus;
  acceptedPDD: boolean;
  rejectionReason?: string;
  adminComment?: string;
  clientNotified: boolean;
  submittedAt?: string;
  createdAt: string;
  updatedAt: string;
  agency?: Agency;
  offre?: Offre;
  accountType?: AccountType;
  accountNature?: AccountNature;
  personalInformation?: PersonalInformation;
  professionalInformation?: ProfessionalInformation;
  financialInformation?: FinancialInformation;
  documents?: Document[];
}

export interface DashboardStats {
  total: number;
  pending: number;
  submitted: number;
  underReview: number;
  approved: number;
  rejected: number;
  todaySubmissions: number;
}

export interface ChecklistItem {
  id: string;
  code: string;
  label: string;
  description?: string;
  required?: boolean;
}

export interface CinVerificationStatus {
  verified: boolean;
  verificationDate?: string;
}

export interface ClientUser {
  id: string;
  email: string;
  emailVerified: boolean;
  createdAt: string;
}
