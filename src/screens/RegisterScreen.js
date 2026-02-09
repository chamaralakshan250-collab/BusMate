import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { useState } from 'react';
import { ActivityIndicator, Alert, Dimensions, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { auth, db } from '../config/firebaseConfig';
import { COLORS, SIZES } from '../constants/theme';

const { width, height } = Dimensions.get('window');

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('passenger');
  const [loading, setLoading] = useState(false);

  const roles = [
    { id: 'passenger', label: 'Passenger', icon: 'person-outline' },
    { id: 'bus', label: 'Bus', icon: 'bus-outline' },
    { id: 'owner', label: 'Owner', icon: 'briefcase-outline' },
  ];

  const handleRegister = async () => {
    if (!name || !email || !password) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }

    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        name: name,
        email: email,
        role: role,
      });

      Alert.alert("Success", "Registration Successful!");
      navigation.replace("Login");
    } catch (error) {
      Alert.alert("Registration Error", error.message);
    } finally {
      setLoading(false);
    }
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

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Hero Image Card with Glass Border */}
          <View style={styles.heroCard}>
            <LinearGradient
              colors={['rgba(0,206,209,0.3)', 'rgba(0,206,209,0.05)']}
              style={styles.heroGlow}
            />
            <Image
              source={require('../../assets/images/splash.png')}
              style={styles.heroImage}
            />
            {/* Floating Labels like in the reference */}
            <View style={styles.floatingBadge}>
              <Ionicons name="bus" size={16} color={COLORS.primary} />
              <Text style={styles.badgeText}>BusMate</Text>
            </View>
            {/* Back Button */}
            <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
              <Ionicons name="chevron-back" size={24} color={COLORS.white} />
            </TouchableOpacity>
          </View>

          {/* Title Section */}
          <View style={styles.titleSection}>
            <Text style={styles.title}>Create</Text>
            <Text style={styles.titleHighlight}>Account</Text>
            <Text style={styles.subtitle}>Join us and start your journey today</Text>
          </View>

          {/* Glass Input Fields */}
          <View style={styles.inputContainer}>
            <View style={styles.inputWrapper}>
              <BlurView intensity={25} tint="dark" style={styles.inputBlur}>
                <View style={styles.inputRow}>
                  <View style={styles.iconCircle}>
                    <Ionicons name="person-outline" size={18} color={COLORS.primary} />
                  </View>
                  <TextInput
                    style={styles.input}
                    placeholder="Full Name"
                    placeholderTextColor={COLORS.gray}
                    value={name}
                    onChangeText={setName}
                  />
                </View>
              </BlurView>
            </View>

            <View style={styles.inputWrapper}>
              <BlurView intensity={25} tint="dark" style={styles.inputBlur}>
                <View style={styles.inputRow}>
                  <View style={styles.iconCircle}>
                    <Ionicons name="mail-outline" size={18} color={COLORS.primary} />
                  </View>
                  <TextInput
                    style={styles.input}
                    placeholder="Email Address"
                    placeholderTextColor={COLORS.gray}
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />
                </View>
              </BlurView>
            </View>

            <View style={styles.inputWrapper}>
              <BlurView intensity={25} tint="dark" style={styles.inputBlur}>
                <View style={styles.inputRow}>
                  <View style={styles.iconCircle}>
                    <Ionicons name="lock-closed-outline" size={18} color={COLORS.primary} />
                  </View>
                  <TextInput
                    style={styles.input}
                    placeholder="Password"
                    placeholderTextColor={COLORS.gray}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                  />
                  <TouchableOpacity>
                    <Ionicons name="eye-off-outline" size={20} color={COLORS.gray} />
                  </TouchableOpacity>
                </View>
              </BlurView>
            </View>
          </View>

          {/* Role Selection */}
          <Text style={styles.roleLabel}>I am a:</Text>
          <View style={styles.roleContainer}>
            {roles.map((r) => (
              <TouchableOpacity
                key={r.id}
                style={[styles.roleButton, role === r.id && styles.roleButtonActive]}
                onPress={() => setRole(r.id)}
              >
                <View style={[styles.roleIconCircle, role === r.id && styles.roleIconCircleActive]}>
                  <Ionicons
                    name={r.icon}
                    size={20}
                    color={role === r.id ? COLORS.primary : COLORS.gray}
                  />
                </View>
                <Text style={[styles.roleText, role === r.id && styles.roleTextActive]}>
                  {r.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Sign Up Button */}
          <View style={styles.buttonContainer}>
            {loading ? (
              <View style={styles.mainButton}>
                <ActivityIndicator size="small" color="#0a1f1f" />
              </View>
            ) : (
              <TouchableOpacity style={styles.mainButton} onPress={handleRegister} activeOpacity={0.9}>
                <Text style={styles.buttonText}>Create Account</Text>
                <View style={styles.arrowCircle}>
                  <Ionicons name="arrow-forward" size={18} color={COLORS.white} />
                </View>
              </TouchableOpacity>
            )}
          </View>

          {/* Login Link */}
          <TouchableOpacity onPress={() => navigation.navigate("Login")} style={styles.link}>
            <Text style={styles.linkText}>
              Already have an account? <Text style={styles.linkBold}>Log In</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingTop: 50,
    paddingBottom: 40,
  },

  // Decorative Glows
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
    bottom: -50,
    left: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(0, 206, 209, 0.1)',
  },

  // Hero Card
  heroCard: {
    width: '100%',
    height: height * 0.28,
    borderRadius: 30,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: COLORS.glassBorder,
    marginBottom: 25,
    position: 'relative',
  },
  heroGlow: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1,
  },
  heroImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  floatingBadge: {
    position: 'absolute',
    top: 15,
    right: 15,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(10, 31, 31, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    gap: 6,
    zIndex: 2,
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
  },
  // Back Button
  backButton: {
    position: 'absolute',
    top: 15,
    left: 15,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(10, 31, 31, 0.7)',
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },

  // Title
  titleSection: {
    marginBottom: 25,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: -0.5,
  },
  titleHighlight: {
    fontSize: 36,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: -0.5,
    textShadowColor: 'rgba(0, 206, 209, 0.4)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.gray,
    marginTop: 8,
    lineHeight: 20,
    opacity: 0.9,
  },

  // Inputs
  inputContainer: {
    marginBottom: 20,
  },
  inputWrapper: {
    marginBottom: 12,
    borderRadius: SIZES.radius,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
  },
  inputBlur: {
    width: '100%',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 14,
    backgroundColor: COLORS.glass,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0, 206, 209, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    marginLeft: 12,
    fontSize: 15,
    color: COLORS.white,
  },

  // Role Selection
  roleLabel: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  roleContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 25,
  },
  roleButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 15,
    borderRadius: SIZES.radius,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
  },
  roleButtonActive: {
    borderColor: COLORS.primary,
    backgroundColor: 'rgba(0, 206, 209, 0.1)',
  },
  roleIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  roleIconCircleActive: {
    backgroundColor: 'rgba(0, 206, 209, 0.2)',
  },
  roleText: {
    color: COLORS.gray,
    fontSize: 13,
    fontWeight: '500',
  },
  roleTextActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },

  // Buttons
  buttonContainer: {
    marginBottom: 25,
  },
  mainButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    height: 56,
    borderRadius: 28,
    gap: 10,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },
  buttonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0a1f1f',
  },
  arrowCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Divider
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.glassBorder,
  },
  dividerText: {
    color: COLORS.gray,
    fontSize: 12,
    marginHorizontal: 15,
  },

  // Social
  socialContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 15,
    marginBottom: 25,
  },
  socialButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.glass,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Link
  link: {
    alignItems: 'center',
  },
  linkText: {
    color: COLORS.gray,
    fontSize: 14,
  },
  linkBold: {
    color: COLORS.primary,
    fontWeight: 'bold',
  },
});