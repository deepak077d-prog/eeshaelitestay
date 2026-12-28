import { useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Building2,
  ExternalLink,
  Loader2,
  MapPin,
  Navigation,
  RotateCcw,
} from 'lucide-react';
import { HOTEL_INFO } from '../data/hotelData';

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() ?? '';
const ATTRIBUTION_IDS = ['gmp_mcp_codeassist_v1_aistudio'];

interface ResolvedPlace {
  id: string;
  name: string;
  address: string;
  location: { lat: number; lng: number };
  googleMapsURI: string;
  distanceMeters?: number;
}

function isQuotaError(err: unknown): boolean {
  const text = String(err ?? '');
  return (
    text.includes('RESOURCE_EXHAUSTED') ||
    text.includes('OVER_QUERY_LIMIT') ||
    text.includes('QuotaExceededError') ||
    text.includes('429')
  );
}

function formatDistanceLabel(meters?: number): string | null {
  if (typeof meters !== 'number' || !Number.isFinite(meters)) {
    return null;
  }
  if (meters < 1000) {
    return `${Math.round(meters / 10) * 10} m away`;
  }
  return `${(meters / 1000).toFixed(1)} km away`;
}

function toLatLngLiteral(loc: google.maps.LatLng | google.maps.LatLngLiteral | null | undefined): {
  lat: number;
  lng: number;
} | null {
  if (!loc) return null;
  if (typeof (loc as google.maps.LatLng).lat === 'function') {
    const ll = loc as google.maps.LatLng;
    return { lat: ll.lat(), lng: ll.lng() };
  }
  const lit = loc as google.maps.LatLngLiteral;
  return { lat: lit.lat, lng: lit.lng };
}

function buildMapsSearchUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

function buildDirectionsUrl(destination: string): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}

interface HotelMarkerProps {
  place: ResolvedPlace;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}

