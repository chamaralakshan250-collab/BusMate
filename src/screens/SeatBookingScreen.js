import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Alert, Dimensions, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { db } from '../config/firebaseConfig';
import { COLORS } from '../constants/theme';

const { width } = Dimensions.get('window');
const AISLE_GAP = 20;
const SEAT_MARGIN = 4;
const totalSeatSpace = width - 40 - AISLE_GAP - (SEAT_MARGIN * 2 * 5);
const SEAT_SIZE = Math.floor(totalSeatSpace / 5);

export default function SeatBookingScreen({ route, navigation }) {
  const { busId, ticketPrice } = route.params;
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [bookedSeats, setBookedSeats] = useState([]);

  useEffect(() => {
    const q = query(collection(db, "bookings"), where("busId", "==", busId));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      let occupied = [];
      snapshot.docs.forEach(doc => {
        const data = doc.data();
        if (data.seatNumbers) occupied = [...occupied, ...data.seatNumbers];
      });
      setBookedSeats(occupied);
    });
    return () => unsubscribe();
  }, [busId]);

  const seats = Array.from({ length: 40 }, (_, i) => i + 1);

  const toggleSeat = (id) => {
    if (bookedSeats.includes(id)) return;
    if (selectedSeats.includes(id)) {
      setSelectedSeats(selectedSeats.filter(s => s !== id));
    } else {
      setSelectedSeats([...selectedSeats, id]);
    }
  };

  const handleBooking = () => {
    if (selectedSeats.length === 0) {
      Alert.alert("Error", "Please select at least one seat");
      return;
    }
    const total = selectedSeats.length * ticketPrice;
    navigation.navigate('Payment', { busId, selectedSeats, total });
  };

  const renderSeat = ({ item, index }) => {
    const isBooked = bookedSeats.includes(item);
    const isSelected = selectedSeats.includes(item);
    const isAisleSeat = (index + 1) % 5 === 3;

    return (
      <TouchableOpacity
        disabled={isBooked}
        style={[
          styles.seat,
          isBooked ? styles.seatBooked : isSelected ? styles.seatSelected : styles.seatAvailable,
          isAisleSeat && { marginRight: AISLE_GAP + SEAT_MARGIN }
        ]}
        onPress={() => toggleSeat(item)}
      >
        <Text style={[styles.seatText, isSelected && styles.seatTextSelected]}>{item}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={COLORS.background} style={StyleSheet.absoluteFillObject} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Select Seats</Text>
        <View style={{ width: 44 }} />
      </View>

      {/* Bus Front Indicator */}
      <View style={styles.frontIndicator}>
        <Ionicons name="bus" size={20} color={COLORS.primary} />
        <Text style={styles.frontText}>Front of Bus</Text>
      </View>

      {/* Seat Grid */}
      <View style={styles.gridContainer}>
        <FlatList
          data={seats}
          numColumns={5}
          keyExtractor={(item) => item.toString()}
          renderItem={renderSeat}
          contentContainerStyle={{ alignItems: 'center', paddingVertical: 20 }}
          showsVerticalScrollIndicator={false}
        />
      </View>

      {/* Legend */}
      <View style={styles.legendContainer}>
        <View style={styles.legendItem}><View style={[styles.legendBox, styles.seatAvailable]} /><Text style={styles.legendText}>Available</Text></View>
        <View style={styles.legendItem}><View style={[styles.legendBox, styles.seatSelected]} /><Text style={styles.legendText}>Selected</Text></View>
        <View style={styles.legendItem}><View style={[styles.legendBox, styles.seatBooked]} /><Text style={styles.legendText}>Booked</Text></View>
      </View>

      {/* Bottom Bar */}
      <View style={styles.bottomBar}>
        <BlurView intensity={30} tint="dark" style={styles.bottomBlur}>
          <View style={styles.bottomContent}>
            <View>
              <Text style={styles.bottomLabel}>{selectedSeats.length} Seat(s)</Text>
              <Text style={styles.bottomPrice}>LKR {selectedSeats.length * ticketPrice}</Text>
            </View>
            <TouchableOpacity style={styles.payButton} onPress={handleBooking}>
              <Text style={styles.payText}>Continue</Text><Ionicons name="arrow-forward" size={18} color="#0a1f1f" />
            </TouchableOpacity>
          </View>
        </BlurView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  glowTop: { position: 'absolute', top: -100, right: -100, width: 250, height: 250, borderRadius: 125, backgroundColor: 'rgba(0, 206, 209, 0.15)' },

  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 55 },
  backButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.glass, borderWidth: 1, borderColor: COLORS.glassBorder, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 20, fontWeight: '700', color: COLORS.white },

  frontIndicator: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 20, gap: 8 },
  frontText: { color: COLORS.gray, fontSize: 14 },

  gridContainer: { flex: 1, marginTop: 10 },
  seat: { width: SEAT_SIZE, height: SEAT_SIZE, margin: SEAT_MARGIN, borderRadius: 10, justifyContent: 'center', alignItems: 'center', borderWidth: 1 },
  seatAvailable: { backgroundColor: COLORS.glass, borderColor: COLORS.glassBorder },
  seatSelected: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  seatBooked: { backgroundColor: '#ff4d4d', borderColor: '#ff4d4d' },
  seatText: { color: COLORS.white, fontSize: 12, fontWeight: '600' },
  seatTextSelected: { color: '#0a1f1f' },

  legendContainer: { flexDirection: 'row', justifyContent: 'center', gap: 25, paddingVertical: 15 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendBox: { width: 20, height: 20, borderRadius: 5, borderWidth: 1 },
  legendText: { color: COLORS.gray, fontSize: 12 },

  bottomBar: { borderTopWidth: 1, borderTopColor: COLORS.glassBorder, overflow: 'hidden' },
  bottomBlur: { padding: 20, paddingBottom: 35 },
  bottomContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bottomLabel: { fontSize: 12, color: COLORS.gray },
  bottomPrice: { fontSize: 22, fontWeight: '800', color: COLORS.white },
  payButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, paddingHorizontal: 25, height: 50, borderRadius: 25, gap: 8 },
  payText: { fontSize: 16, fontWeight: '700', color: '#0a1f1f' },
});