import React, { useMemo } from "react";
import { View, StyleSheet, Text } from "react-native";
import { WebView } from "react-native-webview";

type Props = {
  lat?: number | null;
  lng?: number | null;
  zoom?: number;
  height?: number;
  markerTitle?: string;
};

export default function FreeMap({
  lat,
  lng,
  zoom = 15,
  height = 260,
  markerTitle = "Bus Location",
}: Props) {
  const valid =
    typeof lat === "number" &&
    typeof lng === "number" &&
    !Number.isNaN(lat) &&
    !Number.isNaN(lng);

  const html = useMemo(() => {
    if (!valid) return "";

    // Leaflet + OpenStreetMap (free)
    return `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no"/>
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
  <style>
    html, body, #map { margin:0; padding:0; width:100%; height:100%; }
    body { background:#f3f4f6; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    const lat = ${lat};
    const lng = ${lng};
    const map = L.map('map', { zoomControl: true }).setView([lat, lng], ${zoom});

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    L.marker([lat, lng]).addTo(map).bindPopup(${JSON.stringify(markerTitle)}).openPopup();
  </script>
</body>
</html>`;
  }, [lat, lng, zoom, markerTitle, valid]);

  if (!valid) {
    return (
      <View style={[styles.fallback, { height }]}>
        <Text style={styles.fallbackText}>Location not available</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { height }]}>
      <WebView
        originWhitelist={["*"]}
        source={{ html }}
        javaScriptEnabled
        domStorageEnabled
        startInLoadingState
        style={styles.webview}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#e5e7eb",
  },
  webview: {
    flex: 1,
    backgroundColor: "transparent",
  },
  fallback: {
    width: "100%",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#e5e7eb",
  },
  fallbackText: {
    color: "#334155",
    fontSize: 14,
    fontWeight: "600",
  },
});
