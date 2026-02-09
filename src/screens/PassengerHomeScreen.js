import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { doc, getDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Alert, Dimensions, SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { auth, db } from '../config/firebaseConfig';
import { COLORS, SIZES } from '../constants/theme';

const { width } = Dimensions.get('window');

export default function PassengerHomeScreen({ navigation }) {
  const [userName, setUserName] = useState('');
  const [fromText, setFromText] = useState('');
  const [toText, setToText] = useState('');

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const userDoc = await getDoc(doc(db, "users", auth.currentUser.uid));
        if (userDoc.exists()) {
          setUserName(userDoc.data().name);
        }
      } catch (error) {
        console.log("Error fetching user:", error);
      }
    };
    fetchUserData();
  }, []);

  const handleSearch = () => {
    if (!fromText || !toText) {
      Alert.alert("Error", "Please enter both From and To locations");
      return;
    }
    navigation.navigate('BusList', { from: fromText.trim(), to: toText.trim() });
  };

  return (
    <View style={styles.container}>
      {/* Background Gradient */}
      <LinearGradient
        colors={COLORS.background}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>Hi, {userName || 'Traveler'} 👋</Text>
          <Text style={styles.subGreeting}>Where are you going today?</Text>
        </View>

        {/* Search Card */}
        <View style={styles.searchCard}>
          <BlurView intensity={30} tint="dark" style={styles.searchBlur}>
            <View style={styles.searchContent}>
              {/* From Input */}
              <View style={styles.inputRow}>
                <View style={styles.iconCircle}>
                  <Ionicons name="location" size={18} color={COLORS.primary} />
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="From (e.g., Colombo)"
                  placeholderTextColor={COLORS.gray}
                  value={fromText}
                  onChangeText={setFromText}
                />
              </View>

              {/* Divider with swap */}
              <View style={styles.swapContainer}>
                <View style={styles.dividerLine} />
                <TouchableOpacity style={styles.swapButton}>
                  <Ionicons name="swap-vertical" size={18} color={COLORS.primary} />
                </TouchableOpacity>
                <View style={styles.dividerLine} />
              </View>

              {/* To Input */}
              <View style={styles.inputRow}>
                <View style={[styles.iconCircle, { backgroundColor: 'rgba(255, 107, 107, 0.15)' }]}>
                  <Ionicons name="flag" size={18} color="#ff6b6b" />
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="To (e.g., Kandy)"
                  placeholderTextColor={COLORS.gray}
                  value={toText}
                  onChangeText={setToText}
                />
              </View>

              {/* Search Button */}
              <TouchableOpacity style={styles.searchButton} onPress={handleSearch} activeOpacity={0.9}>
                <Ionicons name="search" size={20} color="#0a1f1f" />
                <Text style={styles.searchButtonText}>Search Buses</Text>
              </TouchableOpacity>
            </View>
          </BlurView>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    padding: 20,
  },

  // Glows
  glowTop: {
    position: 'absolute',
    top: -100,
    right: -100,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: 'rgba(0, 206, 209, 0.15)',
  },
  glowBottom: {
    position: 'absolute',
    bottom: 100,
    left: -100,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(0, 206, 209, 0.1)',
  },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
    marginTop: 10,
  },
  greeting: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.white,
  },
  subGreeting: {
    fontSize: 14,
    color: COLORS.gray,
    marginTop: 4,
  },
  profileButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Search Card
  searchCard: {
    borderRadius: SIZES.radius,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    marginBottom: 25,
  },
  searchBlur: {
    padding: 20,
  },
  searchContent: {
    backgroundColor: COLORS.glass,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 206, 209, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: COLORS.white,
  },
  swapContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.glassBorder,
  },
  swapButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 10,
  },
  searchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    height: 52,
    borderRadius: 26,
    marginTop: 15,
    gap: 8,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 8,
  },
  searchButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0a1f1f',
  },

  // Section Title
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: 15,
  },

  // Quick Actions
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 25,
  },
  actionCard: {
    alignItems: 'center',
    width: (width - 60) / 4,
  },
  actionIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionText: {
    color: COLORS.gray,
    fontSize: 12,
    fontWeight: '500',
  },

  // Route Cards
  routeCard: {
    borderRadius: SIZES.radius,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    marginBottom: 12,
  },
  routeBlur: {
    padding: 16,
  },
  routeContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  routeInfo: {},
  routeText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
    marginBottom: 4,
  },
  routePrice: {
    fontSize: 14,
    color: COLORS.primary,
  },
  routeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
});