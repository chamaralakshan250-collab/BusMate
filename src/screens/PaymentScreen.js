import { addDoc, collection } from 'firebase/firestore';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { auth, db } from '../config/firebaseConfig';

export default function PaymentScreen({ route, navigation }) {
  const { busId, selectedSeats, total } = route.params;

  const handlePayment = async () => {
    try {
      // 1. Booking එක Database එකට Save කිරීම
      await addDoc(collection(db, "bookings"), {
        busId: busId,
        seatNumbers: selectedSeats, // තෝරාගත් සීට් අංක
        userId: auth.currentUser.uid,
        totalPrice: total,
        status: "booked",
        timestamp: new Date()
      });

      Alert.alert("Success", "Booking Confirmed!");
      
      // *** නිවැරදි කිරීම මෙතනයි ***
      // "Home" වෙනුවට "PassengerHome" භාවිතා කරන්න
      navigation.navigate("PassengerHome"); 

    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Payment Confirmation</Text>
      
      <View style={styles.card}>
        <Text style={styles.label}>Seats: {selectedSeats.join(", ")}</Text>
        <Text style={styles.total}>Total Amount: LKR {total}</Text>
      </View>

      <TouchableOpacity style={styles.payButton} onPress={handlePayment}>
        <Text style={styles.btnText}>Pay LKR {total} & Confirm</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff', justifyContent: 'center' },
  header: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 30 },
  card: { padding: 20, backgroundColor: '#f0f0f0', borderRadius: 10, marginBottom: 30 },
  label: { fontSize: 18, marginBottom: 10 },
  total: { fontSize: 22, fontWeight: 'bold', color: '#007AFF' },
  payButton: { backgroundColor: 'green', padding: 15, borderRadius: 10, alignItems: 'center' },
  btnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});