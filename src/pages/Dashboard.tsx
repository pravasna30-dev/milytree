import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Heart, Globe, Camera, TreePine, MapPin, ArrowRight } from 'lucide-react';
import { persons } from '../lib/api';
import type { Stats, Person } from '../lib/types';

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentPersons, setRecentPersons] = useState<Person[]>([]);

  useEffect(() => {
    persons.stats().then(setStats);
    persons.list().then(list => setRecentPersons(list.slice(0, 6)));
  }, []);

  const statCards = stats
    ? [
        { label: 'Total Members', value: stats.totalPersons, icon: Users, color: 'from-emerald-500 to-teal-500' },
        { label: 'Living', value: stats.alivePersons, icon: Heart, color: 'from-rose-500 to-pink-500' },
        { label: 'Countries', value: stats.countryCount, icon: Globe, color: 'from-blue-500 to-indigo-500' },
        { label: 'Photos', value: stats.totalPhotos, icon: Camera, color: 'from-amber-500 to-orange-500' },
      ]
    : [];

  return (
    <div className="p-8 max-w-7xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-4xl font-bold mb-2">
          Welcome to <span className="text-gradient">MilyTree</span>
        </h1>
        <p className="text-zinc-400 text-lg">
          Your family heritage, beautifully mapped across time and geography.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="glass rounded-2xl p-6 glass-hover">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
            </div>
            <p className="text-3xl font-bold mb-1">{value}</p>
            <p className="text-sm text-zinc-500">{label}</p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        <Link
          to="/tree"
          className="glass rounded-2xl p-6 glass-hover group flex items-center gap-4"
        >
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center group-hover:bg-emerald-500/20 transition-colors">
            <TreePine className="w-7 h-7 text-emerald-400" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold mb-1">Explore Family Tree</h3>
            <p className="text-sm text-zinc-500">Navigate your lineage visually</p>
          </div>
          <ArrowRight className="w-5 h-5 text-zinc-600 group-hover:text-emerald-400 transition-colors" />
        </Link>

        <Link
          to="/map"
          className="glass rounded-2xl p-6 glass-hover group flex items-center gap-4"
        >
          <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
            <MapPin className="w-7 h-7 text-blue-400" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold mb-1">World Map</h3>
            <p className="text-sm text-zinc-500">See where your family spans the globe</p>
          </div>
          <ArrowRight className="w-5 h-5 text-zinc-600 group-hover:text-blue-400 transition-colors" />
        </Link>

        <Link
          to="/person/new"
          className="glass rounded-2xl p-6 glass-hover group flex items-center gap-4"
        >
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 flex items-center justify-center group-hover:bg-amber-500/20 transition-colors">
            <Users className="w-7 h-7 text-amber-400" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold mb-1">Add Family Member</h3>
            <p className="text-sm text-zinc-500">Grow your tree with new entries</p>
          </div>
          <ArrowRight className="w-5 h-5 text-zinc-600 group-hover:text-amber-400 transition-colors" />
        </Link>
      </div>

      {/* Recent Members */}
      {recentPersons.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold">Family Members</h2>
            <Link to="/people" className="text-sm text-emerald-400 hover:text-emerald-300 transition-colors">
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentPersons.map(person => (
              <Link
                key={person.id}
                to={`/person/${person.id}`}
                className="glass rounded-2xl p-5 glass-hover group"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center text-lg font-bold ${
                    person.gender === 'male'
                      ? 'bg-blue-500/10 text-blue-400'
                      : person.gender === 'female'
                        ? 'bg-pink-500/10 text-pink-400'
                        : 'bg-purple-500/10 text-purple-400'
                  }`}>
                    {person.photoUrl ? (
                      <img
                        src={person.photoUrl}
                        alt={person.firstName}
                        className="w-14 h-14 rounded-full object-cover"
                      />
                    ) : (
                      person.firstName[0] + person.lastName[0]
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate">
                      {person.firstName} {person.lastName}
                    </h3>
                    {person.firstNameTamil && (
                      <p className="tamil text-sm truncate">
                        {person.firstNameTamil} {person.lastNameTamil}
                      </p>
                    )}
                    <p className="text-xs text-zinc-500 mt-1">
                      {person.placeOfBirth && `${person.placeOfBirth}, `}
                      {person.countryOfBirth}
                      {!person.isAlive && ' • Deceased'}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Countries spread */}
      {stats && stats.countries.length > 0 && (
        <div className="mt-10">
          <h2 className="text-xl font-semibold mb-4">Global Presence</h2>
          <div className="flex flex-wrap gap-2">
            {stats.countries.map(country => (
              <span
                key={country}
                className="px-4 py-2 glass rounded-full text-sm text-zinc-300"
              >
                {country}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
