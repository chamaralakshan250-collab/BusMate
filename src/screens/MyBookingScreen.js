import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { collection, deleteDoc, doc, getDoc, onSnapshot, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { auth, db } from '../config/firebaseConfig';
import { COLORS, SIZES } from '../constants/theme';

export default function MyBookingScreen() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const q = query(collection(db, "bookings"), where("userId", "==", user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const bookingList = [];
      snapshot.forEach((doc) => {
        bookingList.push({ id: doc.id, ...doc.data() });
      });
      setBookings(bookingList);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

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

      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Tickets 🎟️</Text>
        <Text style={styles.headerSubtitle}>{bookings.length} active bookings</Text>
      </View>

      {bookings.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="ticket-outline" size={60} color={COLORS.gray} />
          <Text style={styles.emptyTitle}>No Tickets Yet</Text>
          <Text style={styles.emptyText}>Your booked tickets will appear here</Text>
        </View>
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <BookingCard booking={item} />}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const BookingCard = ({ booking }) => {
  const [busName, setBusName] = useState('Loading...');
  const navigation = useNavigation();

  useEffect(() => {
    const fetchBusInfo = async () => {
      try {
        const busDoc = await getDoc(doc(db, "buses", booking.busId));
        if (busDoc.exists()) setBusName(busDoc.data().name);
      } catch (e) {
        setBusName("Unknown Bus");
      }
    };
    fetchBusInfo();
  }, [booking.busId]);

  const handleCancelBooking = () => {
    Alert.alert(
      "Cancel Booking",
      "Are you sure you want to cancel this ticket?",
      [
        { text: "No", style: "cancel" },
        {
          text: "Yes, Cancel",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteDoc(doc(db, "bookings", booking.id));
              Alert.alert("Success", "Booking cancelled successfully.");
            } catch (error) {
              Alert.alert("Error", "Could not cancel booking.");
            }
          }
        }
      ]
    );
  };

  return (
    <View style={styles.card}>
      <BlurView intensity={25} tint="dark" style={styles.cardBlur}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.busName}>{busName}</Text>
            <Text style={styles.seats}>Seats: {booking.seatNumbers.join(", ")}</Text>
          </View>
          <View style={styles.priceBadge}>
            <Text style={styles.priceLabel}>Total</Text>
            <Text style={styles.priceValue}>LKR {booking.totalPrice}</Text>
          </View>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.trackButton}
            onPress={() => navigation.navigate('TrackBus', { busId: booking.busId })}
          >
            <Ionicons name="navigate" size={18} color="#0a1f1f" />
            <Text style={styles.trackText}>Track Bus</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelButton} onPress={handleCancelBooking}>
            <Ionicons name="trash-outline" size={18} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </BlurView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  glowTop: { position: 'absolute', top: -100, right: -100, width: 250, height: 250, borderRadius: 125, backgroundColor: 'rgba(0, 206, 209, 0.15)' },

  header: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20 },
  headerTitle: { fontSize: 28, fontWeight: '800', color: COLORS.white },
  headerSubtitle: { fontSize: 14, color: COLORS.gray, marginTop: 4 },

  emptyTitle: { fontSize: 20, fontWeight: '700', color: COLORS.white, marginTop: 20 },
  emptyText: { fontSize: 14, color: COLORS.gray, marginTop: 8 },

  listContent: { paddingHorizontal: 20, paddingBottom: 30 },

  card: { borderRadius: SIZES.radius, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.glassBorder, marginBottom: 15 },
  cardBlur: { padding: 20 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  busName: { fontSize: 18, fontWeight: '700', color: COLORS.white },
  seats: { fontSize: 13, color: COLORS.gray, marginTop: 4 },
  priceBadge: { alignItems: 'flex-end' },
  priceLabel: { fontSize: 11, color: COLORS.gray },
  priceValue: { fontSize: 18, fontWeight: '700', color: COLORS.primary },

  actionRow: { flexDirection: 'row', gap: 10 },
  trackButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.white, height: 44, borderRadius: 22, gap: 8 },
  trackText: { fontSize: 14, fontWeight: '600', color: '#0a1f1f' },
  cancelButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#ff4d4d', justifyContent: 'center', alignItems: 'center' },
});