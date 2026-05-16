// ─── Person (Graph Node) ────────────────────────────────────────────────────

export interface Person {
  id: string;

  // Names
  firstName: string;
  lastName: string;
  firstNameTamil?: string;
  lastNameTamil?: string;
  nickname?: string;
  maidenName?: string;

  // Demographics
  gender: 'male' | 'female' | 'other';
  isAlive: boolean;

  // Birth details — everything an astrologer needs
  dateOfBirth?: string;       // ISO 8601: YYYY-MM-DD
  timeOfBirth?: string;       // HH:MM (24h)
  placeOfBirth?: string;      // City/town name
  stateOfBirth?: string;
  countryOfBirth?: string;
  birthLatitude?: number;
  birthLongitude?: number;

  // Death details
  dateOfDeath?: string;
  placeOfDeath?: string;

  // Astrology / Jyotish fields
  zodiacSign?: string;        // Western zodiac (Aries, Taurus, etc.)
  nakshatra?: string;         // Birth star (Ashwini, Bharani, etc.)
  nakshatraPada?: number;     // 1-4
  rasi?: string;              // Moon sign (Mesha, Vrishabha, etc.)
  lagnam?: string;            // Ascendant / rising sign
  tithi?: string;             // Lunar day
  yogam?: string;             // Yoga at birth
  karanam?: string;           // Karana at birth
  tamilMonth?: string;        // Tamil calendar month
  tamilYear?: string;         // Tamil calendar year name

  // Current location
  currentCity?: string;
  currentState?: string;
  currentCountry?: string;
  currentLatitude?: number;
  currentLongitude?: number;

  // Life details
  occupation?: string;
  education?: string;
  bio?: string;
  email?: string;
  phone?: string;

  // Media
  photoUrl?: string;

