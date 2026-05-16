import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { persons } from '../lib/api';
import type { Person } from '../lib/types';

const ZODIAC_SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
const NAKSHATRAS = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu',
  'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta',
  'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Moola', 'Purva Ashadha',
  'Uttara Ashadha', 'Shravana', 'Dhanishtha', 'Shatabhisha', 'Purva Bhadrapada',
  'Uttara Bhadrapada', 'Revati',
];
const RASIS = ['Mesha', 'Vrishabha', 'Mithuna', 'Kataka', 'Simha', 'Kanya', 'Thula', 'Vrischika', 'Dhanus', 'Makara', 'Kumbha', 'Meena'];

type FormData = Record<string, string>;

export default function PersonForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [form, setForm] = useState<FormData>({
    firstName: '', lastName: '', firstNameTamil: '', lastNameTamil: '',
    nickname: '', maidenName: '', gender: 'male', isAlive: 'true',
    dateOfBirth: '', timeOfBirth: '', placeOfBirth: '', stateOfBirth: '',
    countryOfBirth: '', birthLatitude: '', birthLongitude: '',
    dateOfDeath: '', placeOfDeath: '',
    zodiacSign: '', nakshatra: '', nakshatraPada: '', rasi: '',
    lagnam: '', tithi: '', yogam: '', karanam: '', tamilMonth: '', tamilYear: '',
    currentCity: '', currentState: '', currentCountry: '',
    currentLatitude: '', currentLongitude: '',
    occupation: '', education: '', bio: '', email: '', phone: '', notes: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) {
      persons.get(id).then(person => {
        const data: FormData = {};
        for (const key of Object.keys(form)) {
          const val = (person as any)[key];
          data[key] = val === null || val === undefined ? '' : String(val);
        }
        setForm(data);
      });
    }
  }, [id]);

  const set = (key: string, value: string) => setForm(prev => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const data: Partial<Person> = {};
    for (const [key, val] of Object.entries(form)) {
      if (val === '') continue;
      if (key === 'isAlive') {
        (data as any)[key] = val === 'true';
      } else if (['birthLatitude', 'birthLongitude', 'currentLatitude', 'currentLongitude', 'nakshatraPada'].includes(key)) {
        (data as any)[key] = parseFloat(val) || null;
      } else {
        (data as any)[key] = val;
      }
    }

    try {
      if (isEdit) {
        await persons.update(id!, data);
        navigate(`/person/${id}`);
      } else {
        const person = await persons.create(data);
        navigate(`/person/${person.id}`);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto animate-fade-in">
      <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-300 mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <h1 className="text-3xl font-bold mb-8">
        {isEdit ? 'Edit Person' : 'Add Family Member'}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic Info */}
        <Section title="Basic Information">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="First Name *" value={form.firstName} onChange={v => set('firstName', v)} required />
            <Field label="Last Name *" value={form.lastName} onChange={v => set('lastName', v)} required />
            <Field label="First Name (Tamil)" value={form.firstNameTamil} onChange={v => set('firstNameTamil', v)} className="tamil" placeholder="e.g. அருண்" />
            <Field label="Last Name (Tamil)" value={form.lastNameTamil} onChange={v => set('lastNameTamil', v)} className="tamil" placeholder="e.g. கிருஷ்ணன்" />
            <Field label="Nickname" value={form.nickname} onChange={v => set('nickname', v)} />
            <Field label="Maiden Name" value={form.maidenName} onChange={v => set('maidenName', v)} />
            <Select label="Gender *" value={form.gender} onChange={v => set('gender', v)} options={[
              { value: 'male', label: 'Male' },
              { value: 'female', label: 'Female' },
              { value: 'other', label: 'Other' },
            ]} />
            <Select label="Living Status" value={form.isAlive} onChange={v => set('isAlive', v)} options={[
              { value: 'true', label: 'Living' },
              { value: 'false', label: 'Deceased' },
            ]} />
          </div>
        </Section>

        {/* Birth Details */}
        <Section title="Birth Details">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Date of Birth" type="date" value={form.dateOfBirth} onChange={v => set('dateOfBirth', v)} />
            <Field label="Time of Birth" type="time" value={form.timeOfBirth} onChange={v => set('timeOfBirth', v)} />
            <Field label="Place of Birth" value={form.placeOfBirth} onChange={v => set('placeOfBirth', v)} placeholder="City/Town" />
            <Field label="State of Birth" value={form.stateOfBirth} onChange={v => set('stateOfBirth', v)} />
            <Field label="Country of Birth" value={form.countryOfBirth} onChange={v => set('countryOfBirth', v)} />
            <Field label="Birth Latitude" type="number" value={form.birthLatitude} onChange={v => set('birthLatitude', v)} placeholder="e.g. 13.0827" />
            <Field label="Birth Longitude" type="number" value={form.birthLongitude} onChange={v => set('birthLongitude', v)} placeholder="e.g. 80.2707" />
          </div>
          {form.isAlive === 'false' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <Field label="Date of Death" type="date" value={form.dateOfDeath} onChange={v => set('dateOfDeath', v)} />
              <Field label="Place of Death" value={form.placeOfDeath} onChange={v => set('placeOfDeath', v)} />
            </div>
          )}
        </Section>

        {/* Astrology */}
        <Section title="Astrology / Jyotish">
          <p className="text-sm text-zinc-500 mb-4">All the details an astrologer would need for a birth chart.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Select label="Zodiac Sign" value={form.zodiacSign} onChange={v => set('zodiacSign', v)}
              options={[{ value: '', label: 'Select...' }, ...ZODIAC_SIGNS.map(z => ({ value: z, label: z }))]} />
            <Select label="Nakshatra (Birth Star)" value={form.nakshatra} onChange={v => set('nakshatra', v)}
              options={[{ value: '', label: 'Select...' }, ...NAKSHATRAS.map(n => ({ value: n, label: n }))]} />
            <Select label="Nakshatra Pada" value={form.nakshatraPada} onChange={v => set('nakshatraPada', v)}
              options={[{ value: '', label: 'Select...' }, ...['1', '2', '3', '4'].map(p => ({ value: p, label: `Pada ${p}` }))]} />
            <Select label="Rasi (Moon Sign)" value={form.rasi} onChange={v => set('rasi', v)}
              options={[{ value: '', label: 'Select...' }, ...RASIS.map(r => ({ value: r, label: r }))]} />
            <Select label="Lagnam (Ascendant)" value={form.lagnam} onChange={v => set('lagnam', v)}
              options={[{ value: '', label: 'Select...' }, ...RASIS.map(r => ({ value: r, label: r }))]} />
            <Field label="Tithi" value={form.tithi} onChange={v => set('tithi', v)} placeholder="Lunar day" />
            <Field label="Yogam" value={form.yogam} onChange={v => set('yogam', v)} />
            <Field label="Karanam" value={form.karanam} onChange={v => set('karanam', v)} />
            <Field label="Tamil Month" value={form.tamilMonth} onChange={v => set('tamilMonth', v)} placeholder="e.g. Aani" />
            <Field label="Tamil Year" value={form.tamilYear} onChange={v => set('tamilYear', v)} placeholder="e.g. Krodhana" />
          </div>
        </Section>

        {/* Current Location */}
        <Section title="Current Location">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="City" value={form.currentCity} onChange={v => set('currentCity', v)} />
            <Field label="State" value={form.currentState} onChange={v => set('currentState', v)} />
            <Field label="Country" value={form.currentCountry} onChange={v => set('currentCountry', v)} />
            <Field label="Latitude" type="number" value={form.currentLatitude} onChange={v => set('currentLatitude', v)} />
            <Field label="Longitude" type="number" value={form.currentLongitude} onChange={v => set('currentLongitude', v)} />
          </div>
        </Section>

        {/* Life Details */}
        <Section title="Life Details">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Occupation" value={form.occupation} onChange={v => set('occupation', v)} />
            <Field label="Education" value={form.education} onChange={v => set('education', v)} />
            <Field label="Email" type="email" value={form.email} onChange={v => set('email', v)} />
            <Field label="Phone" value={form.phone} onChange={v => set('phone', v)} />
          </div>
          <div className="mt-4">
            <label className="block text-sm text-zinc-400 mb-1.5">Bio</label>
            <textarea
              value={form.bio}
              onChange={e => set('bio', e.target.value)}
              rows={3}
              className="w-full px-4 py-3 bg-zinc-800/50 border border-zinc-700/50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 resize-none"
            />
          </div>
          <div className="mt-4">
            <label className="block text-sm text-zinc-400 mb-1.5">Notes</label>
            <textarea
              value={form.notes}
              onChange={e => set('notes', e.target.value)}
              rows={3}
              className="w-full px-4 py-3 bg-zinc-800/50 border border-zinc-700/50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 resize-none"
            />
          </div>
        </Section>

        {/* Submit */}
        <div className="flex items-center justify-end gap-4 pt-4 border-t border-zinc-800">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-6 py-3 text-sm text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-colors"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : isEdit ? 'Update Person' : 'Add Person'}
          </button>
        </div>
      </form>
    </div>
  );
}

// ─── Form Primitives ────────────────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="glass rounded-2xl p-6">
      <h2 className="text-lg font-semibold mb-4">{title}</h2>
      {children}
    </div>
  );
}

function Field({
  label, value, onChange, type = 'text', required, className, placeholder,
}: {
  label: string; value: string; onChange: (v: string) => void;
  type?: string; required?: boolean; className?: string; placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-sm text-zinc-400 mb-1.5">{label}</label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        required={required}
        placeholder={placeholder}
        step={type === 'number' ? 'any' : undefined}
        className={`w-full px-4 py-2.5 bg-zinc-800/50 border border-zinc-700/50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 ${className || ''}`}
      />
    </div>
  );
}

function Select({
  label, value, onChange, options,
}: {
  label: string; value: string; onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div>
      <label className="block text-sm text-zinc-400 mb-1.5">{label}</label>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full px-4 py-2.5 bg-zinc-800/50 border border-zinc-700/50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
      >
        {options.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}
