/**
 * Seed the database with sample family tree data.
 * Run: npm run db:seed
 */

import { v4 as uuid } from 'uuid';
import { getDb } from './schema.js';
import { createPerson, createRelationship } from './graph.js';
import type { RelationshipType } from '../types.js';
import { TAMIL_RELATIONSHIP_NAMES } from '../types.js';

console.log('🌱 Seeding MilyTree database...\n');

// Initialize DB
getDb();

// ─── Sample family: 3 generations ───────────────────────────────────────────

const ids = {
  grandpaPaternal: uuid(),
  grandmaPaternal: uuid(),
  grandpaMaternal: uuid(),
  grandmaMaternal: uuid(),
  father: uuid(),
  mother: uuid(),
  uncle: uuid(),
  aunt: uuid(),
  me: uuid(),
  sister: uuid(),
  cousin: uuid(),
  spouse: uuid(),
  child1: uuid(),
  child2: uuid(),
};

// Generation 1: Grandparents
createPerson({
  id: ids.grandpaPaternal,
  firstName: 'Raman',
  lastName: 'Krishnan',
  firstNameTamil: 'ராமன்',
  lastNameTamil: 'கிருஷ்ணன்',
  gender: 'male',
  isAlive: false,
  dateOfBirth: '1935-03-15',
  timeOfBirth: '05:30',
  placeOfBirth: 'Kumbakonam',
  stateOfBirth: 'Tamil Nadu',
  countryOfBirth: 'India',
  birthLatitude: 10.9617,
  birthLongitude: 79.3881,
  dateOfDeath: '2005-11-20',
  zodiacSign: 'Pisces',
  nakshatra: 'Uttara Phalguni',
  rasi: 'Simha',
  occupation: 'Temple Priest',
});

createPerson({
  id: ids.grandmaPaternal,
  firstName: 'Lakshmi',
  lastName: 'Krishnan',
  firstNameTamil: 'லட்சுமி',
  lastNameTamil: 'கிருஷ்ணன்',
  gender: 'female',
  isAlive: false,
  dateOfBirth: '1940-07-22',
  timeOfBirth: '14:15',
  placeOfBirth: 'Thanjavur',
  stateOfBirth: 'Tamil Nadu',
  countryOfBirth: 'India',
  birthLatitude: 10.7870,
  birthLongitude: 79.1378,
  dateOfDeath: '2018-02-14',
  zodiacSign: 'Cancer',
  nakshatra: 'Pushya',
  rasi: 'Kataka',
  occupation: 'Homemaker',
});

createPerson({
  id: ids.grandpaMaternal,
  firstName: 'Subramanian',
  lastName: 'Pillai',
  firstNameTamil: 'சுப்ரமணியன்',
  lastNameTamil: 'பிள்ளை',
  gender: 'male',
  isAlive: false,
  dateOfBirth: '1932-12-01',
  timeOfBirth: '03:45',
  placeOfBirth: 'Madurai',
  stateOfBirth: 'Tamil Nadu',
  countryOfBirth: 'India',
  birthLatitude: 9.9252,
  birthLongitude: 78.1198,
  dateOfDeath: '2010-06-30',
  zodiacSign: 'Sagittarius',
  nakshatra: 'Moola',
  rasi: 'Dhanus',
  occupation: 'School Teacher',
});

createPerson({
  id: ids.grandmaMaternal,
  firstName: 'Meenakshi',
  lastName: 'Pillai',
  firstNameTamil: 'மீனாட்சி',
  lastNameTamil: 'பிள்ளை',
  gender: 'female',
  isAlive: true,
  dateOfBirth: '1938-04-10',
  timeOfBirth: '08:20',
  placeOfBirth: 'Thirunelveli',
  stateOfBirth: 'Tamil Nadu',
  countryOfBirth: 'India',
  birthLatitude: 8.7139,
  birthLongitude: 77.7567,
  zodiacSign: 'Aries',
  nakshatra: 'Bharani',
  rasi: 'Mesha',
  occupation: 'Homemaker',
  currentCity: 'Chennai',
  currentState: 'Tamil Nadu',
  currentCountry: 'India',
});

// Generation 2: Parents, uncle, aunt
createPerson({
  id: ids.father,
  firstName: 'Venkatesh',
  lastName: 'Krishnan',
  firstNameTamil: 'வெங்கடேஷ்',
  lastNameTamil: 'கிருஷ்ணன்',
  gender: 'male',
  isAlive: true,
  dateOfBirth: '1965-08-12',
  timeOfBirth: '06:45',
  placeOfBirth: 'Chennai',
  stateOfBirth: 'Tamil Nadu',
  countryOfBirth: 'India',
  birthLatitude: 13.0827,
  birthLongitude: 80.2707,
  zodiacSign: 'Leo',
  nakshatra: 'Magha',
  rasi: 'Simha',
  occupation: 'Engineer',
  currentCity: 'Chennai',
  currentState: 'Tamil Nadu',
  currentCountry: 'India',
});

