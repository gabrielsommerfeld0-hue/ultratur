import { type Institution, type RouteStop } from '../types';

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface RouteLegEstimate {
  fromStop: RouteStop;
  toStop: RouteStop;
  distanceKm: number | null;
  estimatedMinutes: number | null;
  reason?: string;
}

export interface RouteGeoSummary {
  legs: RouteLegEstimate[];
  confirmedLegsCount: number;
  pendingLegsCount: number;
  confirmedDistanceKm: number | null;
  estimatedTotalMinutes: number | null;
  confirmedStopsCount: number;
  suggestedStopsCount: number;
  pendingStopsCount: number;
}

export interface NearbyInstitutionCandidate {
  institution: Institution;
  distanceToTargetKm: number;
  distanceToCorridorKm: number;
  corridorMatch: boolean;
}

// Reference centroids strictly used as regional anchors for corridor proximity checks
export const CORRIDOR_ANCHORS = {
  SBC_CENTRO: { lat: -23.6914, lng: -46.5646 },
  SANTO_ANDRE_CENTRO: { lat: -23.6639, lng: -46.5383 },
  VILA_MARIANA_HUB: { lat: -23.588, lng: -46.6395 },
} as const;

export function hasConfirmedCoordinates(
  item: Pick<Institution | RouteStop, 'latitude' | 'longitude' | 'locationStatus'>,
): boolean {
  return (
    item.locationStatus === 'CONFIRMADA' &&
    typeof item.latitude === 'number' &&
    Number.isFinite(item.latitude) &&
    typeof item.longitude === 'number' &&
    Number.isFinite(item.longitude)
  );
}

/**
 * Great-circle Haversine distance in kilometers between two WGS-84 coordinates.
 */
export function haversineDistanceKm(a: GeoPoint, b: GeoPoint): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * Shortest distance in km from point P to geographic segment [A, B] using local planar equirectangular projection.
 */
export function distancePointToSegmentKm(p: GeoPoint, a: GeoPoint, b: GeoPoint): number {
  const meanLatRad = (((a.lat + b.lat) / 2) * Math.PI) / 180;
  const kmPerLat = 111.32;
  const kmPerLng = 111.32 * Math.cos(meanLatRad);

  const ax = 0;
  const ay = 0;
  const bx = (b.lng - a.lng) * kmPerLng;
  const by = (b.lat - a.lat) * kmPerLat;
  const px = (p.lng - a.lng) * kmPerLng;
  const py = (p.lat - a.lat) * kmPerLat;

  const ab2 = bx * bx + by * by;
  if (ab2 === 0) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, (px * bx + py * by) / ab2));
  const projX = ax + t * bx;
  const projY = ay + t * by;
  return Math.hypot(px - projX, py - projY);
}

/**
 * Conservative theoretical urban estimate (~24 km/h corridor average + 2 min stop dwell),
 * ONLY calculated when a valid Haversine distance exists between two confirmed stops.
 */
export function estimateCorridorMinutes(distanceKm: number): number {
  return Math.max(2, Math.round((distanceKm / 24) * 60 + 2));
}

export function calculateRouteGeoSummary(stops: RouteStop[] = []): RouteGeoSummary {
  const ordered = [...stops].sort((a, b) => a.order - b.order);
  const legs: RouteLegEstimate[] = [];
  let confirmedLegsCount = 0;
  let pendingLegsCount = 0;
  let confirmedKmSum = 0;
  let estimatedMinSum = 0;

  for (let i = 0; i < ordered.length - 1; i++) {
    const fromStop = ordered[i];
    const toStop = ordered[i + 1];
    if (hasConfirmedCoordinates(fromStop) && hasConfirmedCoordinates(toStop)) {
      const km = Number(
        haversineDistanceKm(
          { lat: fromStop.latitude as number, lng: fromStop.longitude as number },
          { lat: toStop.latitude as number, lng: toStop.longitude as number },
        ).toFixed(2),
      );
      const mins = estimateCorridorMinutes(km);
      legs.push({
        fromStop,
        toStop,
        distanceKm: km,
        estimatedMinutes: mins,
      });
      confirmedLegsCount += 1;
      confirmedKmSum += km;
      estimatedMinSum += mins;
    } else {
      pendingLegsCount += 1;
      legs.push({
        fromStop,
        toStop,
        distanceKm: null,
        estimatedMinutes: null,
        reason: 'Cálculo indisponível até confirmação das coordenadas desta parada',
      });
    }
  }

  return {
    legs,
    confirmedLegsCount,
    pendingLegsCount,
    confirmedDistanceKm: confirmedLegsCount > 0 ? Number(confirmedKmSum.toFixed(2)) : null,
    estimatedTotalMinutes: confirmedLegsCount > 0 ? estimatedMinSum : null,
    confirmedStopsCount: ordered.filter((s) => s.stopStatus === 'PARADA_CONFIRMADA').length,
    suggestedStopsCount: ordered.filter((s) => s.stopStatus === 'PARADA_SUGERIDA').length,
    pendingStopsCount: ordered.filter((s) => s.stopStatus === 'PENDENTE').length,
  };
}

/**
 * Evaluates verified institutions against a corridor (origin -> target hub)
 * without automatically assigning them to any driver.
 */
export function findNearbyInstitutionsForCorridor(
  institutions: Institution[],
  originAnchor: GeoPoint,
  targetHub: GeoPoint,
  maxDistanceToHubKm = 4.5,
): NearbyInstitutionCandidate[] {
  return institutions
    .filter(hasConfirmedCoordinates)
    .map((institution) => {
      const pt: GeoPoint = {
        lat: institution.latitude as number,
        lng: institution.longitude as number,
      };
      const distanceToTargetKm = Number(haversineDistanceKm(pt, targetHub).toFixed(2));
      const distanceToCorridorKm = Number(
        distancePointToSegmentKm(pt, originAnchor, targetHub).toFixed(2),
      );
      return {
        institution,
        distanceToTargetKm,
        distanceToCorridorKm,
        corridorMatch: distanceToTargetKm <= maxDistanceToHubKm || distanceToCorridorKm <= 2.5,
      };
    })
    .sort((a, b) => a.distanceToTargetKm - b.distanceToTargetKm);
}
