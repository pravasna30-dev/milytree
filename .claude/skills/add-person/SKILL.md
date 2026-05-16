---
name: add-person
description: Add a new person to the MilyTree family graph from a natural-language request like "add Narasimhan Seshadri as my paternal grandfather", "my cousin Priya was born in 1995 in Chennai", or "add my wife Latha". Resolves the relationship to the existing root person (the user), creates the Person row + the relationship edge (and its inverse), and follows up to fill astrology and geo fields. Also handles bulk additions and self-updates its field list when the Person schema grows.
---

# add-person skill

## When to use
Trigger on any prompt that asks to add, register, record, or insert a person into the family tree. Examples:
- "Add Narasimhan Seshadri as my paternal grandfather"
- "My cousin Priya was born in 1995 in Chennai, add her"
- "Register my mother-in-law Kamala, born in Madurai, nakshatra is Rohini"
- "Add three siblings: Ravi, Suresh, Geetha"

## Before you start
**Always re-read `server/types.ts` (the `Person` interface and `RELATIONSHIP_TYPES`) before constructing the request.** The schema may have grown since this skill was written. If you find a field not listed in the "Tracked fields" section below, update this SKILL.md to include it (see "Self-maintenance" at the bottom).

## Procedure

### Step 1 — Identify the root person (the user)
The user refers to relatives possessively ("my grandfather", "my wife"). Find the user's own Person record:
1. `GET /api/persons/search?q=<user's name>` if you know it, OR
2. Check `data/seed.ts` or recent CLI output for the root person, OR
3. **Ask the user once** if you can't determine it: "Which Person record represents you?" — then remember for the rest of the session.

### Step 2 — Parse the request
Extract from the natural-language input:
- **Names** (first, last, Tamil if given)
- **Relationship to the user** — map to one of `RELATIONSHIP_TYPES` in `server/types.ts`
- **Gender** — infer from relationship word when possible (grandfather→male, aunt→female). Confirm if ambiguous.
- **Any other tracked fields** mentioned inline (birth date, place, nakshatra, etc.)