function HotelMarker({ place, isOpen, onToggle, onClose }: HotelMarkerProps) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={place.location}
        title={HOTEL_INFO.name}
        zIndex={30}
        onClick={onToggle}
      >
        <Pin background="#8A641E" borderColor="#5C4111" glyphColor="#FFFFFF" scale={1.2} />
      </AdvancedMarker>
      {isOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={250}
          headerContent={
            <span className="text-sm font-semibold text-[#171614]">{HOTEL_INFO.name}</span>
          }
          onCloseClick={onClose}
        >
          <div className="text-[#171614]">
            <p className="text-xs leading-relaxed text-[#524E47]">{HOTEL_INFO.address}</p>
            <p className="mt-1 text-xs font-medium text-[#8A641E]">{HOTEL_INFO.landmark}</p>
            <a
              href={buildDirectionsUrl(HOTEL_INFO.address)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#171614] underline hover:text-[#8A641E]"
            >
              Get directions
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

interface ParkMarkerProps {
  place: ResolvedPlace;
  isSelected: boolean;
  onSelect: () => void;
  onClose: () => void;
}

function ParkMarker({ place, isSelected, onSelect, onClose }: ParkMarkerProps) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const distanceLabel = formatDistanceLabel(place.distanceMeters);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={place.location}
        title={place.name}
        zIndex={isSelected ? 25 : 10}
        onClick={onSelect}
      >
        <Pin
          background={isSelected ? '#166534' : '#171614'}
          borderColor={isSelected ? '#14532d' : '#000000'}
          glyphColor="#FFFFFF"
          scale={isSelected ? 1.15 : 0.95}
        />
      </AdvancedMarker>
      {isSelected && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={250}
          headerContent={<span className="text-sm font-semibold text-[#171614]">{place.name}</span>}
          onCloseClick={onClose}
        >
          <div className="text-[#171614]">
            {distanceLabel && (
              <p className="text-xs font-medium text-[#166534]">{distanceLabel} (approx.)</p>
            )}
            {place.address && (
              <p className="mt-1 text-xs leading-relaxed text-[#524E47]">{place.address}</p>
            )}
            <a
              href={place.googleMapsURI}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#171614] underline hover:text-[#8A641E]"
            >
              View on Google Maps
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

interface MapViewportControllerProps {
  hotel: ResolvedPlace;
  parks: ResolvedPlace[];
  selectedId: string | null;
  fitToken: number;
}

function MapViewportController({ hotel, parks, selectedId, fitToken }: MapViewportControllerProps) {
  const map = useMap();
  const coreLib = useMapsLibrary('core');

  useEffect(() => {
    if (!map || !coreLib || selectedId !== null) return;
    if (parks.length === 0) {
      map.setCenter(hotel.location);
      map.setZoom(15);
      return;
    }
    const bounds = new coreLib.LatLngBounds();
    bounds.extend(hotel.location);
    parks.forEach((park) => bounds.extend(park.location));
    map.fitBounds(bounds, 56);
  }, [map, coreLib, hotel.location.lat, hotel.location.lng, parks.length, fitToken, selectedId]);

  useEffect(() => {
    if (!map || !selectedId) return;
    const target = selectedId === 'hotel' ? hotel : parks.find((p) => p.id === selectedId);
    if (target) {
      map.panTo(target.location);
      const currentZoom = map.getZoom();
      if (typeof currentZoom === 'number' && currentZoom < 14) {
        map.setZoom(14);
      }
    }
  }, [map, selectedId, hotel.location.lat, hotel.location.lng, parks]);

  return null;
}

interface MapFallbackCardProps {
  message: string;
}

function MapFallbackCard({ message }: MapFallbackCardProps) {
  return (
    <div className="flex h-[360px] w-full flex-col items-center justify-center rounded-lg border border-[#E6E2DA] bg-white px-6 text-center sm:h-[400px]">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F3F0EA] text-[#8A641E]">
        <MapPin className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="mt-4 font-[family-name:var(--font-display)] text-xl font-semibold text-[#171614]">
        {HOTEL_INFO.name}, {HOTEL_INFO.shortLocation}
      </h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-[#524E47]">{message}</p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <a
          href={buildMapsSearchUrl(`${HOTEL_INFO.name}, ${HOTEL_INFO.address}`)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-md bg-[#171614] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#8A641E]"
        >
          Open in Google Maps
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </a>
        <a
          href={buildDirectionsUrl(HOTEL_INFO.address)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-md border border-[#D6D0C4] bg-[#FAF9F6] px-4 py-2.5 text-sm font-medium text-[#171614] transition-colors hover:bg-[#F3F0EA]"
        >
          <Navigation className="h-4 w-4 text-[#8A641E]" aria-hidden="true" />
          Get Directions
        </a>
      </div>
    </div>
  );
}

function LiveMapContent() {
  const placesLib = useMapsLibrary('places');
  const geometryLib = useMapsLibrary('geometry');

  const [hotel, setHotel] = useState<ResolvedPlace | null>(null);
  const [parks, setParks] = useState<ResolvedPlace[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [fitToken, setFitToken] = useState(0);

  const inFlightRef = useRef<{ key: string; promise: Promise<void> } | null>(null);
  const lastFetchedKeyRef = useRef<string | null>(null);

  const requestKey = `${HOTEL_INFO.name}|${HOTEL_INFO.address}|omr-it-parks`;

  useEffect(() => {
    if (!placesLib || !geometryLib) return;
    if (lastFetchedKeyRef.current === requestKey) return;

    let cancelled = false;

    const run = async () => {
      try {
        const hotelQuery = `${HOTEL_INFO.name}, Sholinganallur, Chennai 600119`;
        const fields = ['id', 'displayName', 'location', 'formattedAddress', 'googleMapsURI'];

        let hotelRes = await placesLib.Place.searchByText({
          textQuery: hotelQuery,
          fields,
          region: 'IN',
          language: 'en',
          maxResultCount: 1,
        });

        let foundHotel = hotelRes.places?.[0];
        let hotelCoords = toLatLngLiteral(foundHotel?.location);

        // Fall back to landmark query if the property listing isn't indexed verbatim.
        if (!foundHotel || !hotelCoords) {
          hotelRes = await placesLib.Place.searchByText({
            textQuery: `${HOTEL_INFO.landmark.replace(/^Opposite\s+/i, '')}, Sholinganallur, Chennai 600119`,
            fields,
            region: 'IN',
            language: 'en',
            maxResultCount: 1,
          });
          foundHotel = hotelRes.places?.[0];
          hotelCoords = toLatLngLiteral(foundHotel?.location);
        }

        if (!foundHotel || !hotelCoords) {
          throw new Error('Could not resolve hotel location.');
        }

        const resolvedHotel: ResolvedPlace = {
          id: 'hotel',
          name: HOTEL_INFO.name,
          address: foundHotel.formattedAddress || HOTEL_INFO.address,
          location: hotelCoords,
          googleMapsURI:
            foundHotel.googleMapsURI || buildMapsSearchUrl(`${HOTEL_INFO.name}, ${HOTEL_INFO.address}`),
        };

        const parksRes = await placesLib.Place.searchByText({
          textQuery: 'IT parks technology parks along OMR Sholinganallur Chennai',
          fields,
          locationBias: {
            center: hotelCoords,
            radius: 7000,
          },
          region: 'IN',
          language: 'en',
          maxResultCount: 6,
        });

        const resolvedParks: ResolvedPlace[] = (parksRes.places ?? [])
          .map((place, index): ResolvedPlace | null => {
            const loc = toLatLngLiteral(place.location);
            const name = place.displayName?.trim();
            if (!loc || !name) return null;
            const distanceMeters = geometryLib.spherical.computeDistanceBetween(hotelCoords, loc);
            return {
              id: place.id || `park-${index}`,
              name,
              address: place.formattedAddress || '',
              location: loc,
              googleMapsURI:
                place.googleMapsURI || buildMapsSearchUrl(`${name}, Sholinganallur, Chennai`),
              distanceMeters,
            };
          })
          .filter((item): item is ResolvedPlace => item !== null)
          .sort((a, b) => (a.distanceMeters ?? 0) - (b.distanceMeters ?? 0));

        if (!cancelled) {
          lastFetchedKeyRef.current = requestKey;
          setHotel(resolvedHotel);
          setParks(resolvedParks);
          setErrorMessage(null);
          setLoading(false);
        }
      } catch (err) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        if (!cancelled) {
          lastFetchedKeyRef.current = requestKey;
          setErrorMessage(
            'Unable to load the interactive map right now. You can open our exact location or directions directly in Google Maps.'
          );
          setLoading(false);
        }
      } finally {
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
      }
    };

    if (inFlightRef.current?.key === requestKey) {
      return () => {
        cancelled = true;
      };
    }

    const promise = run();
    inFlightRef.current = { key: requestKey, promise };

    return () => {
      cancelled = true;
    };
  }, [placesLib, geometryLib, requestKey]);

  const handleResetView = () => {
    setSelectedId(null);
    setFitToken((n) => n + 1);
  };

  const handleSelectParkCard = (parkId: string) => {
    setSelectedId(parkId);
    const mapEl = document.getElementById('map');
    if (mapEl) {
      mapEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (loading) {
    return (
      <div className="flex h-[360px] w-full flex-col items-center justify-center rounded-lg border border-[#E6E2DA] bg-white sm:h-[420px]">
        <Loader2 className="h-6 w-6 animate-spin text-[#8A641E]" aria-hidden="true" />
        <p className="mt-3 text-sm text-[#524E47]">
          Loading Google Map &amp; nearby IT parks along OMR&hellip;
        </p>
      </div>
    );
  }

  if (errorMessage || !hotel) {
    return <MapFallbackCard message={errorMessage || HOTEL_INFO.address} />;
  }

  return (
    <div className="space-y-8">
      <div className="overflow-hidden rounded-lg border border-[#E6E2DA] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E2DA] px-4 py-3 sm:px-5">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#524E47]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#171614]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#8A641E]" aria-hidden="true" />
              {HOTEL_INFO.name}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#171614]" aria-hidden="true" />
              Nearby IT parks (click pin or card)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetView}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#D6D0C4] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#171614] transition-colors hover:bg-[#F3F0EA]"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#8A641E]" aria-hidden="true" />
              Fit all
            </button>
            <a
              href={buildDirectionsUrl(HOTEL_INFO.address)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#171614] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#8A641E]"
            >
              <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
              Directions
            </a>
          </div>
        </div>

        <div className="h-[360px] w-full sm:h-[420px]">
          <GoogleMap
            mapId="DEMO_MAP_ID"
            internalUsageAttributionIds={ATTRIBUTION_IDS}
            defaultCenter={hotel.location}
            defaultZoom={13}
            gestureHandling="cooperative"
            mapTypeControl={false}
            streetViewControl={false}
            className="h-full w-full"
          >
            <HotelMarker
              place={hotel}
              isOpen={selectedId === 'hotel'}
              onToggle={() => setSelectedId((prev) => (prev === 'hotel' ? null : 'hotel'))}
              onClose={() => setSelectedId(null)}
            />
            {parks.map((park) => (
              <ParkMarker
                key={park.id}
                place={park}
                isSelected={selectedId === park.id}
                onSelect={() => setSelectedId(park.id)}
                onClose={() => setSelectedId(null)}
              />
            ))}
            <MapViewportController
              hotel={hotel}
              parks={parks}
              selectedId={selectedId}
              fitToken={fitToken}
            />
          </GoogleMap>
        </div>
      </div>

      <div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-[family-name:var(--font-mono)] text-xs font-medium uppercase tracking-[0.14em] text-[#8A641E]">
              OMR IT Corridor
            </p>
            <h3 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-[#171614]">
              Nearby IT parks along OMR
            </h3>
          </div>
          <p className="text-xs text-[#524E47]">
            Distances shown are approximate straight-line distances from {HOTEL_INFO.name}.
          </p>
        </div>

        {parks.length > 0 ? (
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {parks.map((park) => {
              const distanceLabel = formatDistanceLabel(park.distanceMeters);
              const isSelected = selectedId === park.id;
              return (
                <article
                  key={park.id}
                  className={`flex h-full flex-col rounded-lg border bg-white p-5 transition-colors ${
                    isSelected
                      ? 'border-[#166534] ring-1 ring-[#166534]/20'
                      : 'border-[#E6E2DA] hover:border-[#D6D0C4]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md ${
                        isSelected
                          ? 'bg-[#166534]/10 text-[#166534]'
                          : 'bg-[#F3F0EA] text-[#8A641E]'
                      }`}
                    >
                      <Building2 className="h-4.5 w-4.5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-[family-name:var(--font-sans)] text-sm font-semibold leading-snug text-[#171614]">
                        {park.name}
                      </h4>
                      {distanceLabel && (
                        <p className="mt-1 font-[family-name:var(--font-mono)] text-xs font-medium text-[#8A641E] tabular-nums">
                          {distanceLabel}
                        </p>
                      )}
                    </div>
                  </div>
                  {park.address && (
                    <p className="mt-3 text-xs leading-relaxed text-[#524E47]">{park.address}</p>
                  )}
                  <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => handleSelectParkCard(park.id)}
                      className="text-xs font-semibold text-[#171614] underline decoration-[#D6D0C4] underline-offset-4 transition-colors hover:text-[#8A641E] hover:decoration-[#8A641E]"
                    >
                      Show on map
                    </button>
                    <a
                      href={park.googleMapsURI}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#524E47] hover:text-[#171614]"
                    >
                      Google Maps
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-5 rounded-lg border border-[#E6E2DA] bg-white p-5 text-sm text-[#524E47]">
            No nearby IT park listings were returned right now.{' '}
            <a
              href={buildMapsSearchUrl('IT parks near Sholinganallur OMR Chennai')}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#171614] underline hover:text-[#8A641E]"
            >
              Browse IT parks near Sholinganallur on Google Maps
            </a>
            .
          </div>
        )}
      </div>
    </div>
  );
}

export function GoogleMapNearby() {
  if (!MAPS_API_KEY) {
    return (
      <MapFallbackCard
        message={`${HOTEL_INFO.address} (${HOTEL_INFO.landmark}). Open Google Maps to explore directions and nearby IT parks along OMR.`}
      />
    );
  }

  return (
    <APIProvider
      apiKey={MAPS_API_KEY}
      libraries={['places', 'marker', 'geometry', 'core']}
      language="en"
      region="IN"
    >
      <LiveMapContent />
    </APIProvider>
  );
}
