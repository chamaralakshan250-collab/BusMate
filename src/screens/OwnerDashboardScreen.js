import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { collection, deleteDoc, doc, getDoc, onSnapshot, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { auth, db } from '../config/firebaseConfig';
import { COLORS, SIZES } from '../constants/theme';

export default function OwnerDashboardScreen() {
  const [buses, setBuses] = useState([]);
  const [ownerName, setOwnerName] = useState('Owner');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    getDoc(doc(db, "users", user.uid)).then(docSnap => {
      if (docSnap.exists()) setOwnerName(docSnap.data().name);
    });

    const q = query(collection(db, "buses"), where("ownerId", "==", user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const busList = [];
      snapshot.forEach((doc) => {
        busList.push({ id: doc.id, ...doc.data() });
      });
      setBuses(busList);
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
        <Text style={styles.greeting}>Welcome, {ownerName}! 👋</Text>
        <Text style={styles.subGreeting}>Your Fleet Performance</Text>
      </View>

      {buses.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="bus-outline" size={60} color={COLORS.gray} />
          <Text style={styles.emptyTitle}>No Buses Yet</Text>
          <Text style={styles.emptyText}>Add your first bus to get started</Text>
        </View>
      ) : (
        <FlatList
          data={buses}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <BusCard bus={item} />}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const BusCard = ({ bus }) => {
  const [income, setIncome] = useState(0);
  const [bookedSeats, setBookedSeats] = useState(0);

  useEffect(() => {
    const q = query(collection(db, "bookings"), where("busId", "==", bus.id));
    const unsub = onSnapshot(q, (snapshot) => {
      let totalIncome = 0;
      let totalSeats = 0;
      snapshot.forEach(doc => {
        const data = doc.data();
        totalIncome += data.totalPrice || 0;
        totalSeats += data.seatNumbers ? data.seatNumbers.length : 0;
      });
      setIncome(totalIncome);
      setBookedSeats(totalSeats);
    });
    return () => unsub();
  }, [bus.id]);

  const handleDelete = () => {
    Alert.alert("Remove Bus", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: async () => await deleteDoc(doc(db, "buses", bus.id)) }
    ]);
  };

  return (
    <View style={styles.card}>
      <BlurView intensity={25} tint="dark" style={styles.cardBlur}>
        <View style={styles.cardHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.busName}>{bus.name}</Text>
            <Text style={styles.busNumber}>{bus.number} • {bus.route}</Text>
          </View>
          <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
            <Ionicons name="trash-outline" size={18} color="#ff4d4d" />
          </TouchableOpacity>
        </View>

        <View style={styles.statusRow}>
          <View style={[styles.statusBadge, bus.status === 'on the way' ? styles.statusActive : styles.statusScheduled]}>
            <View style={[styles.statusDot, bus.status === 'on the way' ? styles.dotActive : styles.dotScheduled]} />
            <Text style={styles.statusText}>{bus.status === 'on the way' ? 'Running' : 'Scheduled'}</Text>
          </View>
          <Text style={styles.priceText}>LKR {bus.ticketPrice}</Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Ionicons name="cash-outline" size={20} color={COLORS.primary} />
            <Text style={styles.statLabel}>Income</Text>
            <Text style={styles.statValue}>LKR {income}</Text>
          </View>
          <View style={styles.statBox}>
            <Ionicons name="people-outline" size={20} color={COLORS.primary} />
            <Text style={styles.statLabel}>Booked</Text>
            <Text style={styles.statValue}>{bookedSeats} seats</Text>
          </View>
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
  greeting: { fontSize: 26, fontWeight: '800', color: COLORS.white },
  subGreeting: { fontSize: 14, color: COLORS.gray, marginTop: 4 },

  emptyTitle: { fontSize: 20, fontWeight: '700', color: COLORS.white, marginTop: 20 },
  emptyText: { fontSize: 14, color: COLORS.gray, marginTop: 8 },

  listContent: { paddingHorizontal: 20, paddingBottom: 30 },

  card: { borderRadius: SIZES.radius, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.glassBorder, marginBottom: 15 },
  cardBlur: { padding: 20 },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 },
  busName: { fontSize: 20, fontWeight: '700', color: COLORS.white },
  busNumber: { fontSize: 13, color: COLORS.gray, marginTop: 4 },
  deleteButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255, 77, 77, 0.15)', justifyContent: 'center', alignItems: 'center' },

  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 15, gap: 6 },
  statusActive: { backgroundColor: 'rgba(0, 255, 136, 0.15)' },
  statusScheduled: { backgroundColor: 'rgba(255, 165, 0, 0.15)' },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  dotActive: { backgroundColor: '#00ff88' },
  dotScheduled: { backgroundColor: '#ffa500' },
  statusText: { fontSize: 12, fontWeight: '600', color: COLORS.white },
  priceText: { fontSize: 16, fontWeight: '700', color: COLORS.primary },

  statsRow: { flexDirection: 'row', gap: 12 },
  statBox: { flex: 1, padding: 15, borderRadius: 15, backgroundColor: COLORS.glass, borderWidth: 1, borderColor: COLORS.glassBorder, alignItems: 'center' },
  statLabel: { fontSize: 11, color: COLORS.gray, marginTop: 6 },
  statValue: { fontSize: 16, fontWeight: '700', color: COLORS.white, marginTop: 2 },
});