createPerson({
  id: ids.mother,
  firstName: 'Kavitha',
  lastName: 'Krishnan',
  firstNameTamil: 'கவிதா',
  lastNameTamil: 'கிருஷ்ணன்',
  maidenName: 'Pillai',
  gender: 'female',
  isAlive: true,
  dateOfBirth: '1968-11-05',
  timeOfBirth: '10:30',
  placeOfBirth: 'Coimbatore',
  stateOfBirth: 'Tamil Nadu',
  countryOfBirth: 'India',
  birthLatitude: 11.0168,
  birthLongitude: 76.9558,
  zodiacSign: 'Scorpio',
  nakshatra: 'Anuradha',
  rasi: 'Vrischika',
  occupation: 'Teacher',
  currentCity: 'Chennai',
  currentState: 'Tamil Nadu',
  currentCountry: 'India',
});

createPerson({
  id: ids.uncle,
  firstName: 'Gopal',
  lastName: 'Krishnan',
  firstNameTamil: 'கோபால்',
  lastNameTamil: 'கிருஷ்ணன்',
  gender: 'male',
  isAlive: true,
  dateOfBirth: '1970-02-28',
  timeOfBirth: '16:00',
  placeOfBirth: 'Chennai',
  stateOfBirth: 'Tamil Nadu',
  countryOfBirth: 'India',
  birthLatitude: 13.0827,
  birthLongitude: 80.2707,
  zodiacSign: 'Pisces',
  nakshatra: 'Revati',
  rasi: 'Meena',
  occupation: 'Doctor',
  currentCity: 'Singapore',
  currentCountry: 'Singapore',
  currentLatitude: 1.3521,
  currentLongitude: 103.8198,
});

createPerson({
  id: ids.aunt,
  firstName: 'Priya',
  lastName: 'Pillai',
  firstNameTamil: 'பிரியா',
  lastNameTamil: 'பிள்ளை',
  gender: 'female',
  isAlive: true,
  dateOfBirth: '1972-09-18',
  placeOfBirth: 'Madurai',
  stateOfBirth: 'Tamil Nadu',
  countryOfBirth: 'India',
  birthLatitude: 9.9252,
  birthLongitude: 78.1198,
  occupation: 'Accountant',
  currentCity: 'London',
  currentCountry: 'United Kingdom',
  currentLatitude: 51.5074,
  currentLongitude: -0.1278,
});

// Generation 3: Me, siblings, cousins, spouse, children
createPerson({
  id: ids.me,
  firstName: 'Arun',
  lastName: 'Krishnan',
  firstNameTamil: 'அருண்',
  lastNameTamil: 'கிருஷ்ணன்',
  gender: 'male',
  isAlive: true,
  dateOfBirth: '1992-06-15',
  timeOfBirth: '04:20',
  placeOfBirth: 'Chennai',
  stateOfBirth: 'Tamil Nadu',
  countryOfBirth: 'India',
  birthLatitude: 13.0827,
  birthLongitude: 80.2707,
  zodiacSign: 'Gemini',
  nakshatra: 'Ardra',
  rasi: 'Mithuna',
  lagnam: 'Vrishabha',
  occupation: 'Software Engineer',
  currentCity: 'San Francisco',
  currentState: 'California',
  currentCountry: 'United States',
  currentLatitude: 37.7749,
  currentLongitude: -122.4194,
  bio: 'Building the family tree one node at a time.',
});

createPerson({
  id: ids.sister,
  firstName: 'Deepa',
  lastName: 'Krishnan',
  firstNameTamil: 'தீபா',
  lastNameTamil: 'கிருஷ்ணன்',
  gender: 'female',
  isAlive: true,
  dateOfBirth: '1995-01-20',
  placeOfBirth: 'Chennai',
  stateOfBirth: 'Tamil Nadu',
  countryOfBirth: 'India',
  birthLatitude: 13.0827,
  birthLongitude: 80.2707,
  zodiacSign: 'Aquarius',
  nakshatra: 'Shatabhisha',
  occupation: 'Data Scientist',
  currentCity: 'Toronto',
  currentCountry: 'Canada',
  currentLatitude: 43.6532,
  currentLongitude: -79.3832,
});

createPerson({
  id: ids.cousin,
  firstName: 'Vikram',
  lastName: 'Krishnan',
  firstNameTamil: 'விக்ரம்',
  lastNameTamil: 'கிருஷ்ணன்',
  gender: 'male',
  isAlive: true,
  dateOfBirth: '1998-05-10',
  placeOfBirth: 'Singapore',
  countryOfBirth: 'Singapore',
  birthLatitude: 1.3521,
  birthLongitude: 103.8198,
  occupation: 'Student',
  currentCity: 'Singapore',
  currentCountry: 'Singapore',
});

