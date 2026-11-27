const map = L.map('map');
map.setView([34.052235, -118.243683], 13);

const apiKey = 'AAPTaoLs_pQi-b3w98OGVvl2kyA..-I-ofzfSFy8Uf_h1HqIBAcaNKtD3LnQBx81I3MgNvR3izVMAL68k3oY-1Mmp6vVZgv59HMUWQNHjtSnFfTIAR2L8zt_WhdboSON1_58xV77qGUNjcs4JpED6wxrJ30o5ZoruZCwUWY_HWTUOpwXiJSpYrW_PnbDE0z1AA0Y1mAW8t7ytoU_URg-fsJpGC8RxU8E6NLlOhrpdc0zBYnguXPYm92siJQ_lIII9L9clx2NpfFWQvkUf44ysAT1_pyIgE6d0';

L.esri.Vector.vectorBasemapLayer("ArcGIS:Community", { apiKey: apiKey }).addTo(map);

const overlays = L.control.layers(null, {}, { collapsed: false }).addTo(map);
const neighborhoodsPane = map.createPane("neighborhoodsPane");
neighborhoodsPane.style.zIndex = "450";
let geoJSONLayer = null;
let neighborhoodLayer = null;

function fitAvailableLayers() {
  const bounds = L.latLngBounds([]);
  [geoJSONLayer, neighborhoodLayer].forEach((layer) => {
    if (layer) {
      bounds.extend(layer.getBounds());
    }
  });
  if (bounds.isValid()) {
    map.fitBounds(bounds.pad(0.03), { maxZoom: 9 });
  }
}

fetch("./Downloads/geojson-2.json")
  .then((response) => {
    if (!response.ok) {
      throw new Error(`GeoJSON request failed: ${response.status}`);
    }
    return response.json();
  })
  .then((collection) => {
    if (
      collection.type !== "FeatureCollection" ||
      !Array.isArray(collection.features) ||
      collection.features.length === 0
    ) {
      throw new Error("Redlining GeoJSON response contains no features");
    }

    geoJSONLayer = L.geoJSON(collection, {
      style(feature) {
        const fillColor = feature?.properties?.fill || "#3388ff";
        return {
          color: "#444",
          fillColor,
          fillOpacity: 0.65,
          weight: 1
        };
      },
      onEachFeature(feature, featureLayer) {
        if (feature.properties?.name) {
          featureLayer.bindPopup(feature.properties.name);
        }
      }
    }).addTo(map);
    overlays.addOverlay(geoJSONLayer, "Los Angeles Redlining");
    fitAvailableLayers();
  })
  .catch((error) => console.error("Failed to load GeoJSON:", error));

fetch("./la_county.json.js")
  .then((response) => {
    if (!response.ok) {
      throw new Error(`Neighborhood GeoJSON request failed: ${response.status}`);
    }
    return response.json();
  })
  .then((neighborhoods) => {
    if (
      neighborhoods.type !== "FeatureCollection" ||
      !Array.isArray(neighborhoods.features) ||
      neighborhoods.features.length === 0
    ) {
      throw new Error("Neighborhood GeoJSON response contains no features");
    }

    neighborhoodLayer = L.geoJSON(neighborhoods, {
      pane: "neighborhoodsPane",
      style: {
        color: "#294d73",
        weight: 1.5,
        fillColor: "#b7d7e8",
        fillOpacity: 0.08
      },
      onEachFeature(feature, featureLayer) {
        const name = feature.properties?.name;
        if (name) {
          featureLayer.bindPopup(name);
          featureLayer.bindTooltip(name, { sticky: true });
        }
        featureLayer.on({
          mouseover(event) {
            event.target.setStyle({
              color: "#0066ff",
              fillColor: "#1687ff",
              fillOpacity: 0.3,
              weight: 3
            });
            event.target.bringToFront();
          },
          mouseout(event) {
            neighborhoodLayer.resetStyle(event.target);
          }
        });
      }
    }).addTo(map);
    overlays.addOverlay(neighborhoodLayer, "Los Angeles County community boundaries");
    fitAvailableLayers();
  })
  .catch((error) => console.error("Failed to load LA City neighborhoods:", error));