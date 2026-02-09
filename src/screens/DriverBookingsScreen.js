import { Ionicons } from '@expo/vector-icons';
import { collection, deleteDoc, doc, getDocs, onSnapshot, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { auth, db } from '../config/firebaseConfig';

export default function DriverBookingsScreen() {
  const [bookedSeats, setBookedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentBusId, setCurrentBusId] = useState(null); // බස් ID එක තියාගන්නවා

  useEffect(() => {
    const fetchBookings = async () => {
      const userEmail = auth.currentUser.email;
      
      // 1. ඩ්‍රයිවර්ට අදාළ බස් ID එක හොයාගන්නවා
      const qBus = query(collection(db, "buses"), where("busEmail", "==", userEmail));
      const busSnapshot = await getDocs(qBus);

      if (!busSnapshot.empty) {
        const busId = busSnapshot.docs[0].id;
        setCurrentBusId(busId); // ID එක state එකට දාගන්නවා

        // 2. ඒ බස් එකේ Bookings දිගටම චෙක් කරනවා
        const qBookings = query(collection(db, "bookings"), where("busId", "==", busId));
        
        const unsubscribe = onSnapshot(qBookings, (snapshot) => {
          let seats = [];
          snapshot.forEach(doc => {
            seats = [...seats, ...doc.data().seatNumbers];
          });
          setBookedSeats(seats);
          setLoading(false);
        });
        return unsubscribe;
      } else {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  // --- Clear All Seats Function ---
  const handleClearAll = () => {
    Alert.alert(
      "Reset Bus Seats",
      "⚠️ Are you sure? This will delete ALL bookings and clear the seat map. Do this only after the journey ends.",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "CLEAR ALL", 
          style: "destructive", 
          onPress: async () => {
            if (!currentBusId) return;
            setLoading(true);
            try {
              // මේ බස් එකට අදාළ සියලුම Booking Documents හොයාගන්නවා
              const q = query(collection(db, "bookings"), where("busId", "==", currentBusId));
              const snapshot = await getDocs(q);
              
              // එකින් එක මකනවා
              const deletePromises = snapshot.docs.map((d) => deleteDoc(doc(db, "bookings", d.id)));
              await Promise.all(deletePromises);

              Alert.alert("Success", "All seats have been cleared!");
            } catch (error) {
              Alert.alert("Error", "Could not clear seats.");
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  const totalSeats = Array.from({ length: 40 }, (_, i) => i + 1);

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#007AFF" /></View>;

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.header}>Seat Status</Text>
        <TouchableOpacity style={styles.resetButton} onPress={handleClearAll}>
          <Ionicons name="refresh-circle" size={24} color="white" />
          <Text style={styles.resetText}> Clear All</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.legend}>
        <View style={{flexDirection:'row', alignItems:'center', marginRight:15}}>
          <View style={[styles.legendBox, {backgroundColor:'#ccc'}]} />
          <Text> Available</Text>
        </View>
        <View style={{flexDirection:'row', alignItems:'center'}}>
          <View style={[styles.legendBox, {backgroundColor:'#FF3B30'}]} />
          <Text> Booked</Text>
        </View>
      </View>

      <FlatList
        data={totalSeats}
        numColumns={4}
        keyExtractor={(item) => item.toString()}
        renderItem={({ item }) => {
          const isBooked = bookedSeats.includes(item);
          return (
            <View style={[
              styles.seat, 
              { backgroundColor: isBooked ? '#FF3B30' : '#ccc' }
            ]}>
              <Text style={{ color: isBooked ? 'white' : 'black' }}>{item}</Text>
            </View>
          );
        }}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff', paddingTop: 50 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  header: { fontSize: 24, fontWeight: 'bold' },
  
  resetButton: { 
    flexDirection: 'row', backgroundColor: 'red', paddingHorizontal: 12, 
    paddingVertical: 8, borderRadius: 20, alignItems: 'center' 
  },
  resetText: { color: 'white', fontWeight: 'bold', fontSize: 14 },

  legend: { flexDirection: 'row', justifyContent: 'center', marginBottom: 20 },
  legendBox: { width: 20, height: 20, borderRadius: 5 },
  seat: {
    flex: 1, margin: 8, height: 50, justifyContent: 'center', alignItems: 'center',
    borderRadius: 8, elevation: 2
  }
});