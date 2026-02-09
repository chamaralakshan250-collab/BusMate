import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Alert } from 'react-native'; // Alert import කරන්න
import { auth } from './src/config/firebaseConfig'; // Auth import කරන්න

// Screens
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
// Passenger
import BusDetailsScreen from './src/screens/BusDetailsScreen';
import BusListScreen from './src/screens/BusListScreen';
import MyBookingScreen from './src/screens/MyBookingScreen';
import PassengerHomeScreen from './src/screens/PassengerHomeScreen';
import PaymentScreen from './src/screens/PaymentScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import SeatBookingScreen from './src/screens/SeatBookingScreen';
import TrackBusScreen from './src/screens/TrackBusScreen';
// Owner
import AddBusScreen from './src/screens/AddBusScreen';
import OwnerDashboardScreen from './src/screens/OwnerDashboardScreen';
import OwnerProfileScreen from './src/screens/OwnerProfileScreen';
// Driver
import DriverBookingsScreen from './src/screens/DriverBookingsScreen'; // අලුත් Screen එක
import DriverHomeScreen from './src/screens/DriverHomeScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// --- Passenger Tabs ---
function PassengerTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Home') iconName = focused ? 'bus' : 'bus-outline';
          else if (route.name === 'My Booking') iconName = focused ? 'ticket' : 'ticket-outline';
          else if (route.name === 'Profile') iconName = focused ? 'person-circle' : 'person-circle-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#00CED1',
        tabBarInactiveTintColor: '#8E8E93',
        tabBarStyle: {
          backgroundColor: '#0a1f1f',
          borderTopColor: 'rgba(0, 206, 209, 0.2)',
          borderTopWidth: 1,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      })}
    >
      <Tab.Screen name="Home" component={PassengerHomeScreen} options={{ title: 'BusMate', headerShown: false }} />
      <Tab.Screen name="My Booking" component={MyBookingScreen} options={{ title: 'My Bookings', headerShown: false }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profile', headerShown: false }} />
    </Tab.Navigator>
  );
}


// --- Owner Tabs ---
function OwnerTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Dashboard') iconName = focused ? 'speedometer' : 'speedometer-outline';
          else if (route.name === 'Add Bus') iconName = focused ? 'bus' : 'bus-outline';
          else if (route.name === 'Profile') iconName = focused ? 'person-circle' : 'person-circle-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#00CED1',
        tabBarInactiveTintColor: '#8E8E93',
        tabBarStyle: {
          backgroundColor: '#0a1f1f',
          borderTopColor: 'rgba(0, 206, 209, 0.2)',
          borderTopWidth: 1,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={OwnerDashboardScreen} options={{ headerShown: false }} />
      <Tab.Screen name="Add Bus" component={AddBusScreen} options={{ title: 'Add New Bus', headerShown: false }} />
      <Tab.Screen name="Profile" component={OwnerProfileScreen} options={{ title: 'My Profile', headerShown: false }} />
    </Tab.Navigator>
  );
}

// --- Driver Tabs (New) ---
// Logout එක හැසිරවීමට පොඩි Component එකක්
const LogoutPlaceholder = () => null;

function DriverTabs({ navigation }) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Home') iconName = focused ? 'compass' : 'compass-outline';
          else if (route.name === 'Bookings') iconName = focused ? 'calendar' : 'calendar-outline';
          else if (route.name === 'Logout') iconName = 'log-out-outline';
          return <Ionicons name={iconName} size={size} color={route.name === 'Logout' ? '#FF6B6B' : color} />;
        },
        tabBarActiveTintColor: '#00CED1',
        tabBarInactiveTintColor: '#8E8E93',
        tabBarStyle: {
          backgroundColor: '#0a1f1f',
          borderTopColor: 'rgba(0, 206, 209, 0.2)',
          borderTopWidth: 1,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      })}
    >
      <Tab.Screen name="Home" component={DriverHomeScreen} options={{ headerShown: false }} />
      <Tab.Screen name="Bookings" component={DriverBookingsScreen} options={{ title: 'Seat Status', headerShown: false }} />

      {/* Logout Tab - Click කළාම Log out වෙනවා */}
      <Tab.Screen
        name="Logout"
        component={LogoutPlaceholder}
        listeners={{
          tabPress: (e) => {
            e.preventDefault(); // Tab එකට යන්න එපා
            Alert.alert(
              "Logout",
              "Are you sure you want to logout?",
              [
                { text: "Cancel", style: "cancel" },
                {
                  text: "Logout",
                  style: "destructive",
                  onPress: () => {
                    auth.signOut();
                    navigation.replace("Login");
                  }
                }
              ]
            );
          },
        }}
      />
    </Tab.Navigator>
  );
}

// --- Main App ---
export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Create Account' }} />

        {/* Passenger */}
        <Stack.Screen name="PassengerHome" component={PassengerTabs} options={{ headerShown: false }} />
        <Stack.Screen name="BusList" component={BusListScreen} options={{ title: 'Select Bus' }} />
        <Stack.Screen name="BusDetails" component={BusDetailsScreen} options={{ title: 'Bus Info' }} />
        <Stack.Screen name="SeatBooking" component={SeatBookingScreen} options={{ title: 'Choose Seats' }} />
        <Stack.Screen name="Payment" component={PaymentScreen} options={{ title: 'Confirm Payment' }} />
        <Stack.Screen name="TrackBus" component={TrackBusScreen} options={{ title: 'Live Tracking' }} />

        {/* Owner */}
        <Stack.Screen name="OwnerHome" component={OwnerTabs} options={{ headerShown: false }} />

        {/* Driver - දැන් DriverTabs එකට යන්නේ */}
        <Stack.Screen name="DriverHome" component={DriverTabs} options={{ headerShown: false }} />

      </Stack.Navigator>
    </NavigationContainer>
  );
}