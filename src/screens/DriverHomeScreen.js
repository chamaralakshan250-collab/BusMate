import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { collection, doc, getDocs, query, updateDoc, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { auth, db } from '../config/firebaseConfig';
import { COLORS, SIZES } from '../constants/theme';

export default function DriverHomeScreen() {
  const [busData, setBusData] = useState(null);
  const [isSharing, setIsSharing] = useState(false);
  const [locationSubscription, setLocationSubscription] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyBus = async () => {
      try {
        const userEmail = auth.currentUser?.email;
        const q = query(collection(db, "buses"), where("busEmail", "==", userEmail));
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
          setBusData({ id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() });
        }
      } catch (error) {
        console.log("Error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMyBus();
  }, []);

  const startJourney = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') { Alert.alert("Permission Denied"); return; }
    setIsSharing(true);
    if (busData?.id) await updateDoc(doc(db, "buses", busData.id), { status: "on the way" });
    const sub = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.High, timeInterval: 5000, distanceInterval: 10 },
      async (location) => {
        if (busData?.id) {
          await updateDoc(doc(db, "buses", busData.id), {
            location: { latitude: location.coords.latitude, longitude: location.coords.longitude }
          });
        }
      }
    );
    setLocationSubscription(sub);
  };

  const stopJourney = async () => {
    if (locationSubscription) locationSubscription.remove();
    setIsSharing(false);
    if (busData?.id) await updateDoc(doc(db, "buses", busData.id), { status: "scheduled" });
    Alert.alert("Journey Ended");
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={COLORS.background} style={StyleSheet.absoluteFillObject} />
        <View style={styles.center}><ActivityIndicator size="large" color={COLORS.primary} /></View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={COLORS.background} style={StyleSheet.absoluteFillObject} />

      <SafeAreaView style={styles.safeArea}>
        <Text style={styles.header}>Driver Dashboard</Text>

        {busData ? (
          <View style={styles.card}>
            <BlurView intensity={25} tint="dark" style={styles.cardBlur}>
              {busData.imageUrl && <Image source={{ uri: busData.imageUrl }} style={styles.busImage} />}
              <Text style={styles.busName}>{busData.name}</Text>
              <Text style={styles.busNumber}>{busData.number}</Text>

              <View style={styles.infoRow}><Ionicons name="navigate" size={16} color={COLORS.primary} /><Text style={styles.infoText}>{busData.route}</Text></View>
              <View style={styles.infoRow}><Ionicons name="time" size={16} color={COLORS.primary} /><Text style={styles.infoText}>{busData.time}</Text></View>

              {/* Route Details */}
              {(busData.routeNo || busData.distance || busData.duration) && (
                <View style={styles.routeDetailsRow}>
                  {busData.routeNo && (
                    <View style={styles.routeDetailTag}>
                      <Ionicons name="git-branch-outline" size={12} color={COLORS.primary} />
                      <Text style={styles.routeDetailText}>Route {busData.routeNo}</Text>
                    </View>
                  )}
                  {busData.distance && (
                    <View style={styles.routeDetailTag}>
                      <Ionicons name="speedometer-outline" size={12} color={COLORS.primary} />
                      <Text style={styles.routeDetailText}>{busData.distance} km</Text>
                    </View>
                  )}
                  {busData.duration && (
                    <View style={styles.routeDetailTag}>
                      <Ionicons name="hourglass-outline" size={12} color={COLORS.primary} />
                      <Text style={styles.routeDetailText}>{busData.duration}</Text>
                    </View>
                  )}
                </View>
              )}

              <View style={styles.divider} />

              {!isSharing ? (
                <TouchableOpacity style={styles.startButton} onPress={startJourney}>
                  <Ionicons name="play" size={20} color="#0a1f1f" /><Text style={styles.buttonText}>Start Journey</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity style={styles.stopButton} onPress={stopJourney}>
                  <Ionicons name="stop" size={20} color={COLORS.white} /><Text style={styles.stopText}>Stop Journey</Text>
                </TouchableOpacity>
              )}

              {isSharing && <View style={styles.liveBadge}><View style={styles.liveDot} /><Text style={styles.liveText}>Live</Text></View>}
            </BlurView>
          </View>
        ) : (
          <Text style={styles.noData}>No Bus Assigned</Text>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  safeArea: { flex: 1, padding: 20 },
  glowTop: { position: 'absolute', top: -100, right: -100, width: 250, height: 250, borderRadius: 125, backgroundColor: 'rgba(0, 206, 209, 0.15)' },
  header: { fontSize: 28, fontWeight: '800', color: COLORS.white, marginTop: 20, marginBottom: 25 },
  card: { borderRadius: SIZES.radius, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.glassBorder },
  cardBlur: { padding: 20 },
  busImage: { width: '100%', height: 180, borderRadius: 15, marginBottom: 15, resizeMode: 'cover' },
  busName: { fontSize: 24, fontWeight: '800', color: COLORS.white },
  busNumber: { fontSize: 14, color: COLORS.gray, marginBottom: 15 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  infoText: { fontSize: 14, color: COLORS.lightGray },
  divider: { height: 1, backgroundColor: COLORS.glassBorder, marginVertical: 20 },
  startButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.white, height: 52, borderRadius: 26, gap: 10 },
  buttonText: { fontSize: 16, fontWeight: '700', color: '#0a1f1f' },
  stopButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#ff4d4d', height: 52, borderRadius: 26, gap: 10 },
  stopText: { fontSize: 16, fontWeight: '700', color: COLORS.white },
  liveBadge: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 15, gap: 6 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#00ff88' },
  liveText: { color: '#00ff88', fontWeight: '600' },
  routeDetailsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  routeDetailTag: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0, 206, 209, 0.1)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, gap: 4 },
  routeDetailText: { fontSize: 12, color: COLORS.lightGray, fontWeight: '500' },
  noData: { color: COLORS.gray, fontSize: 16, textAlign: 'center', marginTop: 50 },
});