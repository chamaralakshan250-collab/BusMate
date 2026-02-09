import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { addDoc, collection } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { useState } from 'react';
import { ActivityIndicator, Alert, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { auth, db, storage } from '../config/firebaseConfig';
import { COLORS, SIZES } from '../constants/theme';

export default function AddBusScreen({ navigation }) {
  const [name, setName] = useState('');
  const [number, setNumber] = useState('');
  const [route, setRoute] = useState('');
  const [routeNo, setRouteNo] = useState('');
  const [distance, setDistance] = useState('');
  const [duration, setDuration] = useState('');
  const [price, setPrice] = useState('');
  const [time, setTime] = useState('');
  const [seats, setSeats] = useState('');
  const [image, setImage] = useState(null);
  const [busEmail, setBusEmail] = useState('');
  const [busPassword, setBusPassword] = useState('');
  const [passingTowns, setPassingTowns] = useState('');
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true, aspect: [4, 3], quality: 0.5,
    });
    if (!result.canceled) setImage(result.assets[0].uri);
  };

  const uploadImage = async () => {
    if (!image) return null;
    try {
      const response = await fetch(image);
      const blob = await response.blob();
      const filename = image.substring(image.lastIndexOf('/') + 1);
      const storageRef = ref(storage, `bus_images/${Date.now()}_${filename}`);
      await uploadBytes(storageRef, blob);
      return await getDownloadURL(storageRef);
    } catch (e) {
      Alert.alert("Upload Error", "Failed to upload image.");
      return null;
    }
  };

  const handleAddBus = async () => {
    if (!name || !number || !route || !price || !time || !seats || !busEmail || !busPassword) {
      Alert.alert("Error", "Please fill all required fields!");
      return;
    }
    setLoading(true);
    try {
      const imageUrl = await uploadImage();
      await addDoc(collection(db, "buses"), {
        ownerId: auth.currentUser.uid, name, number, route,
        routeNo: routeNo || '',
        distance: distance ? parseFloat(distance) : null,
        duration: duration || '',
        passingTowns: passingTowns,
        ticketPrice: parseFloat(price), time, totalSeats: parseInt(seats),
        busEmail: busEmail.toLowerCase().trim(), busPassword, imageUrl,
        status: 'scheduled', location: { latitude: 0, longitude: 0 }
      });
      Alert.alert("Success", "Bus added successfully! ✅");
      navigation.goBack();
    } catch (error) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={COLORS.background} style={StyleSheet.absoluteFillObject} />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
              <Ionicons name="chevron-back" size={24} color={COLORS.white} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Add New Bus</Text>
            <View style={{ width: 44 }} />
          </View>

          {/* Image Picker */}
          <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
            {image ? (
              <Image source={{ uri: image }} style={styles.image} />
            ) : (
              <View style={styles.imagePickerContent}>
                <Ionicons name="camera-outline" size={32} color={COLORS.primary} />
                <Text style={styles.imagePickerText}>Add Bus Photo</Text>
              </View>
            )}
          </TouchableOpacity>

          {/* Bus Details Card */}
          <View style={styles.card}>
            <BlurView intensity={20} tint="dark" style={styles.cardBlur}>
              <Text style={styles.sectionTitle}>Bus Details</Text>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Bus Name</Text>
                <TextInput style={styles.input} placeholder="Ex: Kandy Express" placeholderTextColor={COLORS.gray} value={name} onChangeText={setName} />
              </View>

              <View style={styles.row}>
                <View style={[styles.inputContainer, { flex: 1, marginRight: 10 }]}>
                  <Text style={styles.label}>Bus Number</Text>
                  <TextInput style={styles.input} placeholder="ND-1234" placeholderTextColor={COLORS.gray} value={number} onChangeText={setNumber} />
                </View>
                <View style={[styles.inputContainer, { flex: 1 }]}>
                  <Text style={styles.label}>Seats</Text>
                  <TextInput style={styles.input} placeholder="40" placeholderTextColor={COLORS.gray} value={seats} onChangeText={setSeats} keyboardType="numeric" />
                </View>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Route (From - To)</Text>
                <TextInput style={styles.input} placeholder="Colombo - Kandy" placeholderTextColor={COLORS.gray} value={route} onChangeText={setRoute} />
              </View>

              {/* Route Details Row */}
              <View style={styles.row}>
                <View style={[styles.inputContainer, { flex: 1, marginRight: 10 }]}>
                  <Text style={styles.label}>Route No.</Text>
                  <TextInput style={styles.input} placeholder="Ex: 1" placeholderTextColor={COLORS.gray} value={routeNo} onChangeText={setRouteNo} />
                </View>
                <View style={[styles.inputContainer, { flex: 1, marginRight: 10 }]}>
                  <Text style={styles.label}>Distance (km)</Text>
                  <TextInput style={styles.input} placeholder="120" placeholderTextColor={COLORS.gray} value={distance} onChangeText={setDistance} keyboardType="numeric" />
                </View>
                <View style={[styles.inputContainer, { flex: 1 }]}>
                  <Text style={styles.label}>Duration</Text>
                  <TextInput style={styles.input} placeholder="3h 30m" placeholderTextColor={COLORS.gray} value={duration} onChangeText={setDuration} />
                </View>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Ticket Price (LKR)</Text>
                <TextInput style={styles.input} placeholder="1500" placeholderTextColor={COLORS.gray} value={price} onChangeText={setPrice} keyboardType="numeric" />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Departure Times</Text>
                <TextInput style={[styles.input, { height: 70, textAlignVertical: 'top' }]} placeholder="08:00 AM, 02:00 PM" placeholderTextColor={COLORS.gray} value={time} onChangeText={setTime} multiline numberOfLines={2} />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Passing Towns</Text>
                <TextInput style={[styles.input, { height: 90, textAlignVertical: 'top' }]} placeholder="Ex: Kadawatha → Nittambuwa → Warakapola → Kegalle → Mawanella → Kadugannawa → Peradeniya" placeholderTextColor={COLORS.gray} value={passingTowns} onChangeText={setPassingTowns} multiline numberOfLines={3} />
                <Text style={styles.hint}>List towns the bus passes through</Text>
              </View>
            </BlurView>
          </View>

          {/* Bus Login Card */}
          <View style={styles.card}>
            <BlurView intensity={20} tint="dark" style={styles.cardBlur}>
              <View style={styles.sectionHeader}>
                <Ionicons name="key-outline" size={20} color={COLORS.primary} />
                <Text style={styles.sectionTitle}>Bus Login</Text>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Bus Email</Text>
                <TextInput style={styles.input} placeholder="bus@email.com" placeholderTextColor={COLORS.gray} value={busEmail} onChangeText={setBusEmail} autoCapitalize="none" keyboardType="email-address" />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Bus Password</Text>
                <TextInput style={styles.input} placeholder="••••••" placeholderTextColor={COLORS.gray} value={busPassword} onChangeText={setBusPassword} secureTextEntry />
              </View>
            </BlurView>
          </View>

          {/* Add Button */}
          {loading ? (
            <View style={styles.addButton}><ActivityIndicator color="#0a1f1f" /></View>
          ) : (
            <TouchableOpacity style={styles.addButton} onPress={handleAddBus}>
              <Text style={styles.addButtonText}>Add Bus</Text>
              <Ionicons name="add-circle" size={22} color="#0a1f1f" />
            </TouchableOpacity>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 40 },
  glowTop: { position: 'absolute', top: -100, right: -100, width: 250, height: 250, borderRadius: 125, backgroundColor: 'rgba(0, 206, 209, 0.15)' },

  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 30, marginBottom: 25 },
  backButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.glass, borderWidth: 1, borderColor: COLORS.glassBorder, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 20, fontWeight: '700', color: COLORS.white },

  imagePicker: { height: 160, borderRadius: SIZES.radius, backgroundColor: COLORS.glass, borderWidth: 1, borderColor: COLORS.glassBorder, marginBottom: 20, overflow: 'hidden' },
  imagePickerContent: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  imagePickerText: { fontSize: 14, color: COLORS.gray, marginTop: 8 },
  image: { width: '100%', height: '100%', resizeMode: 'cover' },

  card: { borderRadius: SIZES.radius, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.glassBorder, marginBottom: 20 },
  cardBlur: { padding: 20 },

  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 15 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.white, marginBottom: 15 },

  inputContainer: { marginBottom: 15 },
  label: { fontSize: 12, color: COLORS.gray, marginBottom: 6 },
  input: { backgroundColor: COLORS.glass, borderWidth: 1, borderColor: COLORS.glassBorder, borderRadius: 12, padding: 14, fontSize: 15, color: COLORS.white },
  row: { flexDirection: 'row' },
  hint: { fontSize: 11, color: COLORS.gray, marginTop: 4 },

  addButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.white, height: 56, borderRadius: 28, gap: 10, marginTop: 10 },
  addButtonText: { fontSize: 17, fontWeight: '700', color: '#0a1f1f' },
});