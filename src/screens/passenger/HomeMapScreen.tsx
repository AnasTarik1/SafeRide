import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Dimensions,
  Text,
  TouchableOpacity,
  FlatList,
  Image,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  Alert,
  TextInput
} from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE, Region } from 'react-native-maps';
import * as Location from 'expo-location';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import { Ionicons } from '@expo/vector-icons';
import polyline from '@mapbox/polyline';

// Firebase Config
import { db, auth } from '../../config/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

const { width, height } = Dimensions.get('window');
const GOOGLE_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;;

// Uber-inspired color palette
const colors = {
  primary: '#000000',
  secondary: '#333333',
  accent: '#06C167',
  gray: '#757575',
  lightGray: '#F6F6F6',
  white: '#FFFFFF',
  error: '#DC3545'
};

const VEHICLE_DATA = [
  { id: '1', type: 'SafeRideX', passengers: 4, wait: '4 min', priceMul: 1.0, icon: 'https://mobile-content.uber.com/launch-experience/ride.png' },
  { id: '2', type: 'Comfort', passengers: 4, wait: '7 min', priceMul: 1.35, icon: 'https://mobile-content.uber.com/launch-experience/ride.png' },
  { id: '3', type: 'Berline', passengers: 3, wait: '10 min', priceMul: 2.1, icon: 'https://mobile-content.uber.com/launch-experience/ride.png' },
];