createPerson({
  id: ids.spouse,
  firstName: 'Ananya',
  lastName: 'Krishnan',
  firstNameTamil: 'அனன்யா',
  lastNameTamil: 'கிருஷ்ணன்',
  maidenName: 'Sharma',
  gender: 'female',
  isAlive: true,
  dateOfBirth: '1993-09-03',
  placeOfBirth: 'Mumbai',
  stateOfBirth: 'Maharashtra',
  countryOfBirth: 'India',
  birthLatitude: 19.0760,
  birthLongitude: 72.8777,
  zodiacSign: 'Virgo',
  occupation: 'UX Designer',
  currentCity: 'San Francisco',
  currentState: 'California',
  currentCountry: 'United States',
  currentLatitude: 37.7749,
  currentLongitude: -122.4194,
});

createPerson({
  id: ids.child1,
  firstName: 'Karthik',
  lastName: 'Krishnan',
  firstNameTamil: 'கார்த்திக்',
  lastNameTamil: 'கிருஷ்ணன்',
  gender: 'male',
  isAlive: true,
  dateOfBirth: '2022-12-25',
  timeOfBirth: '02:15',
  placeOfBirth: 'San Francisco',
  stateOfBirth: 'California',
  countryOfBirth: 'United States',
  birthLatitude: 37.7749,
  birthLongitude: -122.4194,
  zodiacSign: 'Capricorn',
  nakshatra: 'Uttara Ashadha',
});

createPerson({
  id: ids.child2,
  firstName: 'Maya',
  lastName: 'Krishnan',
  firstNameTamil: 'மாயா',
  lastNameTamil: 'கிருஷ்ணன்',
  gender: 'female',
  isAlive: true,
  dateOfBirth: '2025-03-08',
  timeOfBirth: '11:45',
  placeOfBirth: 'San Francisco',
  stateOfBirth: 'California',
  countryOfBirth: 'United States',
  birthLatitude: 37.7749,
  birthLongitude: -122.4194,
  zodiacSign: 'Pisces',
});

// ─── Relationships ──────────────────────────────────────────────────────────

function addRel(from: string, to: string, type: RelationshipType) {
  createRelationship({
    id: uuid(),
    fromPersonId: from,
    toPersonId: to,
    type,
    typeTamil: TAMIL_RELATIONSHIP_NAMES[type] || null,
    createdAt: new Date().toISOString(),
  });
}

// Grandparents -> Parents
addRel(ids.grandpaPaternal, ids.father, 'FATHER');
addRel(ids.grandmaPaternal, ids.father, 'MOTHER');
addRel(ids.grandpaPaternal, ids.uncle, 'FATHER');
addRel(ids.grandmaPaternal, ids.uncle, 'MOTHER');

addRel(ids.grandpaMaternal, ids.mother, 'FATHER');
addRel(ids.grandmaMaternal, ids.mother, 'MOTHER');
addRel(ids.grandpaMaternal, ids.aunt, 'FATHER');
addRel(ids.grandmaMaternal, ids.aunt, 'MOTHER');

// Grandparent spouses
addRel(ids.grandpaPaternal, ids.grandmaPaternal, 'SPOUSE');
addRel(ids.grandmaPaternal, ids.grandpaPaternal, 'SPOUSE');
addRel(ids.grandpaMaternal, ids.grandmaMaternal, 'SPOUSE');
addRel(ids.grandmaMaternal, ids.grandpaMaternal, 'SPOUSE');

// Parents -> Me and sister
addRel(ids.father, ids.me, 'FATHER');
addRel(ids.mother, ids.me, 'MOTHER');
addRel(ids.father, ids.sister, 'FATHER');
addRel(ids.mother, ids.sister, 'MOTHER');

// Parent spouses
addRel(ids.father, ids.mother, 'SPOUSE');
addRel(ids.mother, ids.father, 'SPOUSE');

// Uncle -> Cousin
addRel(ids.uncle, ids.cousin, 'FATHER');

// Me -> Spouse and children
addRel(ids.me, ids.spouse, 'SPOUSE');
addRel(ids.spouse, ids.me, 'SPOUSE');
addRel(ids.me, ids.child1, 'FATHER');
addRel(ids.me, ids.child2, 'FATHER');
addRel(ids.spouse, ids.child1, 'MOTHER');
addRel(ids.spouse, ids.child2, 'MOTHER');

// Siblings
addRel(ids.me, ids.sister, 'BROTHER');
addRel(ids.sister, ids.me, 'SISTER');
addRel(ids.father, ids.uncle, 'BROTHER');
addRel(ids.uncle, ids.father, 'BROTHER');
addRel(ids.mother, ids.aunt, 'SISTER');
addRel(ids.aunt, ids.mother, 'SISTER');

console.log('✅ Seed data created successfully!');
console.log(`   Created ${Object.keys(ids).length} persons`);
console.log('   Run "npm run dev" to start the app\n');

process.exit(0);
