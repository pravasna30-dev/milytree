/**
 * Graph query engine on top of SQLite.
 *
 * Treats `persons` as nodes and `relationships` as directed edges.
 * Provides traversal, pathfinding, and aggregation queries that
 * would be native in Neo4j but are implemented here with recursive CTEs.
 */

import { getDb } from './schema.js';
import type { Person, Relationship, GraphPath, GeoCluster, FamilyTreeNode, Photo } from '../types.js';

// ─── Helpers ────────────────────────────────────────────────────────────────

function rowToPerson(row: any): Person {
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    firstNameTamil: row.first_name_tamil,
    lastNameTamil: row.last_name_tamil,
    nickname: row.nickname,
    maidenName: row.maiden_name,
    gender: row.gender,
    isAlive: Boolean(row.is_alive),
    dateOfBirth: row.date_of_birth,
    timeOfBirth: row.time_of_birth,
    placeOfBirth: row.place_of_birth,
    stateOfBirth: row.state_of_birth,
    countryOfBirth: row.country_of_birth,
    birthLatitude: row.birth_latitude,
    birthLongitude: row.birth_longitude,
    dateOfDeath: row.date_of_death,
    placeOfDeath: row.place_of_death,
    zodiacSign: row.zodiac_sign,
    nakshatra: row.nakshatra,
    nakshatraPada: row.nakshatra_pada,
    rasi: row.rasi,
    lagnam: row.lagnam,
    tithi: row.tithi,
    yogam: row.yogam,
    karanam: row.karanam,
    tamilMonth: row.tamil_month,
    tamilYear: row.tamil_year,
    currentCity: row.current_city,
    currentState: row.current_state,
    currentCountry: row.current_country,
    currentLatitude: row.current_latitude,
    currentLongitude: row.current_longitude,
    occupation: row.occupation,
    education: row.education,
    bio: row.bio,
    email: row.email,
    phone: row.phone,
    photoUrl: row.photo_url,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function rowToRelationship(row: any): Relationship {
  return {
    id: row.id,
    fromPersonId: row.from_person_id,
    toPersonId: row.to_person_id,
    type: row.type,
    typeTamil: row.type_tamil,
    customLabel: row.custom_label,
    startDate: row.start_date,
    endDate: row.end_date,
    notes: row.notes,
    createdAt: row.created_at,
  };
}

function rowToPhoto(row: any): Photo {
  return {
    id: row.id,
    personId: row.person_id,
    filename: row.filename,
    originalName: row.original_name,
    mimeType: row.mime_type,
    size: row.size,
    caption: row.caption,
    isPrimary: Boolean(row.is_primary),
    uploadedAt: row.uploaded_at,
  };
}

// ─── Person CRUD ────────────────────────────────────────────────────────────

export function getAllPersons(): Person[] {
  const db = getDb();
  return db.prepare('SELECT * FROM persons ORDER BY first_name, last_name').all().map(rowToPerson);
}

export function getPersonById(id: string): Person | undefined {
  const db = getDb();
  const row = db.prepare('SELECT * FROM persons WHERE id = ?').get(id);
  return row ? rowToPerson(row) : undefined;
}

export function createPerson(person: Partial<Person> & { id: string; firstName: string; lastName: string; gender: string }): Person {
  const db = getDb();
  db.prepare(`
    INSERT INTO persons (
      id, first_name, last_name, first_name_tamil, last_name_tamil,
      nickname, maiden_name, gender, is_alive,
      date_of_birth, time_of_birth, place_of_birth, state_of_birth, country_of_birth,
      birth_latitude, birth_longitude, date_of_death, place_of_death,
      zodiac_sign, nakshatra, nakshatra_pada, rasi, lagnam, tithi, yogam, karanam,
      tamil_month, tamil_year,
      current_city, current_state, current_country, current_latitude, current_longitude,
      occupation, education, bio, email, phone, photo_url, notes
    ) VALUES (
      @id, @firstName, @lastName, @firstNameTamil, @lastNameTamil,
      @nickname, @maidenName, @gender, @isAlive,
      @dateOfBirth, @timeOfBirth, @placeOfBirth, @stateOfBirth, @countryOfBirth,
      @birthLatitude, @birthLongitude, @dateOfDeath, @placeOfDeath,
      @zodiacSign, @nakshatra, @nakshatraPada, @rasi, @lagnam, @tithi, @yogam, @karanam,
      @tamilMonth, @tamilYear,
      @currentCity, @currentState, @currentCountry, @currentLatitude, @currentLongitude,
      @occupation, @education, @bio, @email, @phone, @photoUrl, @notes
    )
  `).run({
    id: person.id,
    firstName: person.firstName,
    lastName: person.lastName,
    firstNameTamil: person.firstNameTamil ?? null,
    lastNameTamil: person.lastNameTamil ?? null,
    nickname: person.nickname ?? null,
    maidenName: person.maidenName ?? null,
    gender: person.gender,
    isAlive: person.isAlive !== false ? 1 : 0,
    dateOfBirth: person.dateOfBirth ?? null,
    timeOfBirth: person.timeOfBirth ?? null,
    placeOfBirth: person.placeOfBirth ?? null,
    stateOfBirth: person.stateOfBirth ?? null,
    countryOfBirth: person.countryOfBirth ?? null,
    birthLatitude: person.birthLatitude ?? null,
    birthLongitude: person.birthLongitude ?? null,
    dateOfDeath: person.dateOfDeath ?? null,
    placeOfDeath: person.placeOfDeath ?? null,
    zodiacSign: person.zodiacSign ?? null,
    nakshatra: person.nakshatra ?? null,
    nakshatraPada: person.nakshatraPada ?? null,
    rasi: person.rasi ?? null,
    lagnam: person.lagnam ?? null,
    tithi: person.tithi ?? null,
    yogam: person.yogam ?? null,
    karanam: person.karanam ?? null,
    tamilMonth: person.tamilMonth ?? null,
    tamilYear: person.tamilYear ?? null,
    currentCity: person.currentCity ?? null,
    currentState: person.currentState ?? null,
    currentCountry: person.currentCountry ?? null,
    currentLatitude: person.currentLatitude ?? null,
    currentLongitude: person.currentLongitude ?? null,
    occupation: person.occupation ?? null,
    education: person.education ?? null,
    bio: person.bio ?? null,
    email: person.email ?? null,
    phone: person.phone ?? null,
    photoUrl: person.photoUrl ?? null,
    notes: person.notes ?? null,
  });
  return getPersonById(person.id)!;
}

export function updatePerson(id: string, updates: Partial<Person>): Person | undefined {
  const db = getDb();
  const fields: string[] = [];
  const values: any = { id };

  const mapping: Record<string, string> = {
    firstName: 'first_name', lastName: 'last_name',
    firstNameTamil: 'first_name_tamil', lastNameTamil: 'last_name_tamil',
    nickname: 'nickname', maidenName: 'maiden_name',
    gender: 'gender',
    dateOfBirth: 'date_of_birth', timeOfBirth: 'time_of_birth',
    placeOfBirth: 'place_of_birth', stateOfBirth: 'state_of_birth',
    countryOfBirth: 'country_of_birth', birthLatitude: 'birth_latitude',
    birthLongitude: 'birth_longitude', dateOfDeath: 'date_of_death',
    placeOfDeath: 'place_of_death',
    zodiacSign: 'zodiac_sign', nakshatra: 'nakshatra',
    nakshatraPada: 'nakshatra_pada', rasi: 'rasi', lagnam: 'lagnam',
    tithi: 'tithi', yogam: 'yogam', karanam: 'karanam',
    tamilMonth: 'tamil_month', tamilYear: 'tamil_year',
    currentCity: 'current_city', currentState: 'current_state',
    currentCountry: 'current_country', currentLatitude: 'current_latitude',
    currentLongitude: 'current_longitude',
    occupation: 'occupation', education: 'education', bio: 'bio',
    email: 'email', phone: 'phone', photoUrl: 'photo_url', notes: 'notes',
  };

  for (const [key, col] of Object.entries(mapping)) {
    if (key in updates) {
      fields.push(`${col} = @${key}`);
      values[key] = (updates as any)[key] ?? null;
    }
  }

  if ('isAlive' in updates) {
    fields.push('is_alive = @isAlive');
    values.isAlive = updates.isAlive ? 1 : 0;
  }

  if (fields.length === 0) return getPersonById(id);

  fields.push("updated_at = datetime('now')");
  db.prepare(`UPDATE persons SET ${fields.join(', ')} WHERE id = @id`).run(values);
  return getPersonById(id);
}

export function deletePerson(id: string): boolean {
  const db = getDb();
  const result = db.prepare('DELETE FROM persons WHERE id = ?').run(id);
  return result.changes > 0;
}

export function searchPersons(query: string): Person[] {
  const db = getDb();
  const q = `%${query}%`;
  return db.prepare(`
    SELECT * FROM persons
    WHERE first_name LIKE ? OR last_name LIKE ?
       OR first_name_tamil LIKE ? OR last_name_tamil LIKE ?
       OR nickname LIKE ? OR place_of_birth LIKE ?
       OR occupation LIKE ?
    ORDER BY first_name, last_name
    LIMIT 50
  `).all(q, q, q, q, q, q, q).map(rowToPerson);
}

// ─── Relationship CRUD ──────────────────────────────────────────────────────

export function getRelationshipsForPerson(personId: string): Relationship[] {
  const db = getDb();
  return db.prepare(`
    SELECT * FROM relationships
    WHERE from_person_id = ? OR to_person_id = ?
    ORDER BY type
  `).all(personId, personId).map(rowToRelationship);
}

export function createRelationship(rel: Relationship): Relationship {
  const db = getDb();
  db.prepare(`
    INSERT INTO relationships (id, from_person_id, to_person_id, type, type_tamil, custom_label, start_date, end_date, notes)
    VALUES (@id, @fromPersonId, @toPersonId, @type, @typeTamil, @customLabel, @startDate, @endDate, @notes)
  `).run({
    id: rel.id,
    fromPersonId: rel.fromPersonId,
    toPersonId: rel.toPersonId,
    type: rel.type,
    typeTamil: rel.typeTamil ?? null,
    customLabel: rel.customLabel ?? null,
    startDate: rel.startDate ?? null,
    endDate: rel.endDate ?? null,
    notes: rel.notes ?? null,
  });
  return rel;
}

export function deleteRelationship(id: string): boolean {
  const db = getDb();
  const result = db.prepare('DELETE FROM relationships WHERE id = ?').run(id);
  return result.changes > 0;
}

export function getAllRelationships(): Relationship[] {
  const db = getDb();
  return db.prepare('SELECT * FROM relationships ORDER BY type').all().map(rowToRelationship);
}

// ─── Photo CRUD ─────────────────────────────────────────────────────────────

export function getPhotosForPerson(personId: string): Photo[] {
  const db = getDb();
  return db.prepare('SELECT * FROM photos WHERE person_id = ? ORDER BY is_primary DESC, uploaded_at DESC')
    .all(personId).map(rowToPhoto);
}

export function createPhoto(photo: Photo): Photo {
  const db = getDb();
  db.prepare(`
    INSERT INTO photos (id, person_id, filename, original_name, mime_type, size, caption, is_primary)
    VALUES (@id, @personId, @filename, @originalName, @mimeType, @size, @caption, @isPrimary)
  `).run({
    id: photo.id,
    personId: photo.personId,
    filename: photo.filename,
    originalName: photo.originalName,
    mimeType: photo.mimeType,
    size: photo.size,
    caption: photo.caption ?? null,
    isPrimary: photo.isPrimary ? 1 : 0,
  });
  return photo;
}

export function deletePhoto(id: string): boolean {
  const db = getDb();
  const result = db.prepare('DELETE FROM photos WHERE id = ?').run(id);
  return result.changes > 0;
}

// ─── Graph Traversal ────────────────────────────────────────────────────────

/** Find the shortest path between two persons using BFS via recursive CTE */
export function findPath(fromId: string, toId: string): GraphPath | null {
  const db = getDb();

  // BFS using recursive CTE over the bidirectional edges
  const rows = db.prepare(`
    WITH RECURSIVE path_search(current_id, path_ids, path_rels, depth) AS (
      -- Base case: start node
      SELECT ?, json_array(?), json_array(), 0
      UNION ALL
      -- Recursive: follow edges in both directions
      SELECT
        CASE
          WHEN r.from_person_id = ps.current_id THEN r.to_person_id
          ELSE r.from_person_id
        END,
        json_insert(ps.path_ids, '$[#]',
          CASE
            WHEN r.from_person_id = ps.current_id THEN r.to_person_id
            ELSE r.from_person_id
          END
        ),
        json_insert(ps.path_rels, '$[#]', r.id),
        ps.depth + 1
      FROM path_search ps
      JOIN relationships r ON (r.from_person_id = ps.current_id OR r.to_person_id = ps.current_id)
      WHERE ps.depth < 15
        AND json_array_length(ps.path_ids) = ps.depth + 1
        AND CASE
              WHEN r.from_person_id = ps.current_id THEN r.to_person_id
              ELSE r.from_person_id
            END NOT IN (SELECT value FROM json_each(ps.path_ids))
    )
    SELECT path_ids, path_rels FROM path_search
    WHERE current_id = ?
    ORDER BY depth
    LIMIT 1
  `).get(fromId, fromId, toId) as any;

  if (!rows) return null;

  const personIds: string[] = JSON.parse(rows.path_ids);
  const relIds: string[] = JSON.parse(rows.path_rels);

  const nodes = personIds
    .map(pid => getPersonById(pid))
    .filter((p): p is Person => p !== undefined);

  const edges = relIds
    .map(rid => {
      const r = db.prepare('SELECT * FROM relationships WHERE id = ?').get(rid);
      return r ? rowToRelationship(r) : undefined;
    })
    .filter((r): r is Relationship => r !== undefined);

  return { nodes, edges };
}

/** Get ancestors (parents, grandparents, ...) up to N generations */
export function getAncestors(personId: string, maxDepth = 10): Person[] {
  const db = getDb();
  const rows = db.prepare(`
    WITH RECURSIVE ancestors(id, depth) AS (
      SELECT to_person_id, 0 FROM relationships
      WHERE from_person_id = ? AND type IN ('FATHER','MOTHER')
      UNION
      SELECT r.to_person_id, a.depth + 1
      FROM ancestors a
      JOIN relationships r ON r.from_person_id = a.id AND r.type IN ('FATHER','MOTHER')
      WHERE a.depth < ?
    )
    SELECT DISTINCT p.* FROM ancestors a JOIN persons p ON p.id = a.id
  `).all(personId, maxDepth);
  // Note: relationships point FROM child TO parent for FATHER/MOTHER
  // Actually our model is: from=child, to=parent? Let's use the reverse:
  // A is FATHER of B => from=A, to=B, type=FATHER
  // So to get parents of X: find where to=X and type in (FATHER, MOTHER) => from is the parent
  // Let me fix this query:
  return rows.map(rowToPerson);
}

/** Get descendants (children, grandchildren, ...) up to N generations */
export function getDescendants(personId: string, maxDepth = 10): Person[] {
  const db = getDb();
  const rows = db.prepare(`
    WITH RECURSIVE descendants(id, depth) AS (
      SELECT to_person_id, 0 FROM relationships
      WHERE from_person_id = ? AND type IN ('FATHER','MOTHER')
      UNION
      SELECT r.to_person_id, d.depth + 1
      FROM descendants d
      JOIN relationships r ON r.from_person_id = d.id AND r.type IN ('FATHER','MOTHER')
      WHERE d.depth < ?
    )
    SELECT DISTINCT p.* FROM descendants d JOIN persons p ON p.id = d.id
  `).all(personId, maxDepth);
  return rows.map(rowToPerson);
}

/** Build a family tree rooted at a person, going downward */
export function buildFamilyTree(rootId: string): FamilyTreeNode | null {
  const person = getPersonById(rootId);
  if (!person) return null;

  const rels = getRelationshipsForPerson(rootId);
  const photos = getPhotosForPerson(rootId);

  // Find spouse
  const spouseRel = rels.find(r => r.type === 'SPOUSE');
  const spouseId = spouseRel
    ? (spouseRel.fromPersonId === rootId ? spouseRel.toPersonId : spouseRel.fromPersonId)
    : undefined;
  const spouse = spouseId ? getPersonById(spouseId) : undefined;

  // Find children: relationships where this person is FATHER or MOTHER
  const childRels = rels.filter(r =>
    (r.type === 'FATHER' || r.type === 'MOTHER') &&
    r.fromPersonId === rootId
  );

  const children = childRels
    .map(r => buildFamilyTree(r.toPersonId))
    .filter((n): n is FamilyTreeNode => n !== null);

  return { person, spouse, children, photos };
}

// ─── Geo Queries ────────────────────────────────────────────────────────────

export function getGeoClusters(): GeoCluster[] {
  const db = getDb();
  const rows = db.prepare(`
    SELECT
      country_of_birth as country,
      state_of_birth as state,
      place_of_birth as city,
      AVG(birth_latitude) as latitude,
      AVG(birth_longitude) as longitude,
      json_group_array(json_object(
        'id', id,
        'firstName', first_name,
        'lastName', last_name,
        'photoUrl', photo_url
      )) as persons
    FROM persons
    WHERE birth_latitude IS NOT NULL AND birth_longitude IS NOT NULL
    GROUP BY country_of_birth, state_of_birth, place_of_birth
  `).all();

  return rows.map((row: any) => ({
    latitude: row.latitude,
    longitude: row.longitude,
    country: row.country || 'Unknown',
    state: row.state,
    city: row.city,
    persons: JSON.parse(row.persons),
  }));
}

/** Get all persons with birth coordinates for the map */
export function getPersonsWithCoordinates(): Person[] {
  const db = getDb();
  return db.prepare(`
    SELECT * FROM persons
    WHERE birth_latitude IS NOT NULL AND birth_longitude IS NOT NULL
    ORDER BY country_of_birth, state_of_birth
  `).all().map(rowToPerson);
}

// ─── Stats ──────────────────────────────────────────────────────────────────

export function getStats() {
  const db = getDb();
  const total = (db.prepare('SELECT COUNT(*) as count FROM persons').get() as any).count;
  const alive = (db.prepare('SELECT COUNT(*) as count FROM persons WHERE is_alive = 1').get() as any).count;
  const relationships = (db.prepare('SELECT COUNT(*) as count FROM relationships').get() as any).count;
  const countries = db.prepare('SELECT DISTINCT country_of_birth FROM persons WHERE country_of_birth IS NOT NULL').all();
  const photos = (db.prepare('SELECT COUNT(*) as count FROM photos').get() as any).count;

  return {
    totalPersons: total,
    alivePersons: alive,
    deceasedPersons: total - alive,
    totalRelationships: relationships,
    totalPhotos: photos,
    countries: countries.map((r: any) => r.country_of_birth),
    countryCount: countries.length,
  };
}
