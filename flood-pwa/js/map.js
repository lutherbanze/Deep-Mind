// js/map.js
// Leaflet map setup and route rendering. Keeps its own small internal
// state (markers/line refs) so repeated selections don't stack shapes.

let _map = null;
let _userMarker = null;
let _shelterMarker = null;
let _routeLine = null;

const userIcon = L.divIcon({
  className: "",
  html: '<div style="background:#16b98a;width:16px;height:16px;border-radius:50%;border:3px solid white;box-shadow:0 0 0 4px rgba(22,185,138,0.30),0 4px 10px rgba(15,110,76,0.45);"></div>',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

const shelterIcon = L.divIcon({
  className: "",
  html: '<div style="background:#d32f2f;width:18px;height:18px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:2px solid white;"></div>',
  iconSize: [18, 18],
  iconAnchor: [9, 18],
});

function initMap(containerId, center) {
  _map = L.map(containerId, {
    zoomControl: true,
    attributionControl: true,
  }).setView([center.lat, center.lng], 13);

  // Tiles claras (Carto Positron) — combinam com o tema liquid glass e são
  // leves; sem chave de API. Fallback implícito do Leaflet se falharem.
  L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
    maxZoom: 19,
    subdomains: "abcd",
    attribution: "&copy; OpenStreetMap &copy; CARTO",
  }).addTo(_map);

  return _map;
}

function showUserMarker(map, location) {
  if (_userMarker) {
    _userMarker.setLatLng([location.lat, location.lng]);
  } else {
    _userMarker = L.marker([location.lat, location.lng], { icon: userIcon })
      .addTo(map)
      .bindPopup("A sua localização");
  }
}

function showShelterRoute(map, userLocation, shelter) {
  // Clear previous shelter marker + route before drawing the new one.
  if (_shelterMarker) {
    map.removeLayer(_shelterMarker);
    _shelterMarker = null;
  }
  if (_routeLine) {
    map.removeLayer(_routeLine);
    _routeLine = null;
  }

  _shelterMarker = L.marker([shelter.lat, shelter.lng], { icon: shelterIcon })
    .addTo(map)
    .bindPopup(shelter.nome)
    .openPopup();

  _routeLine = L.polyline(
    [
      [userLocation.lat, userLocation.lng],
      [shelter.lat, shelter.lng],
    ],
    { color: "#0f6e4c", weight: 4, opacity: 0.85 }
  ).addTo(map);

  map.fitBounds(_routeLine.getBounds(), { padding: [30, 30] });
}
