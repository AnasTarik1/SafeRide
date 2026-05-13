import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  TextInput,
  SafeAreaView,
  StatusBar,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Calendar } from 'react-native-calendars';

interface ScheduledRide {
  id: string;
  pickup: string;
  destination: string;
  date: string;
  time: string;
  recurring: 'none' | 'daily' | 'weekly' | 'monthly';
  passengers: number;
  notes: string;
}

export default function ScheduleRideScreen({ navigation }: any) {
  const { colors, theme } = useTheme();
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState(new Date());
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [recurring, setRecurring] = useState<'none' | 'daily' | 'weekly' | 'monthly'>('none');
  const [passengers, setPassengers] = useState('1');
  const [notes, setNotes] = useState('');
  const [pickup, setPickup] = useState('');
  const [destination, setDestination] = useState('');
  const [showPickupSearch, setShowPickupSearch] = useState(false);
  const [showDestinationSearch, setShowDestinationSearch] = useState(false);
  const [pickupSearchText, setPickupSearchText] = useState('');
  const [destinationSearchText, setDestinationSearchText] = useState('');

  const recentPlaces = [
    { id: '1', name: 'Maison', address: '123 Rue de la Mer, Casablanca' },
    { id: '2', name: 'Travail', address: '456 Boulevard Mohammed V, Casablanca' },
    { id: '3', name: 'Gym', address: '789 Avenue des FAR, Casablanca' },
    { id: '4', name: 'Aéroport', address: 'Aéroport Mohammed V, Casablanca' },
    { id: '5', name: 'Morocco Mall', address: 'Route de l\'Oasis, Casablanca' },
  ];

  const favoritePlaces = [
    { id: '1', name: 'Maison', address: '123 Rue de la Mer, Casablanca', icon: 'home' },
    { id: '2', name: 'Travail', address: '456 Boulevard Mohammed V, Casablanca', icon: 'briefcase' },
  ];

  // FONCTIONS
  const validateForm = () => {
    if (!selectedDate) {
      Alert.alert('Erreur', 'Veuillez sélectionner une date');
      return false;
    }
    if (!pickup) {
      Alert.alert('Erreur', 'Veuillez indiquer le lieu de départ');
      return false;
    }
    if (!destination) {
      Alert.alert('Erreur', 'Veuillez indiquer la destination');
      return false;
    }
    return true;
  };

  const handleSchedule = () => {
    if (!validateForm()) return;

    const scheduledRide: ScheduledRide = {
      id: Date.now().toString(),
      pickup,
      destination,
      date: selectedDate,
      time: selectedTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      recurring,
      passengers: parseInt(passengers) || 1,
      notes,
    };

    Alert.alert(
      'Succès',
      'Trajet planifié avec succès',
      [
        {
          text: 'OK',
          onPress: () => navigation.navigate('UpcomingRides', { newRide: scheduledRide })
        }
      ]
    );
  };

  const handleCancel = () => {
    Alert.alert(
      'Annuler',
      'Voulez-vous vraiment annuler la planification ?',
      [
        { text: 'Non', style: 'cancel' },
        { text: 'Oui', onPress: () => navigation.goBack() }
      ]
    );
  };

  const handleSelectRecentPlace = (place: typeof recentPlaces[0], type: 'pickup' | 'destination') => {
    if (type === 'pickup') {
      setPickup(place.address);
      setShowPickupSearch(false);
    } else {
      setDestination(place.address);
      setShowDestinationSearch(false);
    }
  };

  const handleUseCurrentLocation = (type: 'pickup' | 'destination') => {
    if (type === 'pickup') {
      setPickup('Ma position actuelle');
      setShowPickupSearch(false);
    } else {
      setDestination('Ma position actuelle');
      setShowDestinationSearch(false);
    }
  };

  const clearField = (type: 'pickup' | 'destination') => {
    if (type === 'pickup') {
      setPickup('');
    } else {
      setDestination('');
    }
  };

  const markedDates: any = {};
  if (selectedDate) {
    markedDates[selectedDate] = {
      selected: true,
      selectedColor: colors.accent,
    };
  }

  // Filtrer les lieux récents pour la recherche
  const filteredPickupPlaces = recentPlaces.filter(place =>
    place.name.toLowerCase().includes(pickupSearchText.toLowerCase()) ||
    place.address.toLowerCase().includes(pickupSearchText.toLowerCase())
  );

  const filteredDestinationPlaces = recentPlaces.filter(place =>
    place.name.toLowerCase().includes(destinationSearchText.toLowerCase()) ||
    place.address.toLowerCase().includes(destinationSearchText.toLowerCase())
  );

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
          <Text style={[styles.title, { color: colors.primary }]}>Planifier</Text>
          <TouchableOpacity onPress={handleSchedule} style={styles.confirmHeaderButton}>
            <Ionicons name="checkmark-circle" size={28} color={colors.accent} />
          </TouchableOpacity>
        </View>

        <ScrollView 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Adresses */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
              Adresses
            </Text>

            {/* Point de départ */}
            <View style={[styles.addressCard, { borderColor: colors.border }]}>
              <View style={styles.addressLeft}>
                <View style={[styles.dot, { backgroundColor: colors.accent }]} />
                <View style={styles.addressInfo}>
                  <Text style={[styles.addressLabel, { color: colors.textSecondary }]}>
                    DÉPART
                  </Text>
                  {pickup ? (
                    <View style={styles.addressRow}>
                      <Text style={[styles.addressText, { color: colors.primary }]} numberOfLines={1}>
                        {pickup}
                      </Text>
                      <TouchableOpacity onPress={() => clearField('pickup')}>
                        <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <TouchableOpacity onPress={() => setShowPickupSearch(true)}>
                      <Text style={[styles.addressPlaceholder, { color: colors.textSecondary }]}>
                        Choisir un lieu de départ
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
              {!pickup && (
                <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
              )}
            </View>

            {/* Destination */}
            <View style={[styles.addressCard, { borderColor: colors.border }]}>
              <View style={styles.addressLeft}>
                <View style={[styles.dot, { backgroundColor: colors.error }]} />
                <View style={styles.addressInfo}>
                  <Text style={[styles.addressLabel, { color: colors.textSecondary }]}>
                    DESTINATION
                  </Text>
                  {destination ? (
                    <View style={styles.addressRow}>
                      <Text style={[styles.addressText, { color: colors.primary }]} numberOfLines={1}>
                        {destination}
                      </Text>
                      <TouchableOpacity onPress={() => clearField('destination')}>
                        <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <TouchableOpacity onPress={() => setShowDestinationSearch(true)}>
                      <Text style={[styles.addressPlaceholder, { color: colors.textSecondary }]}>
                        Choisir une destination
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
              {!destination && (
                <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
              )}
            </View>

            {/* Lieux favoris */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.favoritesContainer}>
              {favoritePlaces.map((place) => (
                <TouchableOpacity
                  key={place.id}
                  style={[styles.favoriteChip, { borderColor: colors.border }]}
                  onPress={() => {
                    setPickup(place.address);
                  }}
                >
                  <Ionicons name={place.icon as any} size={16} color={colors.accent} />
                  <Text style={[styles.favoriteText, { color: colors.text }]}>
                    {place.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Date */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
              Date
            </Text>
            
            <Calendar
              onDayPress={(day) => setSelectedDate(day.dateString)}
              markedDates={markedDates}
              theme={{
                backgroundColor: 'transparent',
                calendarBackground: 'transparent',
                textSectionTitleColor: colors.textSecondary,
                selectedDayBackgroundColor: colors.accent,
                todayTextColor: colors.accent,
                dayTextColor: colors.primary,
                textDisabledColor: colors.border,
                monthTextColor: colors.primary,
                arrowColor: colors.accent,
              }}
              minDate={new Date().toISOString().split('T')[0]}
              style={styles.calendar}
            />
          </View>

          {/* Heure et récurrence */}
          <View style={styles.rowSection}>
            <View style={[styles.halfSection, { marginRight: 8 }]}>
              <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                Heure
              </Text>
              
              <TouchableOpacity 
                style={[styles.timeButton, { borderColor: colors.border }]}
                onPress={() => setShowTimePicker(true)}
              >
                <Ionicons name="time-outline" size={20} color={colors.accent} />
                <Text style={[styles.timeText, { color: colors.primary }]}>
                  {selectedTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={[styles.halfSection, { marginLeft: 8 }]}>
              <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                Récurrence
              </Text>
              
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {['none', 'daily', 'weekly', 'monthly'].map((option) => (
                  <TouchableOpacity
                    key={option}
                    style={[
                      styles.recurringChip,
                      {
                        backgroundColor: recurring === option ? colors.accent : 'transparent',
                        borderColor: colors.border,
                      }
                    ]}
                    onPress={() => setRecurring(option as any)}
                  >
                    <Text style={[
                      styles.recurringChipText,
                      { color: recurring === option ? 'white' : colors.textSecondary }
                    ]}>
                      {option === 'none' ? 'Une fois' : 
                       option === 'daily' ? 'Jour' :
                       option === 'weekly' ? 'Sem' : 'Mois'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>

          {/* Passagers et notes */}
          <View style={styles.rowSection}>
            <View style={[styles.halfSection, { marginRight: 8 }]}>
              <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                Passagers
              </Text>
              
              <View style={[styles.passengersContainer, { borderColor: colors.border }]}>
                <TouchableOpacity 
                  onPress={() => setPassengers(Math.max(1, parseInt(passengers) - 1).toString())}
                  style={styles.passengerButton}
                >
                  <Ionicons name="remove" size={20} color={colors.textSecondary} />
                </TouchableOpacity>
                
                <Text style={[styles.passengerCount, { color: colors.primary }]}>
                  {passengers}
                </Text>
                
                <TouchableOpacity 
                  onPress={() => setPassengers(Math.min(4, parseInt(passengers) + 1).toString())}
                  style={styles.passengerButton}
                >
                  <Ionicons name="add" size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={[styles.halfSection, { marginLeft: 8 }]}>
              <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                Notes
              </Text>
              
              <TouchableOpacity 
                style={[styles.notesButton, { borderColor: colors.border }]}
                onPress={() => {/* Ouvrir modal notes */}}
              >
                <Ionicons name="document-text-outline" size={20} color={colors.textSecondary} />
                <Text style={[styles.notesButtonText, { color: colors.textSecondary }]}>
                  {notes ? 'Note ajoutée' : 'Ajouter'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Bouton de confirmation */}
          <TouchableOpacity 
            style={[styles.confirmButton, { backgroundColor: colors.accent }]}
            onPress={handleSchedule}
          >
            <Text style={styles.confirmButtonText}>Confirmer la planification</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Modal recherche départ */}
      {showPickupSearch && (
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.background }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.primary }]}>
                Lieu de départ
              </Text>
              <TouchableOpacity onPress={() => setShowPickupSearch(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={[styles.modalInput, { 
                backgroundColor: colors.card,
                color: colors.text,
                borderColor: colors.border 
              }]}
              placeholder="Rechercher une adresse..."
              placeholderTextColor={colors.textSecondary}
              value={pickupSearchText}
              onChangeText={setPickupSearchText}
              autoFocus
            />

            <TouchableOpacity 
              style={[styles.modalLocationButton, { borderColor: colors.border }]}
              onPress={() => handleUseCurrentLocation('pickup')}
            >
              <Ionicons name="locate" size={20} color={colors.accent} />
              <Text style={[styles.modalLocationText, { color: colors.primary }]}>
                Utiliser ma position
              </Text>
            </TouchableOpacity>

            <Text style={[styles.modalSectionTitle, { color: colors.textSecondary }]}>
              Récents
            </Text>

            <ScrollView style={styles.modalList}>
              {filteredPickupPlaces.map((place) => (
                <TouchableOpacity
                  key={place.id}
                  style={[styles.modalItem, { borderBottomColor: colors.border }]}
                  onPress={() => handleSelectRecentPlace(place, 'pickup')}
                >
                  <Ionicons name="time-outline" size={18} color={colors.textSecondary} />
                  <View style={styles.modalItemText}>
                    <Text style={[styles.modalItemName, { color: colors.primary }]}>
                      {place.name}
                    </Text>
                    <Text style={[styles.modalItemAddress, { color: colors.textSecondary }]}>
                      {place.address}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      )}

      {/* Modal recherche destination */}
      {showDestinationSearch && (
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.background }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.primary }]}>
                Destination
              </Text>
              <TouchableOpacity onPress={() => setShowDestinationSearch(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={[styles.modalInput, { 
                backgroundColor: colors.card,
                color: colors.text,
                borderColor: colors.border 
              }]}
              placeholder="Rechercher une adresse..."
              placeholderTextColor={colors.textSecondary}
              value={destinationSearchText}
              onChangeText={setDestinationSearchText}
              autoFocus
            />

            <Text style={[styles.modalSectionTitle, { color: colors.textSecondary }]}>
              Récents
            </Text>

            <ScrollView style={styles.modalList}>
              {filteredDestinationPlaces.map((place) => (
                <TouchableOpacity
                  key={place.id}
                  style={[styles.modalItem, { borderBottomColor: colors.border }]}
                  onPress={() => handleSelectRecentPlace(place, 'destination')}
                >
                  <Ionicons name="time-outline" size={18} color={colors.textSecondary} />
                  <View style={styles.modalItemText}>
                    <Text style={[styles.modalItemName, { color: colors.primary }]}>
                      {place.name}
                    </Text>
                    <Text style={[styles.modalItemAddress, { color: colors.textSecondary }]}>
                      {place.address}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      )}

      {showTimePicker && (
        <DateTimePicker
          value={selectedTime}
          mode="time"
          onChange={(event, date) => {
            setShowTimePicker(false);
            if (date) setSelectedTime(date);
          }}
        />
      )}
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
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmHeaderButton: {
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
  rowSection: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  halfSection: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  addressCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  addressLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  addressInfo: {
    flex: 1,
  },
  addressLabel: {
    fontSize: 10,
    marginBottom: 2,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addressText: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  addressPlaceholder: {
    fontSize: 14,
  },
  favoritesContainer: {
    flexDirection: 'row',
    marginTop: 12,
  },
  favoriteChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    marginRight: 8,
    gap: 6,
  },
  favoriteText: {
    fontSize: 12,
  },
  calendar: {
    marginBottom: 8,
  },
  timeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
  },
  timeText: {
    fontSize: 14,
    fontWeight: '500',
  },
  recurringChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    marginRight: 8,
  },
  recurringChipText: {
    fontSize: 12,
    fontWeight: '500',
  },
  passengersContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 8,
    padding: 4,
  },
  passengerButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  passengerCount: {
    fontSize: 16,
    fontWeight: '600',
    minWidth: 30,
    textAlign: 'center',
  },
  notesButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
  },
  notesButtonText: {
    fontSize: 14,
  },
  confirmButton: {
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  confirmButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  modalInput: {
    height: 50,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 15,
    marginBottom: 16,
  },
  modalLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
    marginBottom: 20,
  },
  modalLocationText: {
    fontSize: 14,
    fontWeight: '500',
  },
  modalSectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  modalList: {
    maxHeight: 300,
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  modalItemText: {
    flex: 1,
  },
  modalItemName: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 2,
  },
  modalItemAddress: {
    fontSize: 12,
  },
});