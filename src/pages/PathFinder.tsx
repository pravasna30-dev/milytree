import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GitFork, ArrowRight, Search } from 'lucide-react';
import { persons } from '../lib/api';
import type { Person, GraphPath } from '../lib/types';

const RELATIONSHIP_LABELS: Record<string, string> = {
  FATHER: 'Father', MOTHER: 'Mother', SON: 'Son', DAUGHTER: 'Daughter',
  SPOUSE: 'Spouse', BROTHER: 'Brother', SISTER: 'Sister',
  GRANDFATHER_PATERNAL: 'Grandfather', GRANDMOTHER_PATERNAL: 'Grandmother',
  GRANDFATHER_MATERNAL: 'Grandfather', GRANDMOTHER_MATERNAL: 'Grandmother',
  GRANDSON: 'Grandson', GRANDDAUGHTER: 'Granddaughter',
  UNCLE_PATERNAL: 'Uncle', UNCLE_MATERNAL: 'Uncle',
  AUNT_PATERNAL: 'Aunt', AUNT_MATERNAL: 'Aunt',
  NEPHEW: 'Nephew', NIECE: 'Niece', COUSIN: 'Cousin',
  FATHER_IN_LAW: 'Father-in-law', MOTHER_IN_LAW: 'Mother-in-law',
  SON_IN_LAW: 'Son-in-law', DAUGHTER_IN_LAW: 'Daughter-in-law',
  BROTHER_IN_LAW: 'Brother-in-law', SISTER_IN_LAW: 'Sister-in-law',
  FRIEND: 'Friend', OTHER: 'Related',
};

export default function PathFinder() {
  const [allPersons, setAllPersons] = useState<Person[]>([]);
  const [fromId, setFromId] = useState('');
  const [toId, setToId] = useState('');
  const [result, setResult] = useState<GraphPath | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    persons.list().then(setAllPersons);
  }, []);

  const handleFind = async () => {
    if (!fromId || !toId || fromId === toId) return;
    setLoading(true);
    setNotFound(false);
    try {
      const path = await persons.path(fromId, toId);
      if (path && path.nodes.length > 0) {
        setResult(path);
      } else {
        setResult(null);
        setNotFound(true);
      }
    } catch {
      setNotFound(true);
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <GitFork className="w-8 h-8 text-emerald-400" />
          Relationship Path Finder
        </h1>
        <p className="text-zinc-500 mt-2">
          Discover how any two people in your family tree are connected.
        </p>
      </div>

      {/* Selection */}
      <div className="glass rounded-2xl p-6 mb-8">
        <div className="flex flex-col md:flex-row items-end gap-4">
          <div className="flex-1 w-full">
            <label className="block text-sm text-zinc-400 mb-1.5">From</label>
            <select
              value={fromId}
              onChange={e => setFromId(e.target.value)}
              className="w-full px-4 py-3 bg-zinc-800/50 border border-zinc-700/50 rounded-xl text-sm"
            >
              <option value="">Select a person...</option>
              {allPersons.map(p => (
                <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>
              ))}
            </select>
          </div>

          <ArrowRight className="w-6 h-6 text-zinc-600 shrink-0 hidden md:block mb-2" />

          <div className="flex-1 w-full">
            <label className="block text-sm text-zinc-400 mb-1.5">To</label>
            <select
              value={toId}
              onChange={e => setToId(e.target.value)}
              className="w-full px-4 py-3 bg-zinc-800/50 border border-zinc-700/50 rounded-xl text-sm"
            >
              <option value="">Select a person...</option>
              {allPersons.map(p => (
                <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>
              ))}
            </select>
          </div>

          <button
            onClick={handleFind}
            disabled={!fromId || !toId || fromId === toId || loading}
            className="flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-colors shrink-0"
          >
            <Search className="w-4 h-4" />
            {loading ? 'Finding...' : 'Find Path'}
          </button>
        </div>
      </div>

      {/* Result */}
      {result && (
        <div className="glass rounded-2xl p-6 animate-slide-up">
          <h2 className="text-lg font-semibold mb-6">
            Connection Found — {result.edges.length} step{result.edges.length !== 1 ? 's' : ''}
          </h2>

          <div className="space-y-4">
            {result.nodes.map((person, i) => (
              <div key={person.id}>
                {/* Person card */}
                <Link
                  to={`/person/${person.id}`}
                  className="flex items-center gap-4 p-4 rounded-xl hover:bg-zinc-800/50 transition-colors"
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold ${
                    person.gender === 'male' ? 'bg-blue-500/10 text-blue-400'
                      : person.gender === 'female' ? 'bg-pink-500/10 text-pink-400'
                        : 'bg-purple-500/10 text-purple-400'
                  }`}>
                    {person.firstName[0]}{person.lastName[0]}
                  </div>
                  <div>
                    <p className="font-semibold">{person.firstName} {person.lastName}</p>
                    {person.firstNameTamil && (
                      <p className="tamil text-sm">{person.firstNameTamil} {person.lastNameTamil}</p>
                    )}
                  </div>
                </Link>

                {/* Relationship arrow */}
                {i < result.edges.length && (
                  <div className="flex items-center gap-3 pl-8 py-2">
                    <div className="w-px h-8 bg-emerald-500/30" />
                    <div className="flex items-center gap-2">
                      <span className="text-xs px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-full">
                        {RELATIONSHIP_LABELS[result.edges[i].type] || result.edges[i].type}
                      </span>
                      {result.edges[i].typeTamil && (
                        <span className="text-xs px-3 py-1 bg-zinc-800 text-zinc-400 rounded-full tamil">
                          {result.edges[i].typeTamil}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {notFound && (
        <div className="glass rounded-2xl p-8 text-center animate-slide-up">
          <GitFork className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
          <p className="text-zinc-400">No connection found between these two people.</p>
          <p className="text-sm text-zinc-600 mt-2">
            Make sure relationships are properly set up between family members.
          </p>
        </div>
      )}
    </div>
  );
}