export default function HomeMapScreen({ navigation }: any) {
  const mapRef = useRef<MapView>(null);
  const searchRef = useRef<any>(null);

  // États pour la localisation et le trajet
  const [locationRegion, setLocationRegion] = useState<Region | null>(null);
  const [destination, setDestination] = useState<any>(null);
  const [routeCoords, setRouteCoords] = useState<any[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState(VEHICLE_DATA[0]);
  const [rideData, setRideData] = useState({ dist: 0, time: '', priceBase: 0 });
  const [loadingLoc, setLoadingLoc] = useState(true);
  const [isRequesting, setIsRequesting] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  // 1) Initialisation de la position au démarrage
  useEffect(() => {
    (async () => {
      try {
        setLoadingLoc(true);
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setLoadingLoc(false);
          return;
        }

        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
        const region: Region = {
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
          latitudeDelta: 0.015,
          longitudeDelta: 0.0121,
        };

        setLocationRegion(region);
      } catch (e) {
        console.error('Location error:', e);
      } finally {
        setLoadingLoc(false);
      }
    })();
  }, []);

  // 2) Recentrer la carte sur l'utilisateur
  const centerPosition = () => {
    if (!locationRegion || !mapRef.current) return;
    mapRef.current.animateToRegion(locationRegion, 900);
  };

  // 3) Calculer l'itinéraire avec l'API Google Directions
  const getDirections = async (destCoords: any) => {
    if (!locationRegion) return;
    const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${locationRegion.latitude},${locationRegion.longitude}&destination=${destCoords.latitude},${destCoords.longitude}&key=${GOOGLE_API_KEY}`;

    try {
      const resp = await fetch(url);
      const data = await resp.json();

      if (data.routes?.length) {
        const points = polyline.decode(data.routes[0].overview_polyline.points);
        const coords = points.map((p: any) => ({ latitude: p[0], longitude: p[1] }));
        setRouteCoords(coords);

        const leg = data.routes[0].legs[0];
        setRideData({
          dist: leg.distance.value / 1000,
          time: leg.duration.text,
          priceBase: Math.round(12 + (leg.distance.value / 1000) * 4.5),
        });

        if (coords.length && mapRef.current) {
          mapRef.current.fitToCoordinates(coords, {
            edgePadding: { top: 120, right: 60, bottom: 450, left: 60 },
            animated: true,
          });
        }
      }
    } catch (e) { console.error(e); }
  };

  // 4) Gérer la confirmation de commande et l'envoi vers Firestore
  const handleConfirmRide = async () => {
    if (!destination || !locationRegion || !selectedVehicle) return;
    
    setIsRequesting(true);
    try {
      const finalPrice = Math.round(rideData.priceBase * selectedVehicle.priceMul);

      // Création de la course dans Firestore
      const docRef = await addDoc(collection(db, "rides"), {
        passengerId: auth.currentUser?.uid,
        driverId: "", 
        status: "pending",
        price: finalPrice,
        pickup: { 
          latitude: locationRegion.latitude, 
          longitude: locationRegion.longitude, 
          address: "Ma position" 
        },
        destination: { 
          latitude: destination.latitude, 
          longitude: destination.longitude, 
          address: destination.address 
        },
        vehicleType: selectedVehicle.type,
        createdAt: serverTimestamp(),
        messages: []
      });

      navigation.navigate('SearchingDriver', { 
        rideId: docRef.id,
        price: finalPrice,
        vehicleType: selectedVehicle.type,
        icon: selectedVehicle.icon
      });

    } catch (error) {
      console.error(error);
      Alert.alert("Erreur", "Impossible de valider la commande.");
    } finally {
      setIsRequesting(false);
    }
  };

  // Clear destination
  const clearDestination = () => {
    setDestination(null);
    setRouteCoords([]);
    if (searchRef.current) {
      searchRef.current.clear();
    }
  };

  if (loadingLoc || !locationRegion) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ marginTop: 10, color: colors.gray }}>Activation de SafeRide...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        showsUserLocation
        initialRegion={locationRegion}
        onMapReady={() => setTimeout(() => centerPosition(), 250)}
      >
        {destination && (
          <Marker coordinate={destination}>
            <View style={styles.destMarker}>
              <View style={styles.destDot} />
            </View>
          </Marker>
        )}
        {routeCoords.length > 0 && (
          <Polyline coordinates={routeCoords} strokeWidth={4} strokeColor={colors.primary} />
        )}
      </MapView>

      {/* Improved Uber-style Search Bar at Top */}
      <SafeAreaView style={styles.headerContainer}>
        <View style={[styles.searchCard, searchFocused && styles.searchCardFocused]}>
          
          {/* Pickup Location (Non-editable) */}
          <View style={styles.locationRow}>
            <View style={styles.locationIconContainer}>
              <View style={styles.pickupDot} />
              <View style={styles.verticalLine} />
            </View>
            <View style={styles.locationTextContainer}>
              <Text style={styles.locationLabel}>POSITION</Text>
              <Text style={styles.locationAddress}>Ma position actuelle</Text>
            </View>
            <TouchableOpacity style={styles.locationAction} onPress={centerPosition}>
              <Ionicons name="locate" size={20} color={colors.primary} />
            </TouchableOpacity>
          </View>

          {/* Destination Search */}
          <View style={styles.locationRow}>
            <View style={styles.locationIconContainer}>
              <View style={styles.destinationDot} />
            </View>
            <View style={[styles.locationTextContainer, styles.destinationContainer]}>
              <Text style={styles.locationLabel}>DESTINATION</Text>
              <GooglePlacesAutocomplete
                ref={searchRef}
                placeholder="Où allez-vous ?"
                fetchDetails
                onPress={(data, details = null) => {
                  if (details) {
                    const c = {
                      latitude: details.geometry.location.lat,
                      longitude: details.geometry.location.lng,
                      address: data.description,
                    };
                    setDestination(c);
                    getDirections(c);
                  }
                }}
                query={{
                  key: GOOGLE_API_KEY,
                  language: 'fr',
                  components: 'country:ma',
                }}
                styles={{
                  textInput: styles.searchInput,
                  container: styles.autocompleteContainer,
                  listView: styles.resultsList,
                  row: styles.resultRow,
                  separator: styles.resultSeparator,
                  description: styles.resultDescription,
                }}
                textInputProps={{
                  placeholderTextColor: colors.gray,
                  onFocus: () => setSearchFocused(true),
                  onBlur: () => setSearchFocused(false),
                  clearButtonMode: 'never',
                }}
                enablePoweredByContainer={false}
              />
            </View>
            {destination && (
              <TouchableOpacity style={styles.locationAction} onPress={clearDestination}>
                <Ionicons name="close-circle" size={20} color={colors.gray} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Quick Suggestions */}
        
      </SafeAreaView>

      {/* Uber-style Location Button */}
      <TouchableOpacity style={styles.locateBtn} onPress={centerPosition}>
        <Ionicons name="locate" size={22} color={colors.primary} />
      </TouchableOpacity>

      {/* Uber-style Vehicle Selection Sheet */}
      {destination && (
        <View style={styles.vehicleSheet}>
          <View style={styles.sheetHeader}>
            <View style={styles.dragHandle} />
            <Text style={styles.sheetTitle}>Choisissez votre trajet</Text>
          </View>
          
          <FlatList
            data={VEHICLE_DATA}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => setSelectedVehicle(item)}
                style={[styles.vehicleCard, selectedVehicle.id === item.id && styles.vehicleCardSelected]}
              >
                <Image source={{ uri: item.icon }} style={styles.vehicleImage} />
                <View style={styles.vehicleInfo}>
                  <Text style={styles.vehicleType}>{item.type}</Text>
                  <Text style={styles.vehicleWait}>
                    <Ionicons name="time-outline" size={12} color={colors.gray} /> {item.wait}
                  </Text>
                </View>
                <View style={styles.vehiclePriceContainer}>
                  <Text style={styles.vehiclePrice}>
                    {Math.round(rideData.priceBase * item.priceMul)} MAD
                  </Text>
                  {item.priceMul > 1 && (
                    <Text style={styles.vehicleMultiplier}>x{item.priceMul}</Text>
                  )}
                </View>
              </TouchableOpacity>
            )}
          />
          
          <View style={styles.tripDetails}>
            <View style={styles.tripDetailRow}>
              <Ionicons name="time-outline" size={18} color={colors.gray} />
              <Text style={styles.tripDetailText}>{rideData.time || 'Calcul...'}</Text>
            </View>
            <View style={styles.tripDetailRow}>
              <Ionicons name="navigate-outline" size={18} color={colors.gray} />
              <Text style={styles.tripDetailText}>{rideData.dist.toFixed(1)} km</Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.confirmBtn, isRequesting && styles.confirmBtnDisabled]}
            onPress={handleConfirmRide}
            disabled={isRequesting}
          >
            {isRequesting ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.confirmText}>
                Confirmer {selectedVehicle.type}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: colors.white 
  },
  center: { 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  map: { 
    width, 
    height 
  },
  headerContainer: { 
    position: 'absolute', 
    top: 40, 
    width: '100%', 
    zIndex: 10,
    paddingHorizontal: 16,
  },
  searchCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 12,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
    borderColor: colors.lightGray,
  },
  searchCardFocused: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 8,
  },
  locationIconContainer: {
    alignItems: 'center',
    width: 24,
    marginRight: 12,
  },
  pickupDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.accent,
  },
  destinationDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.error,
  },
  verticalLine: {
    width: 2,
    height: 20,
    backgroundColor: colors.lightGray,
    marginVertical: 4,
  },
  locationTextContainer: {
    flex: 1,
  },
  locationLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.gray,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  locationAddress: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.primary,
  },
  locationAction: {
    padding: 4,
  },
  destinationContainer: {
    paddingRight: 8,
  },
  autocompleteContainer: {
    flex: 1,
  },
  searchInput: {
    fontSize: 15,
    color: colors.primary,
    padding: 0,
    backgroundColor: 'transparent',
    fontWeight: '500',
  },
  resultsList: {
    backgroundColor: colors.white,
    borderRadius: 12,
    marginTop: 8,
    maxHeight: 200,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: colors.lightGray,
  },
  resultRow: {
    padding: 12,
    backgroundColor: colors.white,
  },
  resultSeparator: {
    height: 1,
    backgroundColor: colors.lightGray,
  },
  resultDescription: {
    color: colors.primary,
    fontSize: 14,
  },
  suggestionsContainer: {
    marginTop: 12,
  },
  suggestionsTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.gray,
    marginBottom: 8,
    marginLeft: 4,
  },
  suggestionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  suggestionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.lightGray,
    gap: 6,
  },
  suggestionText: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.primary,
  },
  locateBtn: { 
    position: 'absolute', 
    right: 20, 
    bottom: 380, 
    backgroundColor: colors.white, 
    padding: 12, 
    borderRadius: 30, 
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  destMarker: { 
    width: 24, 
    height: 24, 
    backgroundColor: 'rgba(0,0,0,0.1)', 
    borderRadius: 12, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  destDot: { 
    width: 10, 
    height: 10, 
    backgroundColor: colors.primary, 
    borderRadius: 5 
  },
  vehicleSheet: { 
    position: 'absolute', 
    bottom: 0, 
    width: '100%', 
    backgroundColor: colors.white, 
    borderTopLeftRadius: 24, 
    borderTopRightRadius: 24, 
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 30,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 20,
  },
  sheetHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  dragHandle: { 
    width: 36, 
    height: 4, 
    backgroundColor: colors.lightGray, 
    borderRadius: 2, 
    alignSelf: 'center', 
    marginBottom: 12 
  },
  sheetTitle: { 
    fontSize: 18, 
    fontWeight: '700', 
    color: colors.primary,
    textAlign: 'center',
  },
  vehicleCard: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 12, 
    borderRadius: 12, 
    marginBottom: 8, 
    backgroundColor: colors.lightGray,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  vehicleCardSelected: { 
    backgroundColor: colors.white, 
    borderColor: colors.primary,
    borderWidth: 2,
  },
  vehicleImage: { 
    width: 60, 
    height: 40, 
    resizeMode: 'contain' 
  },
  vehicleInfo: { 
    flex: 1, 
    marginLeft: 12 
  },
  vehicleType: { 
    fontSize: 16, 
    fontWeight: '700', 
    color: colors.primary,
    marginBottom: 4,
  },
  vehicleWait: { 
    fontSize: 13, 
    color: colors.gray,
    flexDirection: 'row',
    alignItems: 'center',
  },
  vehiclePriceContainer: {
    alignItems: 'flex-end',
  },
  vehiclePrice: { 
    fontSize: 18, 
    fontWeight: '800', 
    color: colors.primary 
  },
  vehicleMultiplier: {
    fontSize: 12,
    color: colors.gray,
    marginTop: 2,
  },
  tripDetails: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: colors.lightGray,
    borderRadius: 12,
    padding: 16,
    marginVertical: 16,
  },
  tripDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tripDetailText: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: '600',
  },
  confirmBtn: { 
    backgroundColor: colors.primary, 
    height: 56, 
    borderRadius: 12, 
    justifyContent: 'center', 
    alignItems: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  confirmBtnDisabled: {
    opacity: 0.7,
  },
  confirmText: { 
    color: colors.white, 
    fontSize: 16, 
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});