import { doc, onSnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { db } from '../config/firebaseConfig';
import FreeMap from '../components/FreeMap';

export default function TrackBusScreen({ route }) {
  const { busId } = route.params;
  const [busLocation, setBusLocation] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'buses', busId), (snap) => {
      if (snap.exists() && snap.data().location) {
        setBusLocation(snap.data().location);
      } else {
        setBusLocation(null);
      }
      setLoading(false);
    });

    return () => unsub();
  }, [busId]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  const lat = busLocation?.latitude;
  const lng = busLocation?.longitude;

  const valid =
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    !Number.isNaN(lat) &&
    !Number.isNaN(lng) &&
    lat !== 0 &&
    lng !== 0;

  if (!valid) {
    return (
      <View style={styles.center}>
        <Text style={styles.text}>Live location not available yet.</Text>
        <Text style={styles.subText}>Driver hasn't started the journey.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FreeMap
        lat={lat}
        lng={lng}
        zoom={15}
        height={520}
        markerTitle="Your Bus - Live Location"
      />

      <View style={styles.infoBox}>
        <Text style={styles.infoText}>🔴 Live Tracking Started</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
  },
  text: { fontSize: 18, fontWeight: 'bold', color: '#333', textAlign: 'center' },
  subText: { fontSize: 14, color: 'gray', marginTop: 6, textAlign: 'center' },
  infoBox: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    elevation: 5,
    alignItems: 'center',
  },
  infoText: { fontWeight: 'bold', fontSize: 16, color: 'red' },
});