  // Metadata
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Relationship (Graph Edge) ──────────────────────────────────────────────

export const RELATIONSHIP_TYPES = [
  'FATHER', 'MOTHER',
  'SON', 'DAUGHTER',
  'SPOUSE', 'EX_SPOUSE',
  'BROTHER', 'SISTER',
  'GRANDFATHER_PATERNAL', 'GRANDMOTHER_PATERNAL',
  'GRANDFATHER_MATERNAL', 'GRANDMOTHER_MATERNAL',
  'GRANDSON', 'GRANDDAUGHTER',
  'UNCLE_PATERNAL', 'UNCLE_MATERNAL',
  'AUNT_PATERNAL', 'AUNT_MATERNAL',
  'NEPHEW', 'NIECE',
  'COUSIN',
  'FATHER_IN_LAW', 'MOTHER_IN_LAW',
  'SON_IN_LAW', 'DAUGHTER_IN_LAW',
  'BROTHER_IN_LAW', 'SISTER_IN_LAW',
  'FRIEND',
  'GODPARENT', 'GODCHILD',
  'GUARDIAN', 'WARD',
  'OTHER',
] as const;

export type RelationshipType = (typeof RELATIONSHIP_TYPES)[number];

/** Tamil relationship names — maps English type to Tamil term */
export const TAMIL_RELATIONSHIP_NAMES: Record<string, string> = {
  FATHER: 'அப்பா',
  MOTHER: 'அம்மா',
  SON: 'மகன்',
  DAUGHTER: 'மகள்',
  SPOUSE: 'கணவர் / மனைவி',
  EX_SPOUSE: 'முன்னாள் துணைவர்',
  BROTHER: 'சகோதரன்',
  SISTER: 'சகோதரி',
  GRANDFATHER_PATERNAL: 'தாத்தா (தந்தை வழி)',
  GRANDMOTHER_PATERNAL: 'பாட்டி (தந்தை வழி)',
  GRANDFATHER_MATERNAL: 'தாத்தா (தாய் வழி)',
  GRANDMOTHER_MATERNAL: 'பாட்டி (தாய் வழி)',
  GRANDSON: 'பேரன்',
  GRANDDAUGHTER: 'பேத்தி',
  UNCLE_PATERNAL: 'சித்தப்பா / பெரியப்பா',
  UNCLE_MATERNAL: 'மாமா',
  AUNT_PATERNAL: 'அத்தை',
  AUNT_MATERNAL: 'சித்தி / பெரியம்மா',
  NEPHEW: 'மருமகன்',
  NIECE: 'மருமகள்',
  COUSIN: 'உறவினர்',
  FATHER_IN_LAW: 'மாமனார்',
  MOTHER_IN_LAW: 'மாமியார்',
  SON_IN_LAW: 'மருமகன்',
  DAUGHTER_IN_LAW: 'மருமகள்',
  BROTHER_IN_LAW: 'மைத்துனன் / அத்தான்',
  SISTER_IN_LAW: 'நாத்தனார் / கொழுந்தியாள்',
  FRIEND: 'நண்பர்',
  GODPARENT: 'ஆன்மீக பெற்றோர்',
  GODCHILD: 'ஆன்மீக குழந்தை',
  GUARDIAN: 'பாதுகாவலர்',
  WARD: 'பொறுப்பாளர்',
  OTHER: 'மற்றவை',
};

/** Inverse relationship lookup — so we can auto-create the reverse edge */
export const INVERSE_RELATIONSHIPS: Partial<Record<RelationshipType, RelationshipType>> = {
  FATHER: 'SON',      // if A is FATHER of B, then B is SON of A (adjusted by gender)
  MOTHER: 'SON',
  SON: 'FATHER',
  DAUGHTER: 'FATHER',
  SPOUSE: 'SPOUSE',
  EX_SPOUSE: 'EX_SPOUSE',
  BROTHER: 'BROTHER',
  SISTER: 'SISTER',
  GRANDFATHER_PATERNAL: 'GRANDSON',
  GRANDMOTHER_PATERNAL: 'GRANDSON',
  GRANDFATHER_MATERNAL: 'GRANDSON',
  GRANDMOTHER_MATERNAL: 'GRANDSON',
  GRANDSON: 'GRANDFATHER_PATERNAL',
  GRANDDAUGHTER: 'GRANDMOTHER_PATERNAL',
  UNCLE_PATERNAL: 'NEPHEW',
  UNCLE_MATERNAL: 'NEPHEW',
  AUNT_PATERNAL: 'NEPHEW',
  AUNT_MATERNAL: 'NEPHEW',
  NEPHEW: 'UNCLE_PATERNAL',
  NIECE: 'UNCLE_PATERNAL',
  COUSIN: 'COUSIN',
  FATHER_IN_LAW: 'SON_IN_LAW',
  MOTHER_IN_LAW: 'SON_IN_LAW',
  SON_IN_LAW: 'FATHER_IN_LAW',
  DAUGHTER_IN_LAW: 'MOTHER_IN_LAW',
  BROTHER_IN_LAW: 'BROTHER_IN_LAW',
  SISTER_IN_LAW: 'SISTER_IN_LAW',
  FRIEND: 'FRIEND',
};

export interface Relationship {
  id: string;
  fromPersonId: string;
  toPersonId: string;
  type: RelationshipType;
  typeTamil?: string;         // Custom Tamil label (overrides default)
  customLabel?: string;       // Any custom label the user wants
  startDate?: string;         // e.g. marriage date
  endDate?: string;
  notes?: string;
  createdAt: string;
}

// ─── Photo ──────────────────────────────────────────────────────────────────

export interface Photo {
  id: string;
  personId: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  caption?: string;
  isPrimary: boolean;
  uploadedAt: string;
}

// ─── Graph Query Types ──────────────────────────────────────────────────────

export interface GraphPath {
  nodes: Person[];
  edges: Relationship[];
}

export interface FamilyTreeNode {
  person: Person;
  spouse?: Person;
  children: FamilyTreeNode[];
  photos: Photo[];
}

export interface GeoCluster {
  latitude: number;
  longitude: number;
  country: string;
  state?: string;
  city?: string;
  persons: Pick<Person, 'id' | 'firstName' | 'lastName' | 'photoUrl'>[];
}

// ─── Users / Auth ───────────────────────────────────────────────────────────

export type UserRole = 'admin' | 'write' | 'read';

export const USER_ROLES: readonly UserRole[] = ['admin', 'write', 'read'] as const;

export interface User {
  id: string;
  email: string;
  name?: string;
  pictureUrl?: string;
  role: UserRole;
  linkedPersonId?: string | null;
  createdAt: string;
  lastLoginAt?: string | null;
}

export interface Session {
  token: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
}

// Express request augmentation — `req.user` is set by requireAuth middleware.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

// ─── API types ──────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
  };
}

export interface SearchQuery {
  q?: string;
  gender?: string;
  country?: string;
  state?: string;
  isAlive?: boolean;
  zodiacSign?: string;
  nakshatra?: string;
  limit?: number;
  offset?: number;
}
