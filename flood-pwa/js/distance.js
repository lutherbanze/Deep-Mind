// js/distance.js
// Pure functions: no DOM access. Safe to test directly in the console.

function haversineDistanceKm(lat1, lng1, lat2, lng2) {
  const R = 6371; // raio da Terra em km
  const toRad = (deg) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

function nearestShelters(userLocation, shelters, count = 5) {
  return shelters
    .map((shelter) => ({
      ...shelter,
      distanceKm: haversineDistanceKm(
        userLocation.lat,
        userLocation.lng,
        shelter.lat,
        shelter.lng
      ),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, count);
}
