// js/geolocation.js
// Wraps navigator.geolocation with a Promise and a safe fallback.

// Fallback coordinate near the mock shelters (Búzi, Moçambique),
// used if geolocation is denied, unsupported, or times out.
const FALLBACK_LOCATION = { lat: -19.8300, lng: 34.9500 };

function getUserLocation() {
  return new Promise((resolve) => {
    if (!("geolocation" in navigator)) {
      console.warn("[geo] Geolocalização não suportada neste browser. A usar localização de recurso.");
      resolve({ ...FALLBACK_LOCATION, isFallback: true });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          isFallback: false,
        });
      },
      (error) => {
        console.warn("[geo] Não foi possível obter a localização (" + error.message + "). A usar localização de recurso.");
        resolve({ ...FALLBACK_LOCATION, isFallback: true });
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
    );
  });
}
