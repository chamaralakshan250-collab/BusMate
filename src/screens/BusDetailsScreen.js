import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { doc, getDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { db } from '../config/firebaseConfig';
import { COLORS, SIZES } from '../constants/theme';

export default function BusDetailsScreen({ route, navigation }) {
  const { busId } = route.params;
  const [bus, setBus] = useState(null);

  useEffect(() => {
    const fetchBusDetails = async () => {
      const docRef = doc(db, "buses", busId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) setBus(docSnap.data());
    };
    fetchBusDetails();
  }, [busId]);

  if (!bus) {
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

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.heroContainer}>
          {bus.imageUrl ? (
            <Image source={{ uri: bus.imageUrl }} style={styles.heroImage} />
          ) : (
            <View style={styles.heroPlaceholder}><Ionicons name="bus" size={80} color={COLORS.primary} /></View>
          )}
          <LinearGradient colors={['transparent', COLORS.background[0]]} style={styles.heroGradient} />
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={24} color={COLORS.white} />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <View style={styles.infoCard}>
            <BlurView intensity={25} tint="dark" style={styles.cardBlur}>
              <View style={styles.titleRow}>
                <View><Text style={styles.busName}>{bus.name}</Text><Text style={styles.busNumber}>{bus.number}</Text></View>
                <View><Text style={styles.priceLabel}>Price</Text><Text style={styles.priceValue}>LKR {bus.ticketPrice}</Text></View>
              </View>
              <View style={styles.detailRow}><Ionicons name="navigate" size={16} color={COLORS.primary} /><Text style={styles.detailText}>{bus.route}</Text></View>
            </BlurView>
          </View>

          {/* Route Info Section */}
          {(bus.routeNo || bus.distance || bus.duration) && (
            <View style={styles.routeInfoCard}>
              <BlurView intensity={20} tint="dark" style={styles.cardBlur}>
                <View style={styles.routeInfoHeader}>
                  <Ionicons name="analytics-outline" size={18} color={COLORS.primary} />
                  <Text style={styles.routeInfoTitle}>Route Information</Text>
                </View>
                <View style={styles.routeInfoGrid}>
                  {bus.routeNo && (
                    <View style={styles.routeInfoItem}>
                      <View style={styles.routeInfoIconContainer}>
                        <Ionicons name="git-branch-outline" size={20} color={COLORS.primary} />
                      </View>
                      <Text style={styles.routeInfoLabel}>Route No.</Text>
                      <Text style={styles.routeInfoValue}>{bus.routeNo}</Text>
                    </View>
                  )}
                  {bus.distance && (
                    <View style={styles.routeInfoItem}>
                      <View style={styles.routeInfoIconContainer}>
                        <Ionicons name="speedometer-outline" size={20} color={COLORS.primary} />
                      </View>
                      <Text style={styles.routeInfoLabel}>Distance</Text>
                      <Text style={styles.routeInfoValue}>{bus.distance} km</Text>
                    </View>
                  )}
                  {bus.duration && (
                    <View style={styles.routeInfoItem}>
                      <View style={styles.routeInfoIconContainer}>
                        <Ionicons name="time-outline" size={20} color={COLORS.primary} />
                      </View>
                      <Text style={styles.routeInfoLabel}>Duration</Text>
                      <Text style={styles.routeInfoValue}>{bus.duration}</Text>
                    </View>
                  )}
                </View>
              </BlurView>
            </View>
          )}

          {/* Passing Towns Section */}
          {bus.passingTowns && (
            <View style={styles.townsCard}>
              <BlurView intensity={20} tint="dark" style={styles.cardBlur}>
                <View style={styles.townsHeader}>
                  <Ionicons name="map-outline" size={18} color={COLORS.primary} />
                  <Text style={styles.townsTitle}>Route Stops</Text>
                </View>
                <Text style={styles.townsText}>{bus.passingTowns}</Text>
              </BlurView>
            </View>
          )}
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <BlurView intensity={30} tint="dark" style={styles.bottomBlur}>
          <View style={styles.bottomContent}>
            <View><Text style={styles.bottomLabel}>Total</Text><Text style={styles.bottomPrice}>LKR {bus.ticketPrice}</Text></View>
            <TouchableOpacity style={styles.bookButton} onPress={() => navigation.navigate('SeatBooking', { busId, ticketPrice: bus.ticketPrice })}>
              <Text style={styles.bookButtonText}>Book Now</Text><Ionicons name="arrow-forward" size={18} color="#0a1f1f" />
            </TouchableOpacity>
          </View>
        </BlurView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  heroContainer: { height: 280, position: 'relative' },
  heroImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  heroPlaceholder: { width: '100%', height: '100%', backgroundColor: COLORS.glass, justifyContent: 'center', alignItems: 'center' },
  heroGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 100 },
  backButton: { position: 'absolute', top: 55, left: 20, width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(10, 31, 31, 0.7)', borderWidth: 1, borderColor: COLORS.glassBorder, justifyContent: 'center', alignItems: 'center' },
  content: { padding: 20, paddingBottom: 120 },
  infoCard: { borderRadius: SIZES.radius, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.glassBorder },
  cardBlur: { padding: 20 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  busName: { fontSize: 24, fontWeight: '800', color: COLORS.white },
  busNumber: { fontSize: 14, color: COLORS.gray, marginTop: 4 },
  priceLabel: { fontSize: 12, color: COLORS.gray },
  priceValue: { fontSize: 20, fontWeight: '700', color: COLORS.primary },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  detailText: { fontSize: 14, color: COLORS.lightGray },

  // Route Info Card
  routeInfoCard: { borderRadius: SIZES.radius, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.glassBorder, marginTop: 15 },
  routeInfoHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 15 },
  routeInfoTitle: { fontSize: 16, fontWeight: '700', color: COLORS.white },
  routeInfoGrid: { flexDirection: 'row', justifyContent: 'space-around', flexWrap: 'wrap' },
  routeInfoItem: { alignItems: 'center', minWidth: 80, paddingHorizontal: 10, paddingVertical: 5 },
  routeInfoIconContainer: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(0, 206, 209, 0.15)', justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  routeInfoLabel: { fontSize: 11, color: COLORS.gray, marginBottom: 2 },
  routeInfoValue: { fontSize: 16, fontWeight: '700', color: COLORS.white },

  // Towns Card
  townsCard: { borderRadius: SIZES.radius, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.glassBorder, marginTop: 15 },
  townsHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  townsTitle: { fontSize: 16, fontWeight: '700', color: COLORS.white },
  townsText: { fontSize: 14, color: COLORS.lightGray, lineHeight: 22 },

  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, borderTopWidth: 1, borderTopColor: COLORS.glassBorder, overflow: 'hidden' },
  bottomBlur: { padding: 20, paddingBottom: 35 },
  bottomContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bottomLabel: { fontSize: 12, color: COLORS.gray },
  bottomPrice: { fontSize: 22, fontWeight: '800', color: COLORS.white },
  bookButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, paddingHorizontal: 25, height: 50, borderRadius: 25, gap: 8 },
  bookButtonText: { fontSize: 16, fontWeight: '700', color: '#0a1f1f' },
});