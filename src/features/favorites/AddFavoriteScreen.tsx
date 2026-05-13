import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';

interface FavoritePlace {
  id: string;
  name: string;
  address: string;
  icon: string;
  latitude: number;
  longitude: number;
}

export default function AddFavoriteScreen({ navigation, route }: any) {
  const { colors, theme } = useTheme();
  const editingPlace = route.params?.place;

  const [name, setName] = useState(editingPlace?.name || '');
  const [address, setAddress] = useState(editingPlace?.address || '');
  const [selectedIcon, setSelectedIcon] = useState(editingPlace?.icon || 'heart');
  const [latitude, setLatitude] = useState(editingPlace?.latitude?.toString() || '');
  const [longitude, setLongitude] = useState(editingPlace?.longitude?.toString() || '');
  const [loading, setLoading] = useState(false);

  const iconOptions = [
    { id: 'heart', name: 'Cœur', icon: 'heart' },
    { id: 'home', name: 'Maison', icon: 'home' },
    { id: 'briefcase', name: 'Travail', icon: 'briefcase' },
    { id: 'fitness', name: 'Sport', icon: 'fitness' },
    { id: 'restaurant', name: 'Restaurant', icon: 'restaurant' },
    { id: 'cart', name: 'Shopping', icon: 'cart' },
    { id: 'airplane', name: 'Voyage', icon: 'airplane' },
    { id: 'school', name: 'École', icon: 'school' },
  ];

  // FONCTIONS
  const validateCoordinates = () => {
    if (latitude && longitude) {
      const lat = parseFloat(latitude);
      const lng = parseFloat(longitude);
      if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        Alert.alert('Erreur', 'Coordonnées invalides');
        return false;
      }
    }
    return true;
  };

  const handleSave = async () => {
    if (!name || !address) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    if (!validateCoordinates()) return;

    setLoading(true);
    try {
      const saved = await AsyncStorage.getItem('favoritePlaces');
      let favorites: FavoritePlace[] = saved ? JSON.parse(saved) : [];

      const newPlace: FavoritePlace = {
        id: editingPlace?.id || Date.now().toString(),
        name: name.trim(),
        address: address.trim(),
        icon: selectedIcon,
        latitude: latitude ? parseFloat(latitude) : 33.5731,
        longitude: longitude ? parseFloat(longitude) : -7.5898,
      };

      if (editingPlace) {
        favorites = favorites.map(f => f.id === editingPlace.id ? newPlace : f);
        Alert.alert('Succès', 'Lieu modifié avec succès');
      } else {
        favorites = [newPlace, ...favorites];
        Alert.alert('Succès', 'Lieu ajouté aux favoris');
      }

      await AsyncStorage.setItem('favoritePlaces', JSON.stringify(favorites));
      
      setTimeout(() => {
        setLoading(false);
        navigation.goBack();
      }, 500);
      
    } catch (error) {
      setLoading(false);
      console.error('Error saving favorite:', error);
      Alert.alert('Erreur', 'Impossible de sauvegarder le lieu');
    }
  };

  const handleUseCurrentLocation = async () => {
    setLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission refusée', 'Activez la localisation pour utiliser cette fonction');
        setLoading(false);
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      setLatitude(location.coords.latitude.toString());
      setLongitude(location.coords.longitude.toString());

      // Obtenir l'adresse à partir des coordonnées (geocoding inverse)
      const [addressResult] = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      const formattedAddress = [
        addressResult.street,
        addressResult.district,
        addressResult.city,
        addressResult.region,
      ].filter(Boolean).join(', ') || 'Ma position actuelle';

      setAddress(formattedAddress);
      
      Alert.alert('Succès', 'Position actuelle utilisée');
    } catch (error) {
      Alert.alert('Erreur', 'Impossible d\'obtenir la position');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    Alert.alert(
      'Annuler',
      'Voulez-vous vraiment annuler ?',
      [
        { text: 'Non', style: 'cancel' },
        { text: 'Oui', onPress: () => navigation.goBack() }
      ]
    );
  };

  const handleClearCoordinates = () => {
    Alert.alert(
      'Effacer',
      'Supprimer les coordonnées ?',
      [
        { text: 'Non', style: 'cancel' },
        { 
          text: 'Oui', 
          onPress: () => {
            setLatitude('');
            setLongitude('');
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />
      
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={handleCancel} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.primary} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.primary }]}>
            {editingPlace ? 'Modifier' : 'Nouveau favori'}
          </Text>
          <TouchableOpacity 
            onPress={handleSave} 
            style={styles.saveHeaderButton}
            disabled={loading}
          >
            <Ionicons 
              name="checkmark-circle" 
              size={28} 
              color={loading ? colors.textSecondary : colors.accent} 
            />
          </TouchableOpacity>
        </View>

        <ScrollView 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Nom du lieu */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>Nom *</Text>
            <TextInput
              style={[styles.input, { 
                backgroundColor: colors.card,
                color: colors.text,
                borderColor: colors.border 
              }]}
              placeholder="Ex: Maison, Travail..."
              placeholderTextColor={colors.textSecondary}
              value={name}
              onChangeText={setName}
              maxLength={50}
            />
          </View>

          {/* Adresse */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>Adresse *</Text>
            <View style={[styles.addressContainer, { 
              backgroundColor: colors.card,
              borderColor: colors.border 
            }]}>
              <TextInput
                style={[styles.addressInput, { color: colors.text }]}
                placeholder="Entrez l'adresse"
                placeholderTextColor={colors.textSecondary}
                value={address}
                onChangeText={setAddress}
                multiline
                numberOfLines={2}
              />
              <TouchableOpacity 
                style={[styles.locationButton, { backgroundColor: colors.accent + '20' }]}
                onPress={handleUseCurrentLocation}
                disabled={loading}
              >
                <Ionicons 
                  name={loading ? "refresh-outline" : "locate"} 
                  size={20} 
                  color={colors.accent} 
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Coordonnées */}
          <View style={styles.section}>
            <View style={styles.coordinatesHeader}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>
                Coordonnées (optionnel)
              </Text>
              {(latitude || longitude) && (
                <TouchableOpacity onPress={handleClearCoordinates}>
                  <Text style={[styles.clearText, { color: colors.error }]}>Effacer</Text>
                </TouchableOpacity>
              )}
            </View>
            <View style={styles.coordinatesRow}>
              <TextInput
                style={[styles.coordinateInput, { 
                  backgroundColor: colors.card,
                  color: colors.text,
                  borderColor: colors.border 
                }]}
                placeholder="Latitude"
                placeholderTextColor={colors.textSecondary}
                value={latitude}
                onChangeText={setLatitude}
                keyboardType="numeric"
              />
              <TextInput
                style={[styles.coordinateInput, { 
                  backgroundColor: colors.card,
                  color: colors.text,
                  borderColor: colors.border 
                }]}
                placeholder="Longitude"
                placeholderTextColor={colors.textSecondary}
                value={longitude}
                onChangeText={setLongitude}
                keyboardType="numeric"
              />
            </View>
          </View>

          {/* Icône */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>Icône</Text>
            <View style={styles.iconsContainer}>
              {iconOptions.map((icon) => (
                <TouchableOpacity
                  key={icon.id}
                  style={[
                    styles.iconButton,
                    { 
                      backgroundColor: selectedIcon === icon.id ? colors.accent + '20' : colors.card,
                      borderColor: selectedIcon === icon.id ? colors.accent : colors.border,
                      borderWidth: selectedIcon === icon.id ? 2 : 1,
                    }
                  ]}
                  onPress={() => setSelectedIcon(icon.id)}
                >
                  <Ionicons 
                    name={icon.icon as any} 
                    size={24} 
                    color={selectedIcon === icon.id ? colors.accent : colors.textSecondary} 
                  />
                  <Text style={[
                    styles.iconName,
                    { color: selectedIcon === icon.id ? colors.accent : colors.textSecondary }
                  ]}>
                    {icon.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Bouton de sauvegarde */}
          <TouchableOpacity 
            style={[styles.saveButton, { backgroundColor: colors.accent }]}
            onPress={handleSave}
            disabled={loading}
          >
            <Text style={styles.saveButtonText}>
              {loading ? 'Enregistrement...' : (editingPlace ? 'Modifier' : 'Ajouter')}
            </Text>
          </TouchableOpacity>

          {/* Bouton annuler */}
          <TouchableOpacity 
            style={[styles.cancelButton, { borderColor: colors.border }]}
            onPress={handleCancel}
            disabled={loading}
          >
            <Text style={[styles.cancelText, { color: colors.textSecondary }]}>
              Annuler
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginBottom: 8,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveHeaderButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 15,
  },
  addressContainer: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
    minHeight: 50,
  },
  addressInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    textAlignVertical: 'center',
  },
  locationButton: {
    width: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  coordinatesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  clearText: {
    fontSize: 12,
    fontWeight: '500',
  },
  coordinatesRow: {
    flexDirection: 'row',
    gap: 12,
  },
  coordinateInput: {
    flex: 1,
    height: 50,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 15,
  },
  iconsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  iconButton: {
    width: '23%',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  iconName: {
    fontSize: 11,
    marginTop: 4,
  },
  saveButton: {
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 12,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    marginBottom: 20,
  },
  cancelText: {
    fontSize: 16,
    fontWeight: '500',
  },
});