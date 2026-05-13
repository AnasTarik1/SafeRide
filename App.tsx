import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { View, ActivityIndicator, Text, StatusBar, SafeAreaView } from 'react-native';

// Firebase
import { auth, db } from './src/config/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

// Imports du ThemeProvider
import { ThemeProvider, useTheme } from './src/features/theme/ThemeContext';

// Écrans d'authentification
import LoginScreen from './src/screens/auth/LoginScreen';
import RegisterScreen from './src/screens/auth/RegisterScreen';
import SettingsScreen from './src/screens/auth/SettingsScreen';

// Écrans passager
import HomeMapScreen from './src/screens/passenger/HomeMapScreen';
import RideSummaryScreen from './src/screens/passenger/RideSummaryScreen';
import SearchingDriverScreen from './src/screens/passenger/SearchingDriverScreen';

// Écrans chauffeur
import HomeDriverScreen from './src/screens/driver/HomeDriverScreen';

// =====================================================
// NOUVEAUX IMPORTS - Fonctionnalités (TOUS COMMENTÉS)
// =====================================================

import PaymentScreen from './src/features/payments/PaymentScreen';
import PaymentMethodScreen from './src/features/payments/PaymentMethodScreen';
import WalletScreen from './src/features/payments/WalletScreen';
import AddCardScreen from './src/features/payments/AddCardScreen';
import PaymentSuccessScreen from './src/features/payments/PaymentSuccessScreen';

import FavoritePlacesScreen from './src/features/favorites/FavoritePlacesScreen';
import AddFavoriteScreen from './src/features/favorites/AddFavoriteScreen';

import ScheduleRideScreen from './src/features/scheduling/ScheduleRideScreen';
import UpcomingRidesScreen from './src/features/scheduling/UpcomingRidesScreen';

import MultiDestinationScreen from './src/features/multi-destination/MultiDestinationScreen';

import RidePreferencesScreen from './src/features/preferences/RidePreferencesScreen';
import MusicPreferencesScreen from './src/features/preferences/MusicPreferencesScreen';

import DriverStatsScreen from './src/features/driver/DriverStatsScreen';
import HeatMapScreen from './src/features/driver/HeatMapScreen';
import DailyGoalsScreen from './src/features/driver/DailyGoalsScreen';
import EarningsScreen from './src/features/driver/EarningsScreen';


const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Custom Tab Bar Label component avec thème
const TabLabel = ({ focused, label }: { focused: boolean; label: string }) => {
  const { colors } = useTheme();
  return (
    <Text style={{
      fontSize: 10,
      fontWeight: focused ? '600' : '400',
      color: focused ? colors.primary : colors.textSecondary,
      marginBottom: 2,
    }}>
      {label}
    </Text>
  );
};

// =====================================================
// MENU PASSAGER - Version simplifiée (sans les nouvelles fonctionnalités)
// =====================================================
function PassengerTabs() {
  const { colors } = useTheme();
  
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          height: 70,
          paddingBottom: 8,
          paddingTop: 6,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          backgroundColor: colors.background,
        },
        tabBarLabel: ({ focused }) => {
          let label = '';
          if (route.name === 'Accueil') label = 'Accueil';
          else if (route.name === 'Favoris') label = 'Favoris';    // COMMENTÉ
          else if (route.name === 'Planifiés') label = 'Planifiés'; // COMMENTÉ
          else if (route.name === 'Portefeuille') label = 'Portefeuille'; // COMMENTÉ
          else if (route.name === 'Compte') label = 'Compte';
          return <TabLabel focused={focused} label={label} />;
        },
        tabBarIcon: ({ focused, color }) => {
          let iconName: any;
          if (route.name === 'Accueil') iconName = focused ? 'home' : 'home-outline';
          else if (route.name === 'Favoris') iconName = focused ? 'heart' : 'heart-outline';    // COMMENTÉ
          else if (route.name === 'Planifiés') iconName = focused ? 'calendar' : 'calendar-outline'; // COMMENTÉ
          else if (route.name === 'Portefeuille') iconName = focused ? 'wallet' : 'wallet-outline'; // COMMENTÉ
          else if (route.name === 'Compte') iconName = focused ? 'person-circle' : 'person-circle-outline';
          return <Ionicons name={iconName} size={22} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Accueil" component={HomeMapScreen} />
      {<Tab.Screen name="Favoris" component={FavoritePlacesScreen} />     }
      {<Tab.Screen name="Planifiés" component={UpcomingRidesScreen} />    }
      {<Tab.Screen name="Portefeuille" component={WalletScreen} />        }
      <Tab.Screen name="Compte" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

// =====================================================
// MENU CHAUFFEUR - Version simplifiée (sans les nouvelles fonctionnalités)
// =====================================================
function DriverTabs() {
  const { colors } = useTheme();
  
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          height: 70,
          paddingBottom: 8,
          paddingTop: 6,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          backgroundColor: colors.background,
        },
        tabBarLabel: ({ focused }) => {
          let label = '';
          if (route.name === 'Carte') label = 'Conduire';
          else if (route.name === 'Gains') label = 'Gains';        // COMMENTÉ
          else if (route.name === 'Stats') label = 'Stats';        // COMMENTÉ
          else if (route.name === 'Zones') label = 'Zones';        // COMMENTÉ
          else if (route.name === 'Profil') label = 'Profil';
          return <TabLabel focused={focused} label={label} />;
        },
        tabBarIcon: ({ focused, color }) => {
          let iconName: any;
          if (route.name === 'Carte') iconName = focused ? 'car' : 'car-outline';
          else if (route.name === 'Gains') iconName = focused ? 'cash' : 'cash-outline';           // COMMENTÉ
          else if (route.name === 'Stats') iconName = focused ? 'stats-chart' : 'stats-chart-outline'; // COMMENTÉ
          else if (route.name === 'Zones') iconName = focused ? 'map' : 'map-outline';             // COMMENTÉ
          else if (route.name === 'Profil') iconName = focused ? 'person-circle' : 'person-circle-outline';
          return <Ionicons name={iconName} size={22} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Carte" component={HomeDriverScreen} />
      {<Tab.Screen name="Gains" component={EarningsScreen} />       }
      {<Tab.Screen name="Stats" component={DriverStatsScreen} />    }
      {<Tab.Screen name="Zones" component={HeatMapScreen} />        }
      <Tab.Screen name="Profil" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

// 3. Loading Screen avec thème
const LoadingScreen = () => {
  const { colors } = useTheme();
  
  return (
    <View style={{
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: colors.background,
    }}>
      <View style={{
        width: 120,
        height: 120,
        justifyContent: 'center',
        alignItems: 'center',
      }}>
        <Ionicons name="car-sport" size={48} color={colors.primary} style={{ marginBottom: 20 }} />
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{
          marginTop: 20,
          color: colors.textSecondary,
          fontSize: 14,
          fontWeight: '500',
        }}>
          SafeRide
        </Text>
      </View>
    </View>
  );
};

// =====================================================
// Stack Principal - Version simplifiée (sans les nouvelles fonctionnalités)
// =====================================================
function AppStack({ role }: { role: string | null }) {
  const { colors } = useTheme();
  
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      {/* Tabs principaux selon le rôle */}
      {role === 'driver' ? (
        <Stack.Screen name="HomeDriver" component={DriverTabs} />
      ) : (
        <Stack.Screen name="HomePassenger" component={PassengerTabs} />
      )}
      
      {/* Écrans de course - modaux */}
<Stack.Group screenOptions={{
  presentation: 'modal',
  animation: 'slide_from_bottom',
}}>
  <Stack.Screen name="RideSummary" component={RideSummaryScreen} />
  <Stack.Screen name="SearchingDriver" component={SearchingDriverScreen} />
</Stack.Group>

{/* Écrans secondaires */}
<Stack.Group screenOptions={{ animation: 'slide_from_right' }}>
  {/* Paiement */}
  <Stack.Screen name="Payment" component={PaymentScreen} />
  <Stack.Screen name="PaymentMethod" component={PaymentMethodScreen} />
  <Stack.Screen name="AddCard" component={AddCardScreen} />
  <Stack.Screen name="PaymentSuccess" component={PaymentSuccessScreen} />
  
  {/* Favoris */}
  <Stack.Screen name="AddFavorite" component={AddFavoriteScreen} />
  
  {/* Planification */}
  <Stack.Screen name="ScheduleRide" component={ScheduleRideScreen} />
  
  {/* Multi-destinations */}
  <Stack.Screen name="MultiDestination" component={MultiDestinationScreen} />
  
  {/* Préférences */}
  <Stack.Screen name="RidePreferences" component={RidePreferencesScreen} />
  <Stack.Screen name="MusicPreferences" component={MusicPreferencesScreen} />
  
  {/* Chauffeur */}
  <Stack.Screen name="DailyGoals" component={DailyGoalsScreen} />
</Stack.Group>
      
    </Stack.Navigator>
  );
}

// 5. Stack d'authentification
function AuthStack() {
  const { colors } = useTheme();
  
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen 
        name="Login" 
        component={LoginScreen}
        options={{ animation: 'fade' }}
      />
      <Stack.Screen 
        name="Register" 
        component={RegisterScreen}
        options={{ animation: 'slide_from_right' }}
      />
    </Stack.Navigator>
  );
}

// 6. COMPOSANT PRINCIPAL
function AppContent() {
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [role, setRole] = useState<string | null>(null);
  const { colors } = useTheme();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currUser) => {
      if (currUser) {
        try {
          const userDoc = await getDoc(doc(db, "users", currUser.uid));
          if (userDoc.exists()) {
            setRole(userDoc.data().role);
          }
        } catch (error) {
          console.error('Error fetching user role:', error);
        }
        setUser(currUser);
      } else {
        setUser(null);
        setRole(null);
      }
      setInitializing(false);
    });
    return unsubscribe;
  }, []);

  if (initializing) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <Stack.Screen name="Auth" component={AuthStack} />
        ) : (
          <Stack.Screen name="App" children={() => <AppStack role={role} />} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// 7. EXPORT avec tous les providers
export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}