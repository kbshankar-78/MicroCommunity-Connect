import React, { useState } from 'react';
import { Heart, MapPin, Navigation, PhoneCall, PlayCircle, Users } from 'lucide-react';
import { INDIAN_CITIES } from '../data/seedData';
import IndiaBoundariesMap from './IndiaBoundariesMap';

export function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export default function IndiaMapView({
  communities,
  videos,
  interestedIds,
  onToggleInterested,
  onOpenChannel,
  onPlayVideo,
  userGps,
  onUpdateUserGps,
  showToast
}) {
  const [states, setStates] = useState([]);
  const [selectedStateFilter, setSelectedStateFilter] = useState('All India');
  const [selectedCommId, setSelectedCommId] = useState(communities[0]?.id || '');

  const statesList = ['All India', ...states.map((state) => state.name)];
  const selectedCityIndex = INDIAN_CITIES.findIndex(
    (city) =>
      city.name === userGps.label ||
      userGps.label?.startsWith(city.name.split(' (')[0])
  );
  const enriched = communities
    .map((community) => ({
      ...community,
      distanceKm: calculateDistanceKm(userGps.lat, userGps.lng, community.lat, community.lng),
      commVideos: videos.filter((video) => video.communityId === community.id)
    }))
    .filter(
      (community) =>
        selectedStateFilter === 'All India' || community.state === selectedStateFilter
    )
    .sort((a, b) => a.distanceKm - b.distanceKm);
  const activeCommunity =
    enriched.find((community) => community.id === selectedCommId) || enriched[0];
  const markers = [
    ...enriched.map((community) => ({
      id: community.id,
      lat: community.lat,
      lng: community.lng,
      label: community.locationText.split(',')[0],
      color: community.id === activeCommunity?.id ? '#df6d14' : '#3a7d44',
      selected: community.id === activeCommunity?.id,
      onClick: () => setSelectedCommId(community.id)
    })),
    {
      id: 'user-location',
      lat: userGps.lat,
      lng: userGps.lng,
      label: 'YOU',
      color: '#1a291e'
    }
  ];

  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      showToast('GPS is unavailable in this browser. You can still browse the map and communities.');
      return;
    }

    showToast('Requesting a fresh, high-accuracy GPS position…');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = Number(position.coords.latitude.toFixed(6));
        const lng = Number(position.coords.longitude.toFixed(6));
        const accuracy = position.coords.accuracy;
        onUpdateUserGps({
          label: `Live GPS (${lat}°N, ${lng}°E)`,
          lat,
          lng,
          accuracy
        });
        showToast(`GPS located you at ${lat}°N, ${lng}°E (±${Math.round(accuracy)} m).`);
      },
      (error) => {
        const message =
          error.code === error.PERMISSION_DENIED
            ? 'Location permission was denied. Allow location access in your browser and retry.'
            : error.code === error.POSITION_UNAVAILABLE
              ? 'Your device could not determine a location. Check device location services and retry.'
              : 'GPS timed out. Try again somewhere with a clearer GPS signal.';
        showToast(message);
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 }
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sage bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleDetectGps}
            className="inline-flex items-center gap-2 rounded-xl bg-forest px-4 py-2 text-xs font-bold text-cream transition hover:bg-forest-dark"
          >
            <Navigation className="h-3.5 w-3.5" />
            <span>Use Live Device GPS</span>
          </button>
          <div className="flex items-center gap-2">
            <label htmlFor="map-city" className="text-xs font-bold text-slate-600">
              Preview city:
            </label>
            <select
              id="map-city"
              value={selectedCityIndex}
              onChange={(event) => {
                const city = INDIAN_CITIES[Number(event.target.value)];
                if (city) onUpdateUserGps({ label: city.name, lat: city.lat, lng: city.lng });
              }}
              className="rounded-xl border border-sage bg-cream px-3 py-2 text-xs font-semibold text-slate-800 focus:border-forest focus:outline-none"
            >
              <option value="-1" disabled>
                Select a city
              </option>
              {INDIAN_CITIES.map((city, index) => (
                <option key={city.name} value={index}>
                  {city.name}
                </option>
              ))}
            </select>
          </div>
          {userGps.accuracy !== undefined && (
            <span className="text-[11px] text-slate-600">
              GPS accuracy ±{Math.round(userGps.accuracy)} m
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="map-state" className="text-xs font-bold text-slate-600">
            Focus state / UT:
          </label>
          <select
            id="map-state"
            value={selectedStateFilter}
            onChange={(event) => setSelectedStateFilter(event.target.value)}
            className="rounded-xl border border-sage bg-cream px-3 py-2 text-xs font-semibold text-slate-800 focus:border-forest focus:outline-none"
          >
            {statesList.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="relative rounded-3xl border-2 border-sage bg-white p-4 shadow-md lg:col-span-7">
          <IndiaBoundariesMap
            focusState={selectedStateFilter === 'All India' ? '' : selectedStateFilter}
            onStateSelect={setSelectedStateFilter}
            markers={markers}
            onStatesLoaded={setStates}
          />
          <div className="mt-3 flex flex-wrap gap-3 text-[11px] font-semibold text-slate-700">
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-terracotta" /> Selected community
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-forest" /> Community
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-slate-900" /> Your location
            </span>
          </div>
          <p className="mt-2 text-[10px] leading-relaxed text-slate-500">
            Data: geoBoundaries — state/UT boundaries (2011, CC BY 2.5 IN); district boundaries
            (2021, ODbL 1.0). 36 states/UTs and 735 districts. Zoom in to reveal district
            boundaries; select a state to see district names.
          </p>
        </div>

        <div className="space-y-4 lg:col-span-5">
          {activeCommunity && (
            <div className="space-y-4 rounded-3xl border-2 border-forest bg-white p-5 shadow-md">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-terracotta">
                    {activeCommunity.category} · {activeCommunity.distanceKm} km away
                  </span>
                  <h3 className="mt-0.5 font-display text-xl font-bold text-forest-dark">
                    {activeCommunity.name}
                  </h3>
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-600">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-forest" />
                    <span>{activeCommunity.locationText}</span>
                  </p>
                  {(activeCommunity.district || activeCommunity.state) && (
                    <p className="ml-5 mt-1 text-[11px] text-slate-500">
                      {[activeCommunity.district, activeCommunity.state].filter(Boolean).join(', ')}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onToggleInterested(activeCommunity.id)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    interestedIds.includes(activeCommunity.id)
                      ? 'bg-terracotta text-cream shadow-sm'
                      : 'border border-terracotta bg-cream text-terracotta hover:bg-terracotta/10'
                  }`}
                >
                  <Heart
                    className={`h-3.5 w-3.5 ${
                      interestedIds.includes(activeCommunity.id) ? 'fill-cream' : ''
                    }`}
                  />
                  <span>{interestedIds.includes(activeCommunity.id) ? 'Interested ✓' : 'Interested'}</span>
                </button>
              </div>

              <p className="text-xs leading-relaxed text-slate-700">{activeCommunity.description}</p>
              <div className="grid grid-cols-2 gap-2 rounded-xl border border-sage/50 bg-cream p-3 text-[11px]">
                <div className="flex items-center gap-1.5 text-slate-700">
                  <Users className="h-3.5 w-3.5 shrink-0 text-forest" />
                  <span className="truncate">{activeCommunity.members}</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-700">
                  <PhoneCall className="h-3.5 w-3.5 shrink-0 text-forest" />
                  <span className="truncate">{activeCommunity.contact}</span>
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold text-forest-dark">
                    Community videos ({activeCommunity.commVideos.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenChannel(activeCommunity.id)}
                    className="text-xs font-bold text-terracotta hover:underline"
                  >
                    Open Full Channel →
                  </button>
                </div>
                <div className="space-y-2">
                  {activeCommunity.commVideos.map((video) => (
                    <button
                      type="button"
                      key={video.id}
                      onClick={() => onPlayVideo(video.id)}
                      className="flex w-full items-center justify-between gap-3 rounded-xl border border-sage/50 bg-cream p-2.5 text-left transition hover:bg-sage/25"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <PlayCircle className="h-5 w-5 shrink-0 text-forest" />
                        <span className="min-w-0">
                          <span className="block truncate text-xs font-bold text-slate-900">
                            {video.title}
                          </span>
                          <span className="text-[11px] text-slate-600">
                            {video.orientation === 'portrait' ? '9:16 Portrait' : '16:9 Landscape'} ·{' '}
                            {video.duration} · ★ {video.rating}
                          </span>
                        </span>
                      </span>
                      <span className="shrink-0 text-[11px] font-bold text-forest">Watch</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-sage bg-white p-4 shadow-sm">
            <h4 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-600">
              Communities in {selectedStateFilter} ({enriched.length})
            </h4>
            <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
              {enriched.map((community) => (
                <button
                  key={community.id}
                  type="button"
                  onClick={() => setSelectedCommId(community.id)}
                  className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
                    community.id === activeCommunity?.id
                      ? 'border-forest bg-forest font-bold text-cream'
                      : 'border-sage/50 bg-cream text-slate-800 hover:bg-sage/20'
                  }`}
                >
                  <span className="truncate">{community.name}</span>
                  <span
                    className={`ml-2 shrink-0 rounded-full px-2 py-0.5 text-[11px] ${
                      community.id === activeCommunity?.id
                        ? 'bg-terracotta text-cream'
                        : 'bg-sage/40 text-forest-dark'
                    }`}
                  >
                    {community.distanceKm} km
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
