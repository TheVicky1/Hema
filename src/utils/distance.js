// Earth's mean radius in kilometres.
const EARTH_RADIUS_KM = 6371;

/**
 * Great-circle distance between two latitude/longitude points, in kilometres.
 * Both coordinates are in degrees. Invalid input returns null so callers can
 * skip donors without usable coordinates instead of displaying NaN.
 */
export function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const points = [lat1, lon1, lat2, lon2];
  if (points.some((value) => !Number.isFinite(Number(value)))) return null;

  const toRad = (degrees) => (Number(degrees) * Math.PI) / 180;
  const phi1 = toRad(lat1);
  const phi2 = toRad(lat2);
  const dPhi = toRad(lat2 - lat1);
  const dLambda = toRad(lon2 - lon1);

  const a =
    Math.sin(dPhi / 2) ** 2 +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLambda / 2) ** 2;
  // Guard against tiny floating-point overshoot of the haversine result.
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
  return Math.round(EARTH_RADIUS_KM * c * 10) / 10;
}

/** Human-readable distance used on donor cards. */
export function formatDistanceKm(distanceKm) {
  if (distanceKm == null || !Number.isFinite(Number(distanceKm))) return '';
  return `${distanceKm} km away`;
}
