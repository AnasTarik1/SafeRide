import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { auth, db } from '../config/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

// Import du ThemeProvider
import { ThemeProvider, useTheme } from '../features/theme/ThemeContext';

// Écrans d'authentification
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

// Écrans passager
import HomeMapScreen from '../screens/passenger/HomeMapScreen';
import RideSummaryScreen from '../screens/passenger/RideSummaryScreen';
import SearchingDriverScreen from '../screens/passenger/SearchingDriverScreen';
import PassengerHistoryScreen from '../screens/passenger/PassengerHistoryScreen';

// Écrans chauffeur
import HomeDriverScreen from '../screens/driver/HomeDriverScreen';
import DriverHistoryScreen from '../screens/driver/DriverHistoryScreen';
import SettingsScreen from '../screens/auth/SettingsScreen';

// NOUVEAUX IMPORTS - Fonctionnalités
import PaymentScreen from '../features/payments/PaymentScreen';
import PaymentMethodScreen from '../features/payments/PaymentMethodScreen';
import WalletScreen from '../features/payments/WalletScreen';
import AddCardScreen from '../features/payments/AddCardScreen';
import PaymentSuccessScreen from '../features/payments/PaymentSuccessScreen';

import FavoritePlacesScreen from '../features/favorites/FavoritePlacesScreen';
import AddFavoriteScreen from '../features/favorites/AddFavoriteScreen';

import ScheduleRideScreen from '../features/scheduling/ScheduleRideScreen';
import UpcomingRidesScreen from '../features/scheduling/UpcomingRidesScreen';

import MultiDestinationScreen from '../features/multi-destination/MultiDestinationScreen';

import RidePreferencesScreen from '../features/preferences/RidePreferencesScreen';
import MusicPreferencesScreen from '../features/preferences/MusicPreferencesScreen';

import DriverStatsScreen from '../features/driver/DriverStatsScreen';
import HeatMapScreen from '../features/driver/HeatMapScreen';
import DailyGoalsScreen from '../features/driver/DailyGoalsScreen';
import EarningsScreen from '../features/driver/EarningsScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Composant pour les tabs avec thème
const ThemedTabs = ({ children }: { children: React.ReactNode }) => {
  const { colors } = useTheme();
  return <>{children}</>;
};

// Tabs Passager
const PassengerTabs = () => {
  const { colors } = useTheme();
  
  return (
    <Tab.Navigator 
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.inactive,
        tabBarStyle: { 
          height: 70, 
          paddingBottom: 10, 
          paddingTop: 10,
          backgroundColor: colors.background,
          borderTopColor: colors.border,
        },
        tabBarIcon: ({ focused, color }) => {
          let iconName: any;
          if (route.name === 'Commander') iconName = focused ? 'map' : 'map-outline';
          else if (route.name === 'Historique') iconName = focused ? 'time' : 'time-outline';
          else if (route.name === 'Compte') iconName = focused ? 'person' : 'person-outline';
          return <Ionicons name={iconName} size={24} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Commander" component={HomeMapScreen} />
      <Tab.Screen name="Historique" component={PassengerHistoryScreen} />
      <Tab.Screen name="Compte" component={SettingsScreen} />
    </Tab.Navigator>
  );
};

// Tabs Chauffeur
const DriverTabs = () => {
  const { colors } = useTheme();
  
  return (
    <Tab.Navigator 
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.inactive,
        tabBarStyle: { 
          height: 70, 
          paddingBottom: 10, 
          paddingTop: 10,
          backgroundColor: colors.background,
          borderTopColor: colors.border,
        },
        tabBarIcon: ({ focused, color }) => {
          let iconName: any;
          if (route.name === 'Carte') iconName = focused ? 'navigate' : 'navigate-outline';
          else if (route.name === 'Mes Gains') iconName = focused ? 'wallet' : 'wallet-outline';
          else if (route.name === 'Profil') iconName = focused ? 'person' : 'person-outline';
          return <Ionicons name={iconName} size={24} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Carte" component={HomeDriverScreen} />
      <Tab.Screen name="Mes Gains" component={DriverHistoryScreen} />
      <Tab.Screen name="Profil" component={SettingsScreen} />
    </Tab.Navigator>
  );
};

// Stack Principal
const AppStack = ({ role }: { role: string | null }) => {
  const { colors } = useTheme();
  
  return (
    <Stack.Navigator 
      screenOptions={{ 
        headerShown: false,
        cardStyle: { backgroundColor: colors.background }
      }}
    >
      {role === 'driver' ? (
        <Stack.Screen name="HomeDriver" component={DriverTabs} />
      ) : (
        <Stack.Screen name="HomePassenger" component={PassengerTabs} />
      )}
      
      {/* Écrans de course */}
      <Stack.Screen name="SearchingDriver" component={SearchingDriverScreen} />
      <Stack.Screen name="RideSummary" component={RideSummaryScreen} />
      
      {/* Écrans de paiement */}
      <Stack.Screen name="Payment" component={PaymentScreen} />
      <Stack.Screen name="PaymentMethod" component={PaymentMethodScreen} />
      <Stack.Screen name="Wallet" component={WalletScreen} />
      <Stack.Screen name="AddCard" component={AddCardScreen} />
      <Stack.Screen name="PaymentSuccess" component={PaymentSuccessScreen} />
      
      {/* Écrans de favoris */}
      <Stack.Screen name="FavoritePlaces" component={FavoritePlacesScreen} />
      <Stack.Screen name="AddFavorite" component={AddFavoriteScreen} />
      
      {/* Écrans de planification */}
      <Stack.Screen name="ScheduleRide" component={ScheduleRideScreen} />
      <Stack.Screen name="UpcomingRides" component={UpcomingRidesScreen} />
      
      {/* Écran multi-destinations */}
      <Stack.Screen name="MultiDestination" component={MultiDestinationScreen} />
      
      {/* Écrans de préférences */}
      <Stack.Screen name="RidePreferences" component={RidePreferencesScreen} />
      <Stack.Screen name="MusicPreferences" component={MusicPreferencesScreen} />
      
      {/* Écrans chauffeur supplémentaires */}
      <Stack.Screen name="DriverStats" component={DriverStatsScreen} />
      <Stack.Screen name="HeatMap" component={HeatMapScreen} />
      <Stack.Screen name="DailyGoals" component={DailyGoalsScreen} />
      <Stack.Screen name="Earnings" component={EarningsScreen} />
    </Stack.Navigator>
  );
};

// Stack d'authentification
const AuthStack = () => {
  const { colors } = useTheme();
  
  return (
    <Stack.Navigator 
      screenOptions={{ 
        headerShown: false,
        cardStyle: { backgroundColor: colors.background }
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
};

// Loading Screen
const LoadingScreen = () => {
  const { colors } = useTheme();
  
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
};

// Navigateur principal avec ThemeProvider
export const AppNavigator = () => {
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [role, setRole] = useState<string | null>(null);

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

  return (
    <ThemeProvider>
      {initializing ? (
        <LoadingScreen />
      ) : (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {!user ? (
            <Stack.Screen name="Auth" component={AuthStack} />
          ) : (
            <Stack.Screen name="App" component={() => <AppStack role={role} />} />
          )}
        </Stack.Navigator>
      )}
    </ThemeProvider>
  );
};