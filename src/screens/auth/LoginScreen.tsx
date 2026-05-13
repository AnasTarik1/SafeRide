import React, { useState, useRef, useEffect } from 'react';
import { 
  StyleSheet, View, Text, TouchableOpacity, TextInput, 
  Alert, ActivityIndicator, KeyboardAvoidingView, Platform, SafeAreaView, StatusBar, Animated, Dimensions
} from 'react-native';
import { auth, db } from '../../config/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

const { width, height } = Dimensions.get('window');

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
    overlay: 'rgba(255, 255, 255, 0.85)',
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

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Erreur", "Veuillez entrer vos identifiants");
      return;
    }

    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const userDoc = await getDoc(doc(db, "users", user.uid));
      
      if (userDoc.exists()) {
        const userData = userDoc.data();
        Alert.alert("Succès", `Bon retour parmi nous, ${userData.name || 'utilisateur'} !`);
      } else {
        Alert.alert("Erreur", "Profil introuvable dans la base de données.");
      }
    } catch (error: any) {
      Alert.alert("Échec de connexion", "Email ou mot de passe incorrect.");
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
        {/* Moving Car Markers - Using regular Marker with Animated.View wrapper */}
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
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <View style={styles.content}>
            {/* Minimalist Header */}
            <View style={styles.header}>
              <View style={styles.logoContainer}>
                <Ionicons name="car-sport" size={40} color={colors.primary} />
              </View>
              <Text style={styles.brand}>SafeRide</Text>
              <Text style={styles.subtitle}>Casablanca</Text>
            </View>

            {/* Form Section - Minimalist */}
            <View style={styles.formContainer}>
              <Text style={styles.formTitle}>Connexion</Text>
              
              <View style={styles.inputGroup}>
                <TextInput 
                  placeholder="Email"
                  placeholderTextColor={colors.gray}
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  autoComplete="email"
                />
              </View>

              <View style={styles.inputGroup}>
                <View style={styles.passwordContainer}>
                  <TextInput 
                    placeholder="Mot de passe"
                    placeholderTextColor={colors.gray}
                    secureTextEntry={!showPassword}
                    style={[styles.input, styles.passwordInput]}
                    value={password}
                    onChangeText={setPassword}
                    autoComplete="password"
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

              {/* Forgot Password */}
              <TouchableOpacity style={styles.forgotContainer}>
                <Text style={styles.forgotText}>Mot de passe oublié ?</Text>
              </TouchableOpacity>

              {/* Login Button */}
              <TouchableOpacity 
                style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
                onPress={handleLogin} 
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={colors.white} />
                ) : (
                  <Text style={styles.loginText}>Se connecter</Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Footer - Minimalist */}
            <View style={styles.footer}>
              <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                <Text style={styles.registerText}>
                  Nouveau sur SafeRide ? <Text style={styles.registerBold}>Créer un compte</Text>
                </Text>
              </TouchableOpacity>
              
              <Text style={styles.legalText}>
                En continuant, vous acceptez nos conditions
              </Text>
            </View>
          </View>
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
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'android' ? 40 : 20,
  },
  header: {
    alignItems: 'center',
    marginTop: 40,
  },
  logoContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#F6F6F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  brand: {
    fontSize: 28,
    fontWeight: '600',
    color: '#000000',
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#757575',
    marginTop: 4,
    fontWeight: '400',
  },
  formContainer: {
    marginTop: 20,
    flex: 1,
    justifyContent: 'center',
  },
  formTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 30,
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
  forgotContainer: {
    alignSelf: 'flex-end',
    marginBottom: 30,
  },
  forgotText: {
    color: '#757575',
    fontSize: 13,
    fontWeight: '500',
  },
  loginBtn: {
    backgroundColor: '#000000',
    height: 52,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginBtnDisabled: {
    opacity: 0.7,
  },
  loginText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  footer: {
    marginBottom: 30,
    alignItems: 'center',
  },
  registerText: {
    color: '#757575',
    fontSize: 14,
    fontWeight: '400',
    marginBottom: 16,
  },
  registerBold: {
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