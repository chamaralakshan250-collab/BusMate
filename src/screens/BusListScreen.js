import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { collection, getDocs } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { db } from '../config/firebaseConfig';
import { COLORS, SIZES } from '../constants/theme';

const { width } = Dimensions.get('window');

export default function BusListScreen({ route, navigation }) {
  const { from, to } = route.params;
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBuses = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "buses"));
        const allBusesList = [];
        querySnapshot.forEach((doc) => {
          allBusesList.push({ id: doc.id, ...doc.data() });
        });

        const filteredBuses = allBusesList.filter((bus) => {
          const busRoute = bus.route ? bus.route.toLowerCase().trim() : "";
          const searchFrom = from.toLowerCase().trim();
          const searchTo = to.toLowerCase().trim();
          return busRoute.includes(searchFrom) && busRoute.includes(searchTo);
        });

        setBuses(filteredBuses);
      } catch (error) {
        console.error("Error fetching buses:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchBuses();
  }, [from, to]);

  const renderBusCard = ({ item }) => (
    <TouchableOpacity
      style={styles.busCard}
      onPress={() => navigation.navigate('BusDetails', { busId: item.id })}
      activeOpacity={0.9}
    >
      <BlurView intensity={25} tint="dark" style={styles.cardBlur}>
        <View style={styles.cardContent}>
          {item.imageUrl ? (
            <Image source={{ uri: item.imageUrl }} style={styles.busImage} />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons name="bus" size={40} color={COLORS.primary} />
            </View>
          )}

          <View style={styles.busInfo}>
            <View style={styles.busHeader}>
              <Text style={styles.busName}>{item.name}</Text>
              <View style={[styles.statusBadge, item.status === 'on the way' ? styles.statusActive : styles.statusScheduled]}>
                <View style={[styles.statusDot, item.status === 'on the way' ? styles.dotActive : styles.dotScheduled]} />
                <Text style={styles.statusText}>
                  {item.status === 'on the way' ? 'Running' : 'Scheduled'}
                </Text>
              </View>
            </View>

            <Text style={styles.busNumber}>{item.number}</Text>

            <View style={styles.routeRow}>
              <Ionicons name="navigate" size={14} color={COLORS.primary} />
              <Text style={styles.routeText}>{item.route}</Text>
            </View>

            {/* Route Details Row */}
            {(item.routeNo || item.distance || item.duration) && (
              <View style={styles.routeDetailsRow}>
                {item.routeNo && (
                  <View style={styles.routeDetailTag}>
                    <Ionicons name="git-branch-outline" size={12} color={COLORS.primary} />
                    <Text style={styles.routeDetailText}>Route {item.routeNo}</Text>
                  </View>
                )}
                {item.distance && (
                  <View style={styles.routeDetailTag}>
                    <Ionicons name="speedometer-outline" size={12} color={COLORS.primary} />
                    <Text style={styles.routeDetailText}>{item.distance} km</Text>
                  </View>
                )}
                {item.duration && (
                  <View style={styles.routeDetailTag}>
                    <Ionicons name="hourglass-outline" size={12} color={COLORS.primary} />
                    <Text style={styles.routeDetailText}>{item.duration}</Text>
                  </View>
                )}
              </View>
            )}

            <View style={styles.bottomRow}>
              <View style={styles.timeContainer}>
                <Ionicons name="time-outline" size={14} color={COLORS.gray} />
                <Text style={styles.timeText}>{item.time || item.startTime}</Text>
              </View>
              <Text style={styles.priceText}>LKR {item.ticketPrice}</Text>
            </View>
          </View>
        </View>
      </BlurView>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={COLORS.background} style={StyleSheet.absoluteFillObject} />
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Background */}
      <LinearGradient
        colors={COLORS.background}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>Available Buses</Text>
          <Text style={styles.headerRoute}>{from} → {to}</Text>
        </View>
      </View>

      {/* Results Count */}
      <View style={styles.resultsContainer}>
        <Text style={styles.resultsText}>{buses.length} buses found</Text>
      </View>

      {/* Bus List */}
      {buses.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="bus-outline" size={60} color={COLORS.gray} />
          <Text style={styles.noResultTitle}>No buses found</Text>
          <Text style={styles.noResultText}>Try checking the spelling or search another route</Text>
        </View>
      ) : (
        <FlatList
          data={buses}
          keyExtractor={(item) => item.id}
          renderItem={renderBusCard}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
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

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 15,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerInfo: {
    flex: 1,
    marginLeft: 15,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.white,
  },
  headerRoute: {
    fontSize: 14,
    color: COLORS.primary,
    marginTop: 2,
  },
  filterButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Results
  resultsContainer: {
    paddingHorizontal: 20,
    paddingBottom: 15,
  },
  resultsText: {
    color: COLORS.gray,
    fontSize: 14,
  },

  // List
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },

  // Bus Card
  busCard: {
    borderRadius: SIZES.radius,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    marginBottom: 15,
  },
  cardBlur: {
    padding: 15,
  },
  cardContent: {
    flexDirection: 'row',
  },
  busImage: {
    width: 100,
    height: 100,
    borderRadius: 15,
    resizeMode: 'cover',
  },
  imagePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 15,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  busInfo: {
    flex: 1,
    marginLeft: 15,
  },
  busHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  busName: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.white,
    flex: 1,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    gap: 4,
  },
  statusActive: {
    backgroundColor: 'rgba(0, 255, 136, 0.15)',
  },
  statusScheduled: {
    backgroundColor: 'rgba(255, 165, 0, 0.15)',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dotActive: {
    backgroundColor: '#00ff88',
  },
  dotScheduled: {
    backgroundColor: '#ffa500',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.white,
  },
  busNumber: {
    fontSize: 13,
    color: COLORS.gray,
    marginTop: 2,
  },
  routeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 4,
  },
  routeText: {
    fontSize: 13,
    color: COLORS.lightGray,
    flex: 1,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timeText: {
    fontSize: 12,
    color: COLORS.gray,
  },
  priceText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
  },

  // Route Details
  routeDetailsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  routeDetailTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 206, 209, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  routeDetailText: {
    fontSize: 11,
    color: COLORS.lightGray,
    fontWeight: '500',
  },

  // No Results
  noResultTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.white,
    marginTop: 20,
  },
  noResultText: {
    fontSize: 14,
    color: COLORS.gray,
    textAlign: 'center',
    marginTop: 8,
  },
});