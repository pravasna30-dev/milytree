import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  MapPin, Calendar, Star, Briefcase, GraduationCap, Edit, Trash2,
  Upload, Users, ArrowLeft, Heart, Globe,
} from 'lucide-react';
import { persons, photos as photosApi, relationships as relsApi } from '../lib/api';
import type { Person, Relationship, Photo } from '../lib/types';

const RELATIONSHIP_LABELS: Record<string, string> = {
  FATHER: 'Father', MOTHER: 'Mother', SON: 'Son', DAUGHTER: 'Daughter',
  SPOUSE: 'Spouse', EX_SPOUSE: 'Ex-Spouse',
  BROTHER: 'Brother', SISTER: 'Sister',
  GRANDFATHER_PATERNAL: 'Grandfather (Paternal)', GRANDMOTHER_PATERNAL: 'Grandmother (Paternal)',
  GRANDFATHER_MATERNAL: 'Grandfather (Maternal)', GRANDMOTHER_MATERNAL: 'Grandmother (Maternal)',
  GRANDSON: 'Grandson', GRANDDAUGHTER: 'Granddaughter',
  UNCLE_PATERNAL: 'Uncle (Paternal)', UNCLE_MATERNAL: 'Uncle (Maternal)',
  AUNT_PATERNAL: 'Aunt (Paternal)', AUNT_MATERNAL: 'Aunt (Maternal)',
  NEPHEW: 'Nephew', NIECE: 'Niece', COUSIN: 'Cousin',
  FATHER_IN_LAW: 'Father-in-law', MOTHER_IN_LAW: 'Mother-in-law',
  SON_IN_LAW: 'Son-in-law', DAUGHTER_IN_LAW: 'Daughter-in-law',
  BROTHER_IN_LAW: 'Brother-in-law', SISTER_IN_LAW: 'Sister-in-law',
  FRIEND: 'Friend', OTHER: 'Other',
};

export default function PersonDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [person, setPerson] = useState<Person | null>(null);
  const [rels, setRels] = useState<Relationship[]>([]);
  const [relatedPersons, setRelatedPersons] = useState<Map<string, Person>>(new Map());
  const [personPhotos, setPersonPhotos] = useState<Photo[]>([]);
  const [showRelForm, setShowRelForm] = useState(false);
  const [allPersons, setAllPersons] = useState<Person[]>([]);

  useEffect(() => {
    if (!id) return;
    persons.get(id).then(setPerson);
    persons.relationships(id).then(async (relationships) => {
      setRels(relationships);
      const personMap = new Map<string, Person>();
      for (const r of relationships) {
        const otherId = r.fromPersonId === id ? r.toPersonId : r.fromPersonId;
        if (!personMap.has(otherId)) {
          try {
            const p = await persons.get(otherId);
            personMap.set(otherId, p);
          } catch { /* skip */ }
        }
      }
      setRelatedPersons(personMap);
    });
    persons.photos(id).then(setPersonPhotos);
  }, [id]);

  const handleDelete = async () => {
    if (!id || !confirm('Are you sure you want to delete this person?')) return;
    await persons.delete(id);
    navigate('/people');
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !id) return;
    const isPrimary = personPhotos.length === 0;
    await photosApi.upload(id, file, undefined, isPrimary);
    const updated = await persons.photos(id);
    setPersonPhotos(updated);
    if (isPrimary) {
      const updatedPerson = await persons.get(id);
      setPerson(updatedPerson);
    }
  };

  const handleAddRelationship = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    await relsApi.create({
      fromPersonId: id!,
      toPersonId: data.get('toPersonId') as string,
      type: data.get('type') as string,
      typeTamil: (data.get('typeTamil') as string) || undefined,
    });
    setShowRelForm(false);
    const updated = await persons.relationships(id!);
    setRels(updated);
  };

  if (!person) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const age = person.dateOfBirth
    ? Math.floor((Date.now() - new Date(person.dateOfBirth).getTime()) / (365.25 * 24 * 60 * 60 * 1000))
    : null;

  return (
    <div className="p-8 max-w-6xl mx-auto animate-fade-in">
      {/* Back button */}
      <Link to="/people" className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-300 mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Back to People
      </Link>

      {/* Profile Header */}
      <div className="glass rounded-3xl p-8 mb-6">
        <div className="flex flex-col md:flex-row items-start gap-8">
          {/* Photo */}
          <div className="relative group">
            <div className={`w-32 h-32 rounded-3xl flex items-center justify-center text-4xl font-bold ${
              person.gender === 'male'
                ? 'bg-blue-500/10 text-blue-400'
                : person.gender === 'female'
                  ? 'bg-pink-500/10 text-pink-400'
                  : 'bg-purple-500/10 text-purple-400'
            }`}>
              {person.photoUrl ? (
                <img src={person.photoUrl} alt="" className="w-32 h-32 rounded-3xl object-cover" />
              ) : (
                person.firstName[0] + person.lastName[0]
              )}
            </div>
            <label className="absolute inset-0 rounded-3xl bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity">
              <Upload className="w-6 h-6 text-white" />
              <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
            </label>
          </div>

          {/* Info */}
          <div className="flex-1">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-3xl font-bold">
                  {person.firstName} {person.lastName}
                  {person.maidenName && <span className="text-zinc-500 text-xl ml-2">(née {person.maidenName})</span>}
                </h1>
                {person.firstNameTamil && (
                  <p className="tamil text-xl mt-1">
                    {person.firstNameTamil} {person.lastNameTamil}
                  </p>
                )}
                {person.nickname && (
                  <p className="text-zinc-500 mt-1">"{person.nickname}"</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Link
                  to={`/person/${person.id}/edit`}
                  className="p-3 glass rounded-xl hover:bg-zinc-800 transition-colors"
                >
                  <Edit className="w-5 h-5 text-zinc-400" />
                </Link>
                <button
                  onClick={handleDelete}
                  className="p-3 glass rounded-xl hover:bg-red-950/50 transition-colors"
                >
                  <Trash2 className="w-5 h-5 text-red-400" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 mt-4">
              {person.isAlive ? (
                <span className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 text-emerald-400 rounded-full text-xs font-medium">
                  <Heart className="w-3 h-3" /> Living
                </span>
              ) : (
                <span className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-500/10 text-zinc-400 rounded-full text-xs font-medium">
                  Deceased
                </span>
              )}
              {person.gender && (
                <span className="px-3 py-1.5 bg-zinc-500/10 text-zinc-400 rounded-full text-xs font-medium capitalize">
                  {person.gender}
                </span>
              )}
              {age !== null && (
                <span className="px-3 py-1.5 bg-zinc-500/10 text-zinc-400 rounded-full text-xs font-medium">
                  {person.isAlive ? `Age ${age}` : `Lived ${age} years`}
                </span>
              )}
            </div>

            {person.bio && (
              <p className="text-zinc-400 mt-4 leading-relaxed">{person.bio}</p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Birth Details */}
        <div className="glass rounded-2xl p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-emerald-400" />
            Birth Details
          </h2>
          <div className="space-y-3">
            {person.dateOfBirth && (
              <InfoRow label="Date of Birth" value={new Date(person.dateOfBirth).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })} />
            )}
            {person.timeOfBirth && <InfoRow label="Time of Birth" value={person.timeOfBirth} />}
            {person.placeOfBirth && (
              <InfoRow label="Place of Birth" value={[person.placeOfBirth, person.stateOfBirth, person.countryOfBirth].filter(Boolean).join(', ')} />
            )}
            {person.dateOfDeath && (
              <InfoRow label="Date of Death" value={new Date(person.dateOfDeath).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })} />
            )}
          </div>
        </div>

        {/* Astrology / Jyotish */}
        <div className="glass rounded-2xl p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-400" />
            Astrology / Jyotish
          </h2>
          <div className="space-y-3">
            {person.zodiacSign && <InfoRow label="Zodiac Sign" value={person.zodiacSign} />}
            {person.nakshatra && (
              <InfoRow label="Nakshatra" value={`${person.nakshatra}${person.nakshatraPada ? ` (Pada ${person.nakshatraPada})` : ''}`} />
            )}
            {person.rasi && <InfoRow label="Rasi (Moon Sign)" value={person.rasi} />}
            {person.lagnam && <InfoRow label="Lagnam (Ascendant)" value={person.lagnam} />}
            {person.tithi && <InfoRow label="Tithi" value={person.tithi} />}
            {person.yogam && <InfoRow label="Yogam" value={person.yogam} />}
            {person.karanam && <InfoRow label="Karanam" value={person.karanam} />}
            {person.tamilMonth && <InfoRow label="Tamil Month" value={person.tamilMonth} />}
            {person.tamilYear && <InfoRow label="Tamil Year" value={person.tamilYear} />}
          </div>
          {!person.zodiacSign && !person.nakshatra && !person.rasi && (
            <p className="text-zinc-600 text-sm">No astrology data yet. <Link to={`/person/${person.id}/edit`} className="text-emerald-400 hover:underline">Add it</Link></p>
          )}
        </div>

        {/* Life Details */}
        <div className="glass rounded-2xl p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-blue-400" />
            Life Details
          </h2>
          <div className="space-y-3">
            {person.occupation && <InfoRow label="Occupation" value={person.occupation} />}
            {person.education && <InfoRow label="Education" value={person.education} />}
            {person.email && <InfoRow label="Email" value={person.email} />}
            {person.phone && <InfoRow label="Phone" value={person.phone} />}
          </div>
        </div>

        {/* Current Location */}
        <div className="glass rounded-2xl p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Globe className="w-5 h-5 text-teal-400" />
            Current Location
          </h2>
          <div className="space-y-3">
            {person.currentCity && (
              <InfoRow label="Location" value={[person.currentCity, person.currentState, person.currentCountry].filter(Boolean).join(', ')} />
            )}
            {!person.currentCity && (
              <p className="text-zinc-600 text-sm">No location data. <Link to={`/person/${person.id}/edit`} className="text-emerald-400 hover:underline">Add it</Link></p>
            )}
          </div>
        </div>

        {/* Relationships */}
        <div className="glass rounded-2xl p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Users className="w-5 h-5 text-rose-400" />
              Relationships ({rels.length})
            </h2>
            <button
              onClick={() => {
                if (allPersons.length === 0) persons.list().then(setAllPersons);
                setShowRelForm(!showRelForm);
              }}
              className="text-sm text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              + Add Relationship
            </button>
          </div>

          {showRelForm && (
            <form onSubmit={handleAddRelationship} className="glass rounded-xl p-4 mb-4 flex flex-wrap gap-3 items-end">
              <div className="flex-1 min-w-[200px]">
                <label className="block text-xs text-zinc-500 mb-1">Person</label>
                <select name="toPersonId" required className="w-full px-3 py-2 bg-zinc-800 rounded-lg text-sm">
                  <option value="">Select...</option>
                  {allPersons.filter(p => p.id !== id).map(p => (
                    <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>
                  ))}
                </select>
              </div>
              <div className="min-w-[180px]">
                <label className="block text-xs text-zinc-500 mb-1">Relationship</label>
                <select name="type" required className="w-full px-3 py-2 bg-zinc-800 rounded-lg text-sm">
                  {Object.entries(RELATIONSHIP_LABELS).map(([val, label]) => (
                    <option key={val} value={val}>{label}</option>
                  ))}
                </select>
              </div>
              <div className="min-w-[150px]">
                <label className="block text-xs text-zinc-500 mb-1">Tamil Label (optional)</label>
                <input name="typeTamil" className="w-full px-3 py-2 bg-zinc-800 rounded-lg text-sm tamil" placeholder="e.g. அப்பா" />
              </div>
              <button type="submit" className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-sm font-medium transition-colors">
                Add
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {rels.map(rel => {
              const otherId = rel.fromPersonId === id ? rel.toPersonId : rel.fromPersonId;
              const other = relatedPersons.get(otherId);
              const relType = rel.fromPersonId === id ? rel.type : rel.type;
              const label = RELATIONSHIP_LABELS[relType] || relType;

              return (
                <Link
                  key={rel.id}
                  to={`/person/${otherId}`}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-zinc-800/50 transition-colors"
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
                    other?.gender === 'female' ? 'bg-pink-500/10 text-pink-400' : 'bg-blue-500/10 text-blue-400'
                  }`}>
                    {other ? other.firstName[0] + other.lastName[0] : '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {other ? `${other.firstName} ${other.lastName}` : 'Unknown'}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {label}
                      {rel.typeTamil && <span className="tamil ml-2">({rel.typeTamil})</span>}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>

          {rels.length === 0 && (
            <p className="text-zinc-600 text-sm text-center py-4">No relationships yet.</p>
          )}
        </div>

        {/* Photos */}
        {personPhotos.length > 0 && (
          <div className="glass rounded-2xl p-6 lg:col-span-2">
            <h2 className="text-lg font-semibold mb-4">Photos</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {personPhotos.map(photo => (
                <div key={photo.id} className="relative group">
                  <img
                    src={`/uploads/${photo.filename}`}
                    alt={photo.caption || ''}
                    className="w-full h-40 object-cover rounded-xl"
                  />
                  {photo.caption && (
                    <p className="absolute bottom-0 left-0 right-0 p-2 bg-black/60 text-xs rounded-b-xl truncate">
                      {photo.caption}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Notes */}
        {person.notes && (
          <div className="glass rounded-2xl p-6 lg:col-span-2">
            <h2 className="text-lg font-semibold mb-4">Notes</h2>
            <p className="text-zinc-400 whitespace-pre-wrap">{person.notes}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between py-1.5 border-b border-zinc-800/50 last:border-0">
      <span className="text-sm text-zinc-500">{label}</span>
      <span className="text-sm text-zinc-200 text-right max-w-[60%]">{value}</span>
    </div>
  );
}
