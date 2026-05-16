import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import { Globe, Users } from 'lucide-react';
import { persons } from '../lib/api';
import type { Person } from '../lib/types';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet's default icon path issue with bundlers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

function createCustomIcon(gender: string, isAlive: boolean) {
  const color = gender === 'male' ? '#3b82f6' : gender === 'female' ? '#ec4899' : '#a855f7';
  const opacity = isAlive ? 1 : 0.5;

  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="
        width: 32px; height: 32px;
        background: ${color};
        opacity: ${opacity};
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.4);
        display: flex; align-items: center; justify-content: center;
      ">
        <span style="
          transform: rotate(45deg);
          color: white;
          font-size: 12px;
          font-weight: bold;
        ">${gender === 'male' ? '♂' : gender === 'female' ? '♀' : '⚥'}</span>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
}

function FitBounds({ markers }: { markers: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (markers.length > 0) {
      const bounds = L.latLngBounds(markers.map(([lat, lng]) => [lat, lng]));
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [markers, map]);
  return null;
}

export default function MapView() {
  const [people, setPeople] = useState<Person[]>([]);
  const [mode, setMode] = useState<'birth' | 'current'>('birth');

  useEffect(() => {
    persons.list().then(setPeople);
  }, []);

  const markersData = people.filter(p => {
    if (mode === 'birth') return p.birthLatitude && p.birthLongitude;
    return p.currentLatitude && p.currentLongitude;
  }).map(p => ({
    person: p,
    lat: mode === 'birth' ? p.birthLatitude! : p.currentLatitude!,
    lng: mode === 'birth' ? p.birthLongitude! : p.currentLongitude!,
  }));

  // Country stats
  const countryCounts: Record<string, number> = {};
  people.forEach(p => {
    const country = mode === 'birth' ? p.countryOfBirth : p.currentCountry;
    if (country) countryCounts[country] = (countryCounts[country] || 0) + 1;
  });

  return (
    <div className="h-screen flex flex-col">
      {/* Top bar */}
      <div className="glass border-b border-zinc-800/50 p-4 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <Globe className="w-6 h-6 text-blue-400" />
          <div>
            <h1 className="text-xl font-bold">World Map</h1>
            <p className="text-xs text-zinc-500">
              {markersData.length} locations from {Object.keys(countryCounts).length} countries
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="glass rounded-xl p-1 flex">
            <button
              onClick={() => setMode('birth')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                mode === 'birth' ? 'bg-emerald-500/20 text-emerald-400' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              Birth Places
            </button>
            <button
              onClick={() => setMode('current')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                mode === 'current' ? 'bg-blue-500/20 text-blue-400' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              Current Locations
            </button>
          </div>
        </div>
      </div>

      {/* Map */}
      <div className="flex-1 relative">
        <MapContainer
          center={[20, 0]}
          zoom={2}
          className="h-full w-full"
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://carto.com/">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />

          {markersData.map(({ person, lat, lng }) => (
            <Marker
              key={person.id}
              position={[lat, lng]}
              icon={createCustomIcon(person.gender, person.isAlive)}
            >
              <Popup className="custom-popup">
                <div className="min-w-[200px]">
                  <div className="flex items-center gap-3 mb-2">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold ${
                      person.gender === 'male' ? 'bg-blue-100 text-blue-600' : 'bg-pink-100 text-pink-600'
                    }`}>
                      {person.photoUrl ? (
                        <img src={person.photoUrl} alt="" className="w-10 h-10 rounded-lg object-cover" />
                      ) : (
                        person.firstName[0] + person.lastName[0]
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-zinc-900">
                        {person.firstName} {person.lastName}
                      </p>
                      {person.firstNameTamil && (
                        <p className="text-xs text-zinc-500">{person.firstNameTamil}</p>
                      )}
                    </div>
                  </div>
                  <div className="text-xs text-zinc-600 space-y-1">
                    {mode === 'birth' ? (
                      <p>Born: {[person.placeOfBirth, person.stateOfBirth, person.countryOfBirth].filter(Boolean).join(', ')}</p>
                    ) : (
                      <p>Lives: {[person.currentCity, person.currentState, person.currentCountry].filter(Boolean).join(', ')}</p>
                    )}
                    {person.dateOfBirth && <p>DOB: {person.dateOfBirth}</p>}
                    {person.occupation && <p>{person.occupation}</p>}
                  </div>
                  <Link
                    to={`/person/${person.id}`}
                    className="block mt-2 text-center text-xs text-emerald-600 hover:text-emerald-700 font-medium"
                  >
                    View Profile →
                  </Link>
                </div>
              </Popup>
            </Marker>
          ))}

          <FitBounds markers={markersData.map(m => [m.lat, m.lng])} />
        </MapContainer>

        {/* Country stats overlay */}
        <div className="absolute bottom-6 left-6 glass rounded-2xl p-4 z-[1000] max-w-xs">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-400" />
            {mode === 'birth' ? 'Born In' : 'Living In'}
          </h3>
          <div className="space-y-1.5 max-h-[200px] overflow-y-auto">
            {Object.entries(countryCounts)
              .sort(([, a], [, b]) => b - a)
              .map(([country, count]) => (
                <div key={country} className="flex items-center justify-between text-sm">
                  <span className="text-zinc-400">{country}</span>
                  <span className="text-zinc-300 font-medium">{count}</span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
