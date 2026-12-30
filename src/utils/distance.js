const EARTH_RADIUS_KM = 6371;

function parseCoordinate(value) {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

export function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const latitude1 = parseCoordinate(lat1);
  const longitude1 = parseCoordinate(lon1);
  const latitude2 = parseCoordinate(lat2);
  const longitude2 = parseCoordinate(lon2);

  if (
    latitude1 === null ||
    longitude1 === null ||
    latitude2 === null ||
    longitude2 === null ||
    Math.abs(latitude1) > 90 ||
    Math.abs(latitude2) > 90 ||
    Math.abs(longitude1) > 180 ||
    Math.abs(longitude2) > 180
  ) {
    return null;
  }

  const toRadians = (degrees) => (degrees * Math.PI) / 180;
  const dLat = toRadians(latitude2 - latitude1);
  const dLon = toRadians(longitude2 - longitude1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(latitude1)) *
      Math.cos(toRadians(latitude2)) *
      Math.sin(dLon / 2) ** 2;

  const clamped = Math.min(1, Math.max(0, a));
  const centralAngle = 2 * Math.atan2(Math.sqrt(clamped), Math.sqrt(1 - clamped));
  return Math.round(EARTH_RADIUS_KM * centralAngle * 10) / 10;
}