import React, { useEffect, useState } from 'react';
import { X, Navigation, Sparkles } from 'lucide-react';
import { INTEREST_CATEGORIES, INDIAN_CITIES } from '../data/seedData';
import IndiaBoundariesMap from './IndiaBoundariesMap';
import { findAdministrativeArea, loadIndiaBoundaries } from '../utils/indiaBoundaries';

export default function CreateCommunityModal({ isOpen, onClose, onCreateCommunity, showToast }) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState(INTEREST_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [members, setMembers] = useState('');
  const [contact, setContact] = useState('');
  const [selectedCityIdx, setSelectedCityIdx] = useState(0);
  const [locationText, setLocationText] = useState(INDIAN_CITIES[0].name);
  const [lat, setLat] = useState(INDIAN_CITIES[0].lat);
  const [lng, setLng] = useState(INDIAN_CITIES[0].lng);
  const [boundaries, setBoundaries] = useState(null);
  const [boundaryError, setBoundaryError] = useState('');
  const [locationArea, setLocationArea] = useState(null);
  const [locationAccuracy, setLocationAccuracy] = useState(null);
  const [locationConfirmed, setLocationConfirmed] = useState(false);
  const [mapFocusState, setMapFocusState] = useState('');

  useEffect(() => {
    let active = true;
    loadIndiaBoundaries()
      .then((data) => {
        if (active) {
          setBoundaries(data);
          const area = findAdministrativeArea(data, Number(lat), Number(lng));
          if (area) setLocationArea(area);
        }
      })
      .catch((error) => {
        if (active) setBoundaryError(error.message);
      });

    return () => {
      active = false;
    };
  }, []);

  if (!isOpen) return null;

  const handleCityPresetChange = (idx) => {
    setSelectedCityIdx(idx);
    const city = INDIAN_CITIES[idx];
    if (city) {
      setLocationText(city.name);
      setLat(city.lat);
      setLng(city.lng);
      setLocationArea(boundaries ? findAdministrativeArea(boundaries, city.lat, city.lng) : null);
      setLocationAccuracy(null);
      setLocationConfirmed(false);
    }
  };

  const handleLiveGpsFill = () => {
    if (!navigator.geolocation) {
      showToast('GPS is unavailable in this browser. Choose a map pin to confirm the location.');
      return;
    }
    showToast('Requesting a fresh, high-accuracy GPS position…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextLat = Number(pos.coords.latitude.toFixed(6));
        const nextLng = Number(pos.coords.longitude.toFixed(6));
        const area = findAdministrativeArea(boundaries, nextLat, nextLng);
        setLat(nextLat);
        setLng(nextLng);
        setLocationArea(area);
        setLocationAccuracy(pos.coords.accuracy);
        setLocationConfirmed(Boolean(area?.district));
        showToast(
          area?.district
            ? `GPS captured (±${Math.round(pos.coords.accuracy)} m) in ${area.district}, ${area.state}.`
            : 'GPS position is outside mapped Indian districts. Select an exact pin on the map.'
        );
      },
      (error) => {
        const message =
          error.code === error.PERMISSION_DENIED
            ? 'Location permission was denied. Allow location access or select a map pin.'
            : error.code === error.POSITION_UNAVAILABLE
              ? 'Your device could not determine a location. Try again or select a map pin.'
              : 'GPS timed out. Try again or select a map pin.';
        showToast(message);
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 }
    );
  };

  const handleMapLocationSelect = ({ lat: nextLat, lng: nextLng, area }) => {
    const roundedLat = Number(nextLat.toFixed(6));
    const roundedLng = Number(nextLng.toFixed(6));
    setLat(roundedLat);
    setLng(roundedLng);
    setLocationArea(area);
    setLocationAccuracy(null);
    setLocationConfirmed(Boolean(area?.district));
    if (!area?.district) {
      showToast('Place the pin inside a mapped Indian district to confirm its location.');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !description.trim()) return;
    if (!locationConfirmed || !locationArea?.district) {
      showToast('Confirm an exact map pin or GPS position inside an Indian district before creating the community.');
      return;
    }

    onCreateCommunity({
      name: name.trim(),
      category,
      description: description.trim(),
      members: members.trim() || '12 Founding Members',
      contact: contact.trim() || 'community@mcconnect.in',
      locationText: locationText.trim(),
      state: locationArea.state,
      district: locationArea.district,
      lat: Number(lat),
      lng: Number(lng),
      accuracy: locationAccuracy
    });

    setName('');
    setDescription('');
    setMembers('');
    setContact('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-cream border-2 border-forest rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl my-8">
        <div className="flex items-center justify-between pb-4 border-b border-sage/50">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-terracotta">
              <Sparkles className="w-3.5 h-3.5" /> Become a Community Head
            </span>
            <h2 className="font-display text-2xl font-bold text-forest-dark">Create Your Community</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white border border-sage flex items-center justify-center text-slate-700 hover:bg-terracotta hover:text-cream"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Community Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Kanchipuram Handloom Storytellers"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-sage text-sm focus:outline-none focus:border-forest"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Art / Interest Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-sage text-sm focus:outline-none focus:border-forest"
              >
                {INTEREST_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Community Description &amp; Cultural Identity *
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell audiences what makes your micro-community unique..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-sage text-sm focus:outline-none focus:border-forest"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Members &amp; Roles</label>
              <input
                type="text"
                value={members}
                onChange={(e) => setMembers(e.target.value)}
                placeholder="e.g., 16 Artisans & 4 Apprentices"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-sage text-sm focus:outline-none focus:border-forest"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Contact Details</label>
              <input
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Email / Phone / Meetup handle"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-sage text-sm focus:outline-none focus:border-forest"
              />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-sage space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-forest-dark">
                Exact Community Location
              </span>
              <button
                type="button"
                onClick={handleLiveGpsFill}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest text-cream text-[11px] font-bold"
              >
                <Navigation className="w-3 h-3" /> Use Current GPS
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">City Preset</label>
                <select
                  value={selectedCityIdx}
                  onChange={(e) => handleCityPresetChange(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-cream border border-sage text-xs"
                >
                  {INDIAN_CITIES.map((c, idx) => (
                    <option key={c.name} value={idx}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Address / Landmark</label>
                <input
                  type="text"
                  required
                  value={locationText}
                  onChange={(e) => setLocationText(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-cream border border-sage text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">GPS Latitude (°N)</label>
                <input
                  type="number"
                  step="any"
                  required
                  value={lat}
                  onChange={(e) => {
                    setLat(e.target.value);
                    setLocationArea(findAdministrativeArea(boundaries, Number(e.target.value), Number(lng)));
                    setLocationConfirmed(false);
                    setLocationAccuracy(null);
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-cream border border-sage text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">GPS Longitude (°E)</label>
                <input
                  type="number"
                  step="any"
                  required
                  value={lng}
                  onChange={(e) => {
                    setLng(e.target.value);
                    setLocationArea(findAdministrativeArea(boundaries, Number(lat), Number(e.target.value)));
                    setLocationConfirmed(false);
                    setLocationAccuracy(null);
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-cream border border-sage text-xs font-mono"
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className={locationConfirmed ? 'font-semibold text-forest' : 'text-slate-600'}>
                {locationConfirmed
                  ? `${locationArea.district} District, ${locationArea.state}${locationAccuracy !== null ? ` · GPS accuracy ±${Math.round(locationAccuracy)} m` : ' · Map pin confirmed'}`
                  : 'City presets are approximate. Confirm a precise point on the map or with GPS.'}
              </span>
              {boundaryError && <span className="text-red-700">{boundaryError}</span>}
            </div>
            {boundaries && (
              <div className="flex items-center gap-2">
                <label htmlFor="community-map-state" className="text-[11px] font-bold text-slate-600">
                  Zoom to state / UT:
                </label>
                <select
                  id="community-map-state"
                  value={mapFocusState}
                  onChange={(event) => setMapFocusState(event.target.value)}
                  className="rounded-lg border border-sage bg-cream px-2.5 py-1.5 text-xs"
                >
                  <option value="">All India</option>
                  {boundaries.states.map((state) => (
                    <option key={state.name} value={state.name}>
                      {state.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <IndiaBoundariesMap
              heightClass="h-64"
              interactive
              focusState={mapFocusState}
              onStateSelect={setMapFocusState}
              onLocationSelect={handleMapLocationSelect}
              markers={[
                {
                  id: 'community-pin',
                  lat: Number(lat),
                  lng: Number(lng),
                  color: locationConfirmed ? '#df6d14' : '#64748b',
                  selected: true
                }
              ]}
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full bg-white border border-sage text-xs font-bold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-terracotta hover:bg-terracotta/90 text-cream text-xs font-bold shadow-md"
            >
              Launch Community &amp; Open Studio
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
