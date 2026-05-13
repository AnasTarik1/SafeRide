import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Slider from '@react-native-community/slider';

interface Preferences {
  musicGenre: string;
  musicVolume: number;
  temperature: number;
  chatPreference: string;
  airConditioning: boolean;
  petFriendly: boolean;
  smokingAllowed: boolean;
  wheelchairAccess: boolean;
}

interface MusicGenre {
  id: string;
  label: string;
  icon: string;
}

interface ChatOption {
  id: string;
  label: string;
  icon: string;
  description: string;
}

export default function RidePreferencesScreen({ navigation }: any) {
  const { colors, theme } = useTheme();
  const [preferences, setPreferences] = useState<Preferences>({
    musicGenre: 'pop',
    musicVolume: 50,
    temperature: 22,
    chatPreference: 'normal',
    airConditioning: true,
    petFriendly: false,
    smokingAllowed: false,
    wheelchairAccess: false,
  });

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      const saved = await AsyncStorage.getItem('ridePreferences');
      if (saved) {
        setPreferences(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Error loading preferences:', error);
    }
  };

  const savePreferences = async () => {
    try {
      await AsyncStorage.setItem('ridePreferences', JSON.stringify(preferences));
      Alert.alert('Succès', 'Préférences enregistrées');
    } catch (error) {
      console.error('Error saving preferences:', error);
      Alert.alert('Erreur', 'Impossible de sauvegarder les préférences');
    }
  };

  const resetPreferences = () => {
    Alert.alert(
      'Réinitialiser',
      'Voulez-vous réinitialiser toutes les préférences ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Réinitialiser',
          style: 'destructive',
          onPress: () => {
            setPreferences({
              musicGenre: 'pop',
              musicVolume: 50,
              temperature: 22,
              chatPreference: 'normal',
              airConditioning: true,
              petFriendly: false,
              smokingAllowed: false,
              wheelchairAccess: false,
            });
            Alert.alert('Succès', 'Préférences réinitialisées');
          },
        },
      ]
    );
  };

  const musicGenres: MusicGenre[] = [
    { id: 'pop', label: 'Pop', icon: 'musical-notes' },
    { id: 'rock', label: 'Rock', icon: 'guitar' },
    { id: 'jazz', label: 'Jazz', icon: 'musical-note' },
    { id: 'classical', label: 'Classique', icon: 'piano' },
    { id: 'rnb', label: 'R&B', icon: 'mic' },
    { id: 'none', label: 'Pas de musique', icon: 'volume-mute' },
  ];

  const chatOptions: ChatOption[] = [
    { id: 'chatty', label: 'Bavard', icon: 'chatbubbles', description: "J'aime discuter" },
    { id: 'normal', label: 'Normal', icon: 'people', description: 'Ça dépend' },
    { id: 'silent', label: 'Silencieux', icon: 'hand-left', description: 'Je préfère le calme' },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.primary }]}>Préférences</Text>
        <TouchableOpacity onPress={resetPreferences} style={styles.resetButton}>
          <Ionicons name="refresh-outline" size={24} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Musique */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            Musique
          </Text>
          
          <View style={styles.genresContainer}>
            {musicGenres.map((genre) => (
              <TouchableOpacity
                key={genre.id}
                style={[
                  styles.genreButton,
                  { 
                    backgroundColor: preferences.musicGenre === genre.id ? colors.accent + '20' : colors.card,
                    borderColor: preferences.musicGenre === genre.id ? colors.accent : colors.border,
                    borderWidth: 1,
                  }
                ]}
                onPress={() => setPreferences({ ...preferences, musicGenre: genre.id })}
                activeOpacity={0.7}
              >
                <Ionicons 
                  name={genre.icon as any} 
                  size={22} 
                  color={preferences.musicGenre === genre.id ? colors.accent : colors.textSecondary} 
                />
                <Text style={[
                  styles.genreText,
                  { color: preferences.musicGenre === genre.id ? colors.accent : colors.textSecondary }
                ]}>
                  {genre.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {preferences.musicGenre !== 'none' && (
            <View style={styles.volumeContainer}>
              <View style={styles.volumeHeader}>
                <Text style={[styles.volumeLabel, { color: colors.text }]}>
                  Volume
                </Text>
                <Text style={[styles.volumeValue, { color: colors.accent }]}>
                  {preferences.musicVolume}%
                </Text>
              </View>
              <View style={styles.sliderContainer}>
                <Ionicons name="volume-low" size={18} color={colors.textSecondary} />
                <Slider
                  style={styles.slider}
                  minimumValue={0}
                  maximumValue={100}
                  value={preferences.musicVolume}
                  onValueChange={(value) => setPreferences({ ...preferences, musicVolume: Math.round(value) })}
                  minimumTrackTintColor={colors.accent}
                  maximumTrackTintColor={colors.border}
                  thumbTintColor={colors.accent}
                />
                <Ionicons name="volume-high" size={18} color={colors.textSecondary} />
              </View>
            </View>
          )}
        </View>

        {/* Température */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            Température
          </Text>
          
          <View style={styles.tempContainer}>
            <TouchableOpacity 
              style={[styles.tempButton, { borderColor: colors.border }]}
              onPress={() => setPreferences({ 
                ...preferences, 
                temperature: Math.max(16, preferences.temperature - 1) 
              })}
            >
              <Ionicons name="remove" size={22} color={colors.text} />
            </TouchableOpacity>
            
            <View style={styles.tempDisplay}>
              <Text style={[styles.tempValue, { color: colors.primary }]}>
                {preferences.temperature}°
              </Text>
              <Text style={[styles.tempUnit, { color: colors.textSecondary }]}>
                Celsius
              </Text>
            </View>
            
            <TouchableOpacity 
              style={[styles.tempButton, { borderColor: colors.border }]}
              onPress={() => setPreferences({ 
                ...preferences, 
                temperature: Math.min(28, preferences.temperature + 1) 
              })}
            >
              <Ionicons name="add" size={22} color={colors.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.acRow}>
            <Text style={[styles.acText, { color: colors.text }]}>
              Climatisation
            </Text>
            <Switch
              value={preferences.airConditioning}
              onValueChange={(value) => setPreferences({ ...preferences, airConditioning: value })}
              trackColor={{ false: colors.border, true: colors.accent }}
              thumbColor={colors.background}
            />
          </View>
        </View>

        {/* Discussion */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            Discussion
          </Text>
          
          <View style={styles.chatContainer}>
            {chatOptions.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.chatButton,
                  { 
                    backgroundColor: preferences.chatPreference === option.id ? colors.accent + '20' : colors.card,
                    borderColor: preferences.chatPreference === option.id ? colors.accent : colors.border,
                    borderWidth: 1,
                  }
                ]}
                onPress={() => setPreferences({ ...preferences, chatPreference: option.id })}
                activeOpacity={0.7}
              >
                <Ionicons 
                  name={option.icon as any} 
                  size={22} 
                  color={preferences.chatPreference === option.id ? colors.accent : colors.textSecondary} 
                />
                <View style={styles.chatTextContainer}>
                  <Text style={[
                    styles.chatName,
                    { color: preferences.chatPreference === option.id ? colors.accent : colors.text }
                  ]}>
                    {option.label}
                  </Text>
                  <Text style={[styles.chatDesc, { color: colors.textSecondary }]}>
                    {option.description}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Autres préférences */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            Options
          </Text>
          
          <View style={[styles.optionsCard, { 
            backgroundColor: colors.card,
            borderColor: colors.border,
          }]}>
            <View style={styles.optionRow}>
              <View style={styles.optionLeft}>
                <Ionicons name="paw-outline" size={20} color={colors.textSecondary} />
                <Text style={[styles.optionText, { color: colors.text }]}>
                  Animaux acceptés
                </Text>
              </View>
              <Switch
                value={preferences.petFriendly}
                onValueChange={(value) => setPreferences({ ...preferences, petFriendly: value })}
                trackColor={{ false: colors.border, true: colors.accent }}
                thumbColor={colors.background}
              />
            </View>

            <View style={[styles.optionDivider, { backgroundColor: colors.border }]} />

            <View style={styles.optionRow}>
              <View style={styles.optionLeft}>
                <Ionicons name="leaf-outline" size={20} color={colors.textSecondary} />
                <Text style={[styles.optionText, { color: colors.text }]}>
                  Non-fumeur
                </Text>
              </View>
              <Switch
                value={!preferences.smokingAllowed}
                onValueChange={(value) => setPreferences({ ...preferences, smokingAllowed: !value })}
                trackColor={{ false: colors.border, true: colors.accent }}
                thumbColor={colors.background}
              />
            </View>

            <View style={[styles.optionDivider, { backgroundColor: colors.border }]} />

            <View style={styles.optionRow}>
              <View style={styles.optionLeft}>
                <Ionicons name="accessibility-outline" size={20} color={colors.textSecondary} />
                <Text style={[styles.optionText, { color: colors.text }]}>
                  Accès handicapé
                </Text>
              </View>
              <Switch
                value={preferences.wheelchairAccess}
                onValueChange={(value) => setPreferences({ ...preferences, wheelchairAccess: value })}
                trackColor={{ false: colors.border, true: colors.accent }}
                thumbColor={colors.background}
              />
            </View>
          </View>
        </View>

        {/* Note d'information */}
        <View style={styles.noteContainer}>
          <Ionicons name="information-circle-outline" size={14} color={colors.textSecondary} />
          <Text style={[styles.noteText, { color: colors.textSecondary }]}>
            Ces préférences seront communiquées à vos chauffeurs
          </Text>
        </View>

        {/* Boutons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={[styles.saveButton, { backgroundColor: colors.accent }]}
            onPress={savePreferences}
            activeOpacity={0.8}
          >
            <Text style={styles.saveButtonText}>Enregistrer</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.cancelButton, { borderColor: colors.border }]}
            onPress={() => navigation.goBack()}
          >
            <Text style={[styles.cancelButtonText, { color: colors.textSecondary }]}>
              Annuler
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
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
  resetButton: {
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
  sectionTitle: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  genresContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  genreButton: {
    width: '31%',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
  },
  genreText: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: '500',
  },
  volumeContainer: {
    marginTop: 8,
  },
  volumeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  volumeLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  volumeValue: {
    fontSize: 13,
    fontWeight: '600',
  },
  sliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  slider: {
    flex: 1,
    height: 40,
  },
  tempContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 16,
  },
  tempButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  tempDisplay: {
    alignItems: 'center',
    minWidth: 80,
  },
  tempValue: {
    fontSize: 32,
    fontWeight: '600',
  },
  tempUnit: {
    fontSize: 12,
    marginTop: 2,
  },
  acRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  acText: {
    fontSize: 14,
    fontWeight: '500',
  },
  chatContainer: {
    gap: 10,
  },
  chatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 10,
    gap: 12,
    borderWidth: 1,
  },
  chatTextContainer: {
    flex: 1,
  },
  chatName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  chatDesc: {
    fontSize: 12,
  },
  optionsCard: {
    borderRadius: 10,
    padding: 6,
    borderWidth: 1,
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  optionText: {
    fontSize: 14,
    fontWeight: '500',
  },
  optionDivider: {
    height: 1,
    marginHorizontal: 12,
  },
  noteContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    marginBottom: 20,
    gap: 6,
  },
  noteText: {
    fontSize: 11,
    textAlign: 'center',
  },
  buttonContainer: {
    gap: 12,
    marginTop: 8,
    marginBottom: 20,
  },
  saveButton: {
    height: 52,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '600',
  },
  cancelButton: {
    height: 52,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '500',
  },
});