import React, { useState, useRef, useEffect } from 'react';
import { 
  View, TextInput, TouchableOpacity, Text, StyleSheet, ActivityIndicator, 
  Alert, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView, StatusBar, Animated, Dimensions
} from 'react-native';
import { auth, db } from '../../config/firebase'; 
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { setDoc, doc } from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

const { width, height } = Dimensions.get('window');

export default function RegisterScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'passenger' | 'driver'>('passenger');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  // Animation values for moving cars
  const car1Anim = useRef(new Animated.Value(-100)).current;
  const car2Anim = useRef(new Animated.Value(width)).current;
  const car3Anim = useRef(new Animated.Value(-150)).current;

  // Uber-inspired color palette
  const colors = {
    primary: '#000000',
    secondary: '#333333',
    accent: '#06C167',
    gray: '#757575',
    lightGray: '#F6F6F6',
    white: '#FFFFFF',
    error: '#DC3545',
    overlay: 'rgba(255, 255, 255, 0.92)',
  };

  // Animated cars effect
  useEffect(() => {
    const animateCars = () => {
      // Car 1 - moves from left to right
      Animated.loop(
        Animated.sequence([
          Animated.timing(car1Anim, {
            toValue: width + 100,
            duration: 8000,
            useNativeDriver: true,
          }),
          Animated.timing(car1Anim, {
            toValue: -100,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      ).start();

      // Car 2 - moves from right to left
      Animated.loop(
        Animated.sequence([
          Animated.timing(car2Anim, {
            toValue: -100,
            duration: 12000,
            useNativeDriver: true,
          }),
          Animated.timing(car2Anim, {
            toValue: width + 100,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      ).start();

      // Car 3 - moves from left to right (slower)
      Animated.loop(
        Animated.sequence([
          Animated.timing(car3Anim, {
            toValue: width + 150,
            duration: 15000,
            useNativeDriver: true,
          }),
          Animated.timing(car3Anim, {
            toValue: -150,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    animateCars();
  }, []);

  const handleRegister = async () => {
    if (!name || !email || !password) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs.");
      return;
    }
    
    if (password.length < 6) {
      Alert.alert("Erreur", "Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }
    
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await setDoc(doc(db, "users", user.uid), {
        name: name,
        email: email,
        role: role,
        isOnline: role === 'driver' ? false : null,
        currentLocation: { latitude: 33.5731, longitude: -7.5898 }
      });

      Alert.alert("Succès", "Bienvenue sur SafeRide !");
    } catch (error: any) {
      Alert.alert("Erreur", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {/* Background Map with Moving Cars */}
      <MapView
        provider={PROVIDER_GOOGLE}
        style={StyleSheet.absoluteFillObject}
        initialRegion={{
          latitude: 33.5731,
          longitude: -7.5898,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }}
        scrollEnabled={false}
        zoomEnabled={false}
        rotateEnabled={false}
        pitchEnabled={false}
        mapType="standard"
      >
        {/* Moving Car Markers */}
        <Marker
          coordinate={{
            latitude: 33.5731,
            longitude: -7.5898,
          }}
        >
          <Animated.View style={{ transform: [{ translateX: car1Anim }] }}>
            <View style={styles.carMarker}>
              <Ionicons name="car" size={24} color="#FF6B6B" />
            </View>
          </Animated.View>
        </Marker>

        <Marker
          coordinate={{
            latitude: 33.5751,
            longitude: -7.5928,
          }}
        >
          <Animated.View style={{ transform: [{ translateX: car2Anim }] }}>
            <View style={styles.carMarker}>
              <Ionicons name="car-sport" size={24} color="#4ECDC4" />
            </View>
          </Animated.View>
        </Marker>

        <Marker
          coordinate={{
            latitude: 33.5711,
            longitude: -7.5868,
          }}
        >
          <Animated.View style={{ transform: [{ translateX: car3Anim }] }}>
            <View style={styles.carMarker}>
              <Ionicons name="car" size={24} color="#FFE66D" />
            </View>
          </Animated.View>
        </Marker>
      </MapView>

      {/* White Overlay for Readability */}
      <View style={styles.overlay} />

      {/* Main Content */}
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardView}
        >
          <ScrollView 
            contentContainerStyle={styles.scrollContainer}
            showsVerticalScrollIndicator={false}
          >
            {/* Header with Back Button */}
            <View style={styles.header}>
              <TouchableOpacity 
                style={styles.backButton} 
                onPress={() => navigation.navigate('Login')}
              >
                <Ionicons name="arrow-back" size={22} color={colors.primary} />
              </TouchableOpacity>
              
              <View style={styles.brandContainer}>
                <Ionicons name="car-sport" size={28} color={colors.primary} />
                <Text style={[styles.brand, { color: colors.primary }]}>SafeRide</Text>
              </View>
            </View>

            {/* Title Section - Minimalist */}
            <View style={styles.titleContainer}>
              <Text style={styles.title}>Inscription</Text>
              <Text style={styles.subtitle}>Rejoignez SafeRide Casablanca</Text>
            </View>

            {/* Form Section - Minimalist */}
            <View style={styles.formContainer}>
              {/* Name Input */}
              <View style={styles.inputGroup}>
                <TextInput 
                  placeholder="Nom complet"
                  placeholderTextColor={colors.gray}
                  style={styles.input}
                  onChangeText={setName}
                  value={name}
                />
              </View>

              {/* Email Input */}
              <View style={styles.inputGroup}>
                <TextInput 
                  placeholder="Email"
                  placeholderTextColor={colors.gray}
                  style={styles.input}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  onChangeText={setEmail}
                  value={email}
                />
              </View>

              {/* Password Input */}
              <View style={styles.inputGroup}>
                <View style={styles.passwordContainer}>
                  <TextInput 
                    placeholder="Mot de passe"
                    placeholderTextColor={colors.gray}
                    secureTextEntry={!showPassword}
                    style={[styles.input, styles.passwordInput]}
                    onChangeText={setPassword}
                    value={password}
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                    <Ionicons 
                      name={showPassword ? "eye-off-outline" : "eye-outline"} 
                      size={20} 
                      color={colors.gray} 
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Password Hint */}
              <Text style={styles.passwordHint}>6 caractères minimum</Text>

              {/* Role Selection - Minimalist */}
              <View style={styles.roleContainer}>
                <TouchableOpacity 
                  style={[
                    styles.roleBtn, 
                    role === 'passenger' && styles.activeRoleBtn,
                  ]} 
                  onPress={() => setRole('passenger')}
                >
                  <Ionicons 
                    name="person-outline" 
                    size={22} 
                    color={role === 'passenger' ? colors.accent : colors.gray} 
                  />
                  <Text style={[
                    styles.roleText,
                    role === 'passenger' && styles.activeRoleText,
                    { color: role === 'passenger' ? colors.accent : colors.gray }
                  ]}>
                    Passager
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={[
                    styles.roleBtn, 
                    role === 'driver' && styles.activeRoleBtn,
                  ]} 
                  onPress={() => setRole('driver')}
                >
                  <Ionicons 
                    name="car-outline" 
                    size={22} 
                    color={role === 'driver' ? colors.accent : colors.gray} 
                  />
                  <Text style={[
                    styles.roleText,
                    role === 'driver' && styles.activeRoleText,
                    { color: role === 'driver' ? colors.accent : colors.gray }
                  ]}>
                    Chauffeur
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Register Button */}
              <TouchableOpacity 
                style={[styles.registerBtn, loading && styles.registerBtnDisabled]} 
                onPress={handleRegister} 
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={colors.white} />
                ) : (
                  <Text style={styles.registerBtnText}>S'inscrire</Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Footer - Minimalist */}
            <View style={styles.footer}>
              <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={styles.loginText}>
                  Déjà un compte ? <Text style={styles.loginBold}>Se connecter</Text>
                </Text>
              </TouchableOpacity>
              
              <Text style={styles.legalText}>
                En vous inscrivant, vous acceptez nos conditions
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  safeArea: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'android' ? 40 : 20,
    paddingBottom: 30,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F6F6F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brand: {
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  titleContainer: {
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: '#757575',
    fontWeight: '400',
  },
  formContainer: {
    flex: 1,
  },
  inputGroup: {
    marginBottom: 16,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    height: 52,
    paddingHorizontal: 16,
    fontSize: 15,
    color: '#000000',
    fontWeight: '400',
  },
  passwordContainer: {
    position: 'relative',
  },
  passwordInput: {
    paddingRight: 50,
  },
  eyeIcon: {
    position: 'absolute',
    right: 16,
    top: 16,
  },
  passwordHint: {
    fontSize: 12,
    color: '#999999',
    marginTop: -8,
    marginBottom: 20,
    marginLeft: 4,
  },
  roleContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 30,
  },
  roleBtn: {
    flex: 1,
    height: 70,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  activeRoleBtn: {
    borderColor: '#06C167',
    borderWidth: 2,
    backgroundColor: '#F6F6F6',
  },
  roleText: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: '500',
  },
  activeRoleText: {
    fontWeight: '600',
  },
  registerBtn: {
    backgroundColor: '#000000',
    height: 52,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  registerBtnDisabled: {
    opacity: 0.7,
  },
  registerBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  footer: {
    marginTop: 20,
    alignItems: 'center',
  },
  loginText: {
    color: '#757575',
    fontSize: 14,
    fontWeight: '400',
    marginBottom: 16,
  },
  loginBold: {
    color: '#000000',
    fontWeight: '600',
  },
  legalText: {
    color: '#999999',
    fontSize: 11,
    textAlign: 'center',
  },
  carMarker: {
    padding: 4,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
});