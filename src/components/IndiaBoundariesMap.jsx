import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { findAdministrativeArea, loadIndiaBoundaries } from '../utils/indiaBoundaries';

const MAP_WIDTH = 720;
const MAP_HEIGHT = 740;
const MIN_ZOOM = 1;
const MAX_ZOOM = 8;

function coordinatesToPath(geometry, project) {
  const polygons =
    geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;

  return polygons
    .map((polygon) =>
      polygon
        .map(
          (ring) =>
            `${ring
              .map(([lng, lat], index) => {
                const point = project(lat, lng);
                return `${index === 0 ? 'M' : 'L'}${point.x},${point.y}`;
              })
              .join(' ')} Z`
        )
        .join(' ')
    )
    .join(' ');
}

function geometryBounds(geometry) {
  const polygons =
    geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  const bounds = [Infinity, Infinity, -Infinity, -Infinity];

  polygons.forEach((polygon) =>
    polygon.forEach((ring) =>
      ring.forEach(([lng, lat]) => {
        bounds[0] = Math.min(bounds[0], lng);
        bounds[1] = Math.min(bounds[1], lat);
        bounds[2] = Math.max(bounds[2], lng);
        bounds[3] = Math.max(bounds[3], lat);
      })
    )
  );

  return bounds;
}

