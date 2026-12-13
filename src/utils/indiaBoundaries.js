let boundariesPromise;

export function loadIndiaBoundaries() {
  if (!boundariesPromise) {
    boundariesPromise = fetch(`${import.meta.env.BASE_URL}data/india-boundaries.json`)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`India boundary data request failed (${response.status}).`);
        }
        return response.json();
      })
      .catch((error) => {
        boundariesPromise = undefined;
        throw error;
      });
  }

  return boundariesPromise;
}

function isInsideRing(point, ring) {
  let inside = false;

  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const [x1, y1] = ring[i];
    const [x2, y2] = ring[j];
    const intersects =
      (y1 > point[1]) !== (y2 > point[1]) &&
      point[0] < ((x2 - x1) * (point[1] - y1)) / (y2 - y1) + x1;

    if (intersects) inside = !inside;
  }

  return inside;
}

function geometryContainsPoint(geometry, point) {
  const polygons =
    geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;

  return polygons.some(
    (polygon) =>
      isInsideRing(point, polygon[0]) &&
      !polygon.slice(1).some((hole) => isInsideRing(point, hole))
  );
}

export function findAdministrativeArea(boundaries, lat, lng) {
  if (!boundaries || !Number.isFinite(lat) || !Number.isFinite(lng)) return null;

  const point = [lng, lat];
  const district = boundaries.districts.find((feature) =>
    geometryContainsPoint(feature.geometry, point)
  );
  const stateName =
    district?.state ||
    boundaries.states.find((feature) => geometryContainsPoint(feature.geometry, point))?.name;
  const state = boundaries.states.find((feature) => feature.name === stateName);

  return stateName ? { state: stateName, district: district?.name || '', stateFeature: state } : null;
}
