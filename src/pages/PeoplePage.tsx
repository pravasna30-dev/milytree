import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, Filter } from 'lucide-react';
import { persons } from '../lib/api';
import type { Person } from '../lib/types';

export default function PeoplePage() {
  const [people, setPeople] = useState<Person[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'male' | 'female' | 'alive' | 'deceased'>('all');

  useEffect(() => {
    persons.list().then(setPeople);
  }, []);

  const filtered = people.filter(p => {
    const matchesSearch = search === '' ||
      `${p.firstName} ${p.lastName} ${p.firstNameTamil || ''} ${p.lastNameTamil || ''} ${p.placeOfBirth || ''}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesFilter =
      filter === 'all' ||
      (filter === 'male' && p.gender === 'male') ||
      (filter === 'female' && p.gender === 'female') ||
      (filter === 'alive' && p.isAlive) ||
      (filter === 'deceased' && !p.isAlive);

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="p-8 max-w-7xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">People</h1>
          <p className="text-zinc-500 mt-1">{people.length} family members</p>
        </div>
        <Link
          to="/person/new"
          className="flex items-center gap-2 px-5 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Person
        </Link>
      </div>

      {/* Search and Filter Bar */}
      <div className="flex gap-3 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
          <input
            type="text"
            placeholder="Search by name, place, or Tamil name..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 glass rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50"
          />
        </div>
        <div className="flex items-center gap-1 glass rounded-xl px-2">
          <Filter className="w-4 h-4 text-zinc-500 ml-2" />
          {(['all', 'male', 'female', 'alive', 'deceased'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-2 rounded-lg text-xs font-medium capitalize transition-colors ${
                filter === f
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* People Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(person => (
          <Link
            key={person.id}
            to={`/person/${person.id}`}
            className="glass rounded-2xl p-5 glass-hover group animate-slide-up"
          >
            <div className="flex items-start gap-4">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-bold shrink-0 ${
                person.gender === 'male'
                  ? 'bg-blue-500/10 text-blue-400'
                  : person.gender === 'female'
                    ? 'bg-pink-500/10 text-pink-400'
                    : 'bg-purple-500/10 text-purple-400'
              }`}>
                {person.photoUrl ? (
                  <img src={person.photoUrl} alt="" className="w-16 h-16 rounded-2xl object-cover" />
                ) : (
                  person.firstName[0] + person.lastName[0]
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-lg">
                  {person.firstName} {person.lastName}
                </h3>
                {person.firstNameTamil && (
                  <p className="tamil text-sm">
                    {person.firstNameTamil} {person.lastNameTamil}
                  </p>
                )}
                {person.occupation && (
                  <p className="text-sm text-zinc-500 mt-1">{person.occupation}</p>
                )}
                <div className="flex items-center gap-2 mt-2 text-xs text-zinc-600">
                  {person.placeOfBirth && (
                    <span>📍 {person.placeOfBirth}</span>
                  )}
                  {person.dateOfBirth && (
                    <span>🎂 {new Date(person.dateOfBirth).getFullYear()}</span>
                  )}
                  {!person.isAlive && (
                    <span className="text-zinc-600">• Deceased</span>
                  )}
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-20">
          <Users className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
          <p className="text-zinc-500">No people found matching your criteria.</p>
        </div>
      )}
    </div>
  );
}
