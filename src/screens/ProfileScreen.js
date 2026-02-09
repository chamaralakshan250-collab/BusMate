import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { doc, getDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { auth, db } from '../config/firebaseConfig';
import { COLORS, SIZES } from '../constants/theme';

export default function ProfileScreen({ navigation }) {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const user = auth.currentUser;
        if (user) {
          const docRef = doc(db, "users", user.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) setUserData(docSnap.data());
        }
      } catch (error) {
        console.log("Error fetching profile:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchUserData();
  }, []);

  const handleLogout = () => {
    Alert.alert(
      "Log Out",
      "Are you sure you want to log out?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Log Out",
          style: "destructive",
          onPress: () => {
            auth.signOut();
            navigation.replace("Login");
          }
        }
      ]
    );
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

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Profile Header */}
        <View style={styles.header}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>
              {userData?.name ? userData.name.charAt(0).toUpperCase() : "U"}
            </Text>
          </View>
          <Text style={styles.name}>{userData?.name || "Traveler"}</Text>
          <Text style={styles.email}>{auth.currentUser?.email}</Text>
          <View style={styles.badge}>
            <Ionicons name="person" size={12} color={COLORS.primary} />
            <Text style={styles.badgeText}>Passenger</Text>
          </View>
        </View>

        {/* Menu Options */}
        <View style={styles.menuContainer}>
          <TouchableOpacity style={styles.menuCard} onPress={() => navigation.navigate("My Booking")}>
            <BlurView intensity={20} tint="dark" style={styles.menuBlur}>
              <View style={styles.menuContent}>
                <View style={styles.menuIconCircle}>
                  <Ionicons name="ticket-outline" size={22} color={COLORS.primary} />
                </View>
                <Text style={styles.menuText}>My Bookings</Text>
                <Ionicons name="chevron-forward" size={20} color={COLORS.gray} />
              </View>
            </BlurView>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuCard} onPress={() => Alert.alert("Support", "Call us on: 011-2345678")}>
            <BlurView intensity={20} tint="dark" style={styles.menuBlur}>
              <View style={styles.menuContent}>
                <View style={styles.menuIconCircle}>
                  <Ionicons name="headset-outline" size={22} color={COLORS.primary} />
                </View>
                <Text style={styles.menuText}>Help & Support</Text>
                <Ionicons name="chevron-forward" size={20} color={COLORS.gray} />
              </View>
            </BlurView>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuCard} onPress={() => Alert.alert("Settings", "Settings coming soon!")}>
            <BlurView intensity={20} tint="dark" style={styles.menuBlur}>
              <View style={styles.menuContent}>
                <View style={styles.menuIconCircle}>
                  <Ionicons name="settings-outline" size={22} color={COLORS.primary} />
                </View>
                <Text style={styles.menuText}>Settings</Text>
                <Ionicons name="chevron-forward" size={20} color={COLORS.gray} />
              </View>
            </BlurView>
          </TouchableOpacity>
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#ff4d4d" />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        <Text style={styles.version}>BusMate v1.0.0</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { paddingBottom: 40 },

  glowTop: { position: 'absolute', top: -100, right: -100, width: 250, height: 250, borderRadius: 125, backgroundColor: 'rgba(0, 206, 209, 0.15)' },
  glowBottom: { position: 'absolute', bottom: 100, left: -100, width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(0, 206, 209, 0.1)' },

  header: { alignItems: 'center', paddingTop: 70, paddingBottom: 30 },
  avatarCircle: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 3, borderColor: COLORS.glassBorder,
    marginBottom: 15,
  },
  avatarText: { fontSize: 40, color: '#0a1f1f', fontWeight: 'bold' },
  name: { fontSize: 24, fontWeight: '800', color: COLORS.white },
  email: { fontSize: 14, color: COLORS.gray, marginTop: 4 },
  badge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: COLORS.glass, borderWidth: 1, borderColor: COLORS.glassBorder,
    paddingHorizontal: 15, paddingVertical: 6, borderRadius: 20, marginTop: 15,
  },
  badgeText: { color: COLORS.primary, fontSize: 12, fontWeight: '600' },

  menuContainer: { paddingHorizontal: 20 },
  menuCard: { borderRadius: SIZES.radius, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.glassBorder, marginBottom: 12 },
  menuBlur: { padding: 16 },
  menuContent: { flexDirection: 'row', alignItems: 'center' },
  menuIconCircle: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(0, 206, 209, 0.15)',
    justifyContent: 'center', alignItems: 'center', marginRight: 15,
  },
  menuText: { flex: 1, fontSize: 16, fontWeight: '600', color: COLORS.white },

  logoutButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    marginHorizontal: 20, marginTop: 20, padding: 16,
    borderRadius: SIZES.radius, backgroundColor: 'rgba(255, 77, 77, 0.15)',
    borderWidth: 1, borderColor: 'rgba(255, 77, 77, 0.3)', gap: 10,
  },
  logoutText: { fontSize: 16, fontWeight: '600', color: '#ff4d4d' },

  version: { textAlign: 'center', color: COLORS.gray, marginTop: 30, fontSize: 12 },
});