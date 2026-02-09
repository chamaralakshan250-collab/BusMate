import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { doc, getDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { auth, db } from '../config/firebaseConfig';
import { COLORS, SIZES } from '../constants/theme';

export default function OwnerProfileScreen({ navigation }) {
  const [name, setName] = useState('Owner');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      if (auth.currentUser) {
        const docSnap = await getDoc(doc(db, "users", auth.currentUser.uid));
        if (docSnap.exists()) setName(docSnap.data().name);
      }
      setLoading(false);
    };
    fetchProfile();
  }, []);

  const handleLogout = () => {
    Alert.alert("Log Out", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      { text: "Log Out", style: "destructive", onPress: () => { auth.signOut(); navigation.replace("Login"); } }
    ]);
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
        <View style={styles.header}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>{name.charAt(0).toUpperCase()}</Text>
          </View>
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.email}>{auth.currentUser?.email}</Text>
          <View style={styles.badge}>
            <Ionicons name="briefcase" size={12} color={COLORS.primary} />
            <Text style={styles.badgeText}>Bus Owner</Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <BlurView intensity={20} tint="dark" style={styles.infoBlur}>
            <Text style={styles.infoTitle}>About</Text>
            <Text style={styles.infoText}>Manage your bus fleet, track income, and add new buses efficiently.</Text>
          </BlurView>
        </View>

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
    borderWidth: 3, borderColor: COLORS.glassBorder, marginBottom: 15,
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

  infoCard: { marginHorizontal: 20, borderRadius: SIZES.radius, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.glassBorder, marginBottom: 20 },
  infoBlur: { padding: 20 },
  infoTitle: { fontSize: 16, fontWeight: '700', color: COLORS.white, marginBottom: 8 },
  infoText: { fontSize: 14, color: COLORS.gray, lineHeight: 20 },

  logoutButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    marginHorizontal: 20, padding: 16,
    borderRadius: SIZES.radius, backgroundColor: 'rgba(255, 77, 77, 0.15)',
    borderWidth: 1, borderColor: 'rgba(255, 77, 77, 0.3)', gap: 10,
  },
  logoutText: { fontSize: 16, fontWeight: '600', color: '#ff4d4d' },

  version: { textAlign: 'center', color: COLORS.gray, marginTop: 30, fontSize: 12 },
});