// Frontend mirrors of server types — keeps the frontend self-contained

export interface Person {
  id: string;
  firstName: string;
  lastName: string;
  firstNameTamil?: string;
  lastNameTamil?: string;
  nickname?: string;
  maidenName?: string;
  gender: 'male' | 'female' | 'other';
  isAlive: boolean;
  dateOfBirth?: string;
  timeOfBirth?: string;
  placeOfBirth?: string;
  stateOfBirth?: string;
  countryOfBirth?: string;
  birthLatitude?: number;
  birthLongitude?: number;
  dateOfDeath?: string;
  placeOfDeath?: string;
  zodiacSign?: string;
  nakshatra?: string;
  nakshatraPada?: number;
  rasi?: string;
  lagnam?: string;
  tithi?: string;
  yogam?: string;
  karanam?: string;
  tamilMonth?: string;
  tamilYear?: string;
  currentCity?: string;
  currentState?: string;
  currentCountry?: string;
  currentLatitude?: number;
  currentLongitude?: number;
  occupation?: string;
  education?: string;
  bio?: string;
  email?: string;
  phone?: string;
  photoUrl?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Relationship {
  id: string;
  fromPersonId: string;
  toPersonId: string;
  type: string;
  typeTamil?: string;
  customLabel?: string;
  startDate?: string;
  endDate?: string;
  notes?: string;
  createdAt: string;
}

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
  persons: { id: string; firstName: string; lastName: string; photoUrl?: string }[];
}

export interface Stats {
  totalPersons: number;
  alivePersons: number;
  deceasedPersons: number;
  totalRelationships: number;
  totalPhotos: number;
  countries: string[];
  countryCount: number;
}

export interface GraphPath {
  nodes: Person[];
  edges: Relationship[];
}

export type UserRole = 'admin' | 'write' | 'read';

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