Relationship mapping cheatsheet (common English → `RELATIONSHIP_TYPES`):
| User says | Use type | Inverse for the user |
|---|---|---|
| paternal grandfather / father's father / தாத்தா (தந்தை வழி) | `GRANDFATHER_PATERNAL` | `GRANDSON` or `GRANDDAUGHTER` |
| maternal grandfather / mother's father | `GRANDFATHER_MATERNAL` | `GRANDSON`/`GRANDDAUGHTER` |
| paternal grandmother | `GRANDMOTHER_PATERNAL` | `GRANDSON`/`GRANDDAUGHTER` |
| maternal grandmother | `GRANDMOTHER_MATERNAL` | `GRANDSON`/`GRANDDAUGHTER` |
| father / dad / அப்பா | `FATHER` | `SON`/`DAUGHTER` |
| mother / mom / அம்மா | `MOTHER` | `SON`/`DAUGHTER` |
| wife / husband / spouse | `SPOUSE` | `SPOUSE` |
| son / daughter | `SON`/`DAUGHTER` | `FATHER`/`MOTHER` |
| brother / sister | `BROTHER`/`SISTER` | `BROTHER`/`SISTER` |
| paternal uncle (father's brother) | `UNCLE_PATERNAL` | `NEPHEW`/`NIECE` |
| maternal uncle (mother's brother) / மாமா | `UNCLE_MATERNAL` | `NEPHEW`/`NIECE` |
| paternal aunt / அத்தை | `AUNT_PATERNAL` | `NEPHEW`/`NIECE` |
| maternal aunt | `AUNT_MATERNAL` | `NEPHEW`/`NIECE` |
| cousin | `COUSIN` | `COUSIN` |
| father-in-law / மாமனார் | `FATHER_IN_LAW` | `SON_IN_LAW`/`DAUGHTER_IN_LAW` |
| mother-in-law / மாமியார் | `MOTHER_IN_LAW` | `SON_IN_LAW`/`DAUGHTER_IN_LAW` |

If the relationship is ambiguous (just "uncle" — paternal or maternal?), ask once.

### Step 3 — Create the Person via API
Prefer the running server. Make a single POST:
```
POST http://localhost:3001/api/persons
Content-Type: application/json

{
  "firstName": "Narasimhan",
  "lastName": "Seshadri",
  "gender": "male",
  "isAlive": false,
  ...any other fields gathered...
}
```
If the server isn't running, fall back to the CLI: `npm run cli -- add ...` (check `cli/index.ts` for current flags).

### Step 4 — Create the relationship + inverse
The relationship direction is **from the new person → to the user** for ancestor types (grandfather→user), and the inverse goes user→new person.
```
POST http://localhost:3001/api/relationships
{
  "fromPersonId": "<new person id>",
  "toPersonId": "<user's id>",
  "type": "GRANDFATHER_PATERNAL"
}
```
Then create the inverse:
```
POST http://localhost:3001/api/relationships
{
  "fromPersonId": "<user's id>",
  "toPersonId": "<new person id>",
  "type": "GRANDSON"  // or GRANDDAUGHTER based on user's gender
}
```
*If the API auto-creates the inverse (check `server/routes/relationships.ts`), skip the second POST.*

### Step 5 — Follow up on missing high-value fields
After creating the bare record, ask **one focused question** about whichever group is most relevant and missing:
- **Astrology** (if any astrology field is empty and the user cares): "Want to add nakshatra / rasi / lagnam for Narasimhan?"
- **Birth details** (if dob/place is empty): "Do you know when and where he was born?"
- **Tamil names** (if Tamil fields are empty): "What's his name in Tamil? (e.g., நரசிம்மன் சேஷாத்ரி)"
- **Geo** (if no location): "Where did he live / where is he now?"

Don't dump all four questions at once — one round at a time.

### Step 6 — Report
End with a one-line confirmation: "Added Narasimhan Seshadri as your paternal grandfather (id: …). Relationship + inverse created."

## Tracked fields (mirror of `server/types.ts` Person interface)

**As of 2026-05-15** — re-read `server/types.ts` and update this list when the schema changes.

### Identity
- `firstName` *(required)*, `lastName` *(required)*
- `firstNameTamil`, `lastNameTamil`, `nickname`, `maidenName`

### Demographics
- `gender` *(required: 'male' | 'female' | 'other')*
- `isAlive` *(required: boolean)*

### Birth
- `dateOfBirth` (YYYY-MM-DD)
- `timeOfBirth` (HH:MM, 24h)
- `placeOfBirth`, `stateOfBirth`, `countryOfBirth`
- `birthLatitude`, `birthLongitude`

### Death
- `dateOfDeath`, `placeOfDeath`

### Astrology / Jyotish
- `zodiacSign` (Western)
- `nakshatra`, `nakshatraPada` (1-4)
- `rasi`, `lagnam`, `tithi`, `yogam`, `karanam`
- `tamilMonth`, `tamilYear`

### Current location
- `currentCity`, `currentState`, `currentCountry`
- `currentLatitude`, `currentLongitude`

### Life
- `occupation`, `education`, `bio`, `email`, `phone`

### Media / meta
- `photoUrl`, `notes`

## Self-maintenance

**When you notice the Person interface has new fields not in the list above:**
1. Add the new field(s) to the appropriate group in "Tracked fields" with a one-line description and any constraints.
2. If the field is high-value for follow-up (e.g., `gotra`, `pravara`, `currentWorkplace`), add it to Step 5's follow-up rotation.
3. Update the "As of" date at the top of "Tracked fields".

**When you notice new relationship types in `RELATIONSHIP_TYPES`:**
1. Add a row to the mapping table in Step 2 with the natural-language phrasing the user is likely to use.

This skill should grow with the schema — it's the single source of truth for how natural-language person additions become well-formed records.

## Example end-to-end

> User: "add Narasimhan Seshadri as my paternal grandfather"

1. Resolve user → finds user id `usr_abc`, gender male.
2. Parse → first="Narasimhan", last="Seshadri", relationship=`GRANDFATHER_PATERNAL`, gender=male, isAlive=false (grandfather, usually deceased — confirm).
3. POST `/api/persons` → returns id `p_xyz`.
4. POST `/api/relationships` `{from: p_xyz, to: usr_abc, type: GRANDFATHER_PATERNAL}` and inverse `{from: usr_abc, to: p_xyz, type: GRANDSON}`.
5. Ask: "Do you know his birth/death years, or his nakshatra?"
6. Report: "Added Narasimhan Seshadri as your paternal grandfather. Want to add Tamil name (நரசிம்மன் சேஷாத்ரி) next?"