export default function IndiaBoundariesMap({
  focusState = '',
  onStateSelect,
  onLocationSelect,
  markers = [],
  heightClass = 'h-[560px]',
  interactive = false,
  showControls = true,
  onStatesLoaded
}) {
  const [boundaries, setBoundaries] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef(null);
  const didDragRef = useRef(false);
  const svgRef = useRef(null);

  useEffect(() => {
    let active = true;
    loadIndiaBoundaries()
      .then((data) => {
        if (!active) return;
        setBoundaries(data);
        onStatesLoaded?.(data.states);
      })
      .catch((error) => {
        if (active) setLoadError(error.message);
      });

    return () => {
      active = false;
    };
  }, [onStatesLoaded]);

  const project = useMemo(() => {
    if (!boundaries) return () => ({ x: 0, y: 0 });
    const [minLng, minLat, maxLng, maxLat] = boundaries.bounds;
    return (lat, lng) => ({
      x: ((lng - minLng) / (maxLng - minLng)) * MAP_WIDTH,
      y: MAP_HEIGHT - ((lat - minLat) / (maxLat - minLat)) * MAP_HEIGHT
    });
  }, [boundaries]);

  const statePaths = useMemo(
    () =>
      boundaries?.states.map((feature) => ({
        ...feature,
        path: coordinatesToPath(feature.geometry, project)
      })) || [],
    [boundaries, project]
  );
  const districtPaths = useMemo(
    () =>
      boundaries?.districts.map((feature) => ({
        ...feature,
        path: coordinatesToPath(feature.geometry, project)
      })) || [],
    [boundaries, project]
  );

  useEffect(() => {
    if (!focusState || !boundaries) {
      setZoom(1);
      setPan({ x: 0, y: 0 });
      return;
    }

    const feature = boundaries.states.find((state) => state.name === focusState);
    if (!feature) return;

    const [minLng, minLat, maxLng, maxLat] = geometryBounds(feature.geometry);
    const center = project((minLat + maxLat) / 2, (minLng + maxLng) / 2);
    const nextZoom = Math.min(
      MAX_ZOOM,
      Math.max(2.2, Math.min(5, 420 / Math.max(maxLng - minLng, maxLat - minLat)))
    );
    setZoom(nextZoom);
    setPan({
      x: (MAP_WIDTH / 2 - center.x) * nextZoom,
      y: (MAP_HEIGHT / 2 - center.y) * nextZoom
    });
  }, [boundaries, focusState, project]);

  const handlePointerDown = (event) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    didDragRef.current = false;
    dragRef.current = { x: event.clientX, y: event.clientY, pan };
  };

  const handlePointerMove = (event) => {
    if (!dragRef.current) return;
    if (
      Math.abs(event.clientX - dragRef.current.x) > 4 ||
      Math.abs(event.clientY - dragRef.current.y) > 4
    ) {
      didDragRef.current = true;
    }
    const rect = svgRef.current.getBoundingClientRect();
    setPan({
      x: dragRef.current.pan.x + ((event.clientX - dragRef.current.x) * MAP_WIDTH) / rect.width,
      y: dragRef.current.pan.y + ((event.clientY - dragRef.current.y) * MAP_HEIGHT) / rect.height
    });
  };

  const handleMapClick = (event) => {
    if (!interactive || !onLocationSelect || didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    const point = svgRef.current.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    const local = point.matrixTransform(svgRef.current.getScreenCTM().inverse());
    const mapX = (local.x - MAP_WIDTH / 2 - pan.x) / zoom + MAP_WIDTH / 2;
    const mapY = (local.y - MAP_HEIGHT / 2 - pan.y) / zoom + MAP_HEIGHT / 2;
    const [minLng, minLat, maxLng, maxLat] = boundaries.bounds;
    const lat = minLat + ((MAP_HEIGHT - mapY) / MAP_HEIGHT) * (maxLat - minLat);
    const lng = minLng + (mapX / MAP_WIDTH) * (maxLng - minLng);
    const area = findAdministrativeArea(boundaries, lat, lng);
    onLocationSelect({ lat, lng, area });
  };

  const handleWheel = (event) => {
    if (!interactive) return;
    event.preventDefault();
    setZoom((current) =>
      Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, current + (event.deltaY < 0 ? 0.25 : -0.25)))
    );
  };

  const transform = `translate(${pan.x} ${pan.y}) translate(${MAP_WIDTH / 2} ${
    MAP_HEIGHT / 2
  }) scale(${zoom}) translate(${-MAP_WIDTH / 2} ${-MAP_HEIGHT / 2})`;

  if (loadError) {
    return (
      <div className={`${heightClass} flex items-center justify-center rounded-2xl border border-sage bg-white p-5 text-center text-sm text-red-700`}>
        India map boundaries could not be loaded: {loadError}
      </div>
    );
  }

  if (!boundaries) {
    return (
      <div className={`${heightClass} flex items-center justify-center rounded-2xl border border-sage bg-white text-sm text-slate-600`}>
        Loading India state and district boundaries…
      </div>
    );
  }

  return (
    <div className={`relative ${heightClass} overflow-hidden rounded-2xl border border-sage bg-white`}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        className={`h-full w-full select-none ${interactive ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={() => {
          dragRef.current = null;
        }}
        onPointerCancel={() => {
          dragRef.current = null;
        }}
        onClick={handleMapClick}
        onWheel={handleWheel}
        aria-label="Interactive map of India with state and district boundaries"
      >
        <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="#ffffff" />
        <g transform={transform}>
          {zoom >= 1.25 &&
            districtPaths.map((district) => {
              const isFocusedState = !focusState || district.state === focusState;
              if (!isFocusedState) return null;
              return (
                <path
                  key={`${district.state}-${district.name}`}
                  d={district.path}
                  fill="none"
                  stroke="#b8c2bb"
                  strokeWidth={0.75 / zoom}
                  vectorEffect="non-scaling-stroke"
                  aria-label={`${district.name}, ${district.state}`}
                >
                  <title>{`${district.name}, ${district.state}`}</title>
                </path>
              );
            })}
          {statePaths.map((state) => (
            <path
              key={state.name}
              d={state.path}
              fill={state.name === focusState ? '#f0f4f1' : 'transparent'}
              stroke="#52645a"
              strokeWidth={1.5 / zoom}
              vectorEffect="non-scaling-stroke"
              onClick={(event) => {
                if (!onStateSelect || interactive) return;
                event.stopPropagation();
                onStateSelect(state.name);
              }}
              style={onStateSelect ? { cursor: 'pointer' } : undefined}
            >
              <title>{state.name}</title>
            </path>
          ))}
          {zoom >= 1.7 &&
            statePaths.map((state) => {
              const point = project(state.center[1], state.center[0]);
              return (
                <text
                  key={`label-${state.name}`}
                  x={point.x}
                  y={point.y}
                  textAnchor="middle"
                  fontSize={Math.max(3, 8 / zoom)}
                  fontWeight="700"
                  fill="#26372c"
                  stroke="#ffffff"
                  strokeWidth={2 / zoom}
                  paintOrder="stroke"
                  pointerEvents="none"
                >
                  {state.name}
                </text>
              );
            })}
          {zoom >= 2.4 &&
            focusState &&
            districtPaths
              .filter((district) => district.state === focusState)
              .map((district) => {
                const point = project(district.center[1], district.center[0]);
                return (
                  <text
                    key={`district-${district.name}`}
                    x={point.x}
                    y={point.y}
                    textAnchor="middle"
                    fontSize={Math.max(2.2, 5 / zoom)}
                    fontWeight="600"
                    fill="#37443c"
                    stroke="#ffffff"
                    strokeWidth={1.3 / zoom}
                    paintOrder="stroke"
                    pointerEvents="none"
                  >
                    {district.name}
                  </text>
                );
              })}
          {markers.map((marker) => {
            const point = project(marker.lat, marker.lng);
            return (
              <g
                key={marker.id}
                onClick={(event) => {
                  event.stopPropagation();
                  marker.onClick?.();
                }}
                style={marker.onClick ? { cursor: 'pointer' } : undefined}
              >
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={(marker.selected ? 9 : 6) / zoom}
                  fill={marker.color || '#3a7d44'}
                  stroke="#ffffff"
                  strokeWidth={2}
                  vectorEffect="non-scaling-stroke"
                />
                {marker.label && (
                  <text
                    x={point.x + 8}
                    y={point.y - 7}
                    fontSize={8 / zoom}
                    fontWeight="700"
                    fill="#1a291e"
                    stroke="#ffffff"
                    strokeWidth={2}
                    paintOrder="stroke"
                  >
                    {marker.label}
                  </text>
                )}
              </g>
            );
          })}
          {interactive && onLocationSelect && (
            <g pointerEvents="none">
              <text
                x={MAP_WIDTH / 2}
                y={MAP_HEIGHT - 12}
                textAnchor="middle"
                fontSize="12"
                fill="#52645a"
                stroke="#ffffff"
                strokeWidth="3"
                paintOrder="stroke"
              >
                Click the map to place the community pin
              </text>
            </g>
          )}
        </g>
      </svg>
      {showControls && (
        <div className="absolute right-3 top-3 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((current) => Math.min(MAX_ZOOM, current + 0.5))}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-sage bg-white text-forest shadow-sm hover:bg-cream"
            title="Zoom in"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((current) => Math.max(MIN_ZOOM, current - 0.5))}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-sage bg-white text-forest shadow-sm hover:bg-cream"
            title="Zoom out"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setPan({ x: 0, y: 0 });
              onStateSelect?.('');
            }}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-sage bg-white text-forest shadow-sm hover:bg-cream"
            title="Reset map"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      )}
      <div className="absolute bottom-2 left-2 rounded-lg border border-sage bg-white/95 px-2 py-1 text-[9px] text-slate-600">
        geoBoundaries · States 2011 / districts 2021
      </div>
    </div>
  );
}
