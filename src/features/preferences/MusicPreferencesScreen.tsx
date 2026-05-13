import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
  Alert,
  ScrollView,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Slider from '@react-native-community/slider';

interface Playlist {
  id: string;
  name: string;
  songs: number;
  icon: string;
}

interface Artist {
  id: string;
  name: string;
  genre: string;
  isFavorite: boolean;
}

export default function MusicPreferencesScreen({ navigation }: any) {
  const { colors, theme } = useTheme();
  const [volume, setVolume] = useState(50);
  const [selectedGenre, setSelectedGenre] = useState('pop');
  const [searchQuery, setSearchQuery] = useState('');
  const [favoriteArtists, setFavoriteArtists] = useState<Artist[]>([
    { id: '1', name: 'Saad Lamjarred', genre: 'Pop', isFavorite: true },
    { id: '2', name: 'Hatim Ammor', genre: 'Pop', isFavorite: true },
    { id: '3', name: 'Manal', genre: 'R&B', isFavorite: false },
    { id: '4', name: 'Douzi', genre: 'Chaabi', isFavorite: false },
    { id: '5', name: 'ElGrandeToto', genre: 'Rap', isFavorite: false },
    { id: '6', name: '7liwa', genre: 'Rap', isFavorite: false },
  ]);

  const genres = [
    { id: 'pop', name: 'Pop', icon: 'musical-notes', color: '#FF6B6B' },
    { id: 'rock', name: 'Rock', icon: 'guitar', color: '#4ECDC4' },
    { id: 'jazz', name: 'Jazz', icon: 'musical-note', color: '#FFE66D' },
    { id: 'classical', name: 'Classique', icon: 'piano', color: '#6C5CE7' },
    { id: 'rnb', name: 'R&B', icon: 'mic', color: '#A8E6CF' },
    { id: 'chaabi', name: 'Chaabi', icon: 'drum', color: '#FF8B94' },
    { id: 'rap', name: 'Rap', icon: 'mic', color: '#9C88FF' },
  ];

  const playlists: Playlist[] = [
    { id: '1', name: 'Top 50 Maroc', songs: 50, icon: 'trending-up' },
    { id: '2', name: 'Détente', songs: 30, icon: 'leaf' },
    { id: '3', name: 'Trajet travail', songs: 25, icon: 'briefcase' },
    { id: '4', name: 'Soirée', songs: 40, icon: 'moon' },
    { id: '5', name: 'Rap Marocain', songs: 35, icon: 'mic' },
  ];

  // FONCTIONS
  const handleSave = () => {
    Alert.alert(
      'Succès',
      'Préférences musicales enregistrées',
      [{ text: 'OK' }]
    );
  };

  const handleVolumeChange = (value: number) => {
    setVolume(Math.round(value));
  };

  const toggleFavorite = (artistId: string) => {
    setFavoriteArtists(artists =>
      artists.map(artist =>
        artist.id === artistId
          ? { ...artist, isFavorite: !artist.isFavorite }
          : artist
      )
    );
  };

  const handleGenrePress = (genreId: string) => {
    setSelectedGenre(genreId);
    // Simuler un retour haptique
  };

  const handlePlaylistPress = (playlist: Playlist) => {
    Alert.alert(
      playlist.name,
      `${playlist.songs} titres - Lecture en cours...`,
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Écouter', onPress: () => console.log('Lecture de', playlist.name) }
      ]
    );
  };

  const handleOptionPress = (option: string) => {
    Alert.alert(
      option,
      'Cette fonctionnalité sera bientôt disponible',
      [{ text: 'OK' }]
    );
  };

  const filteredArtists = favoriteArtists.filter(artist =>
    artist.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.primary }]}>Musique</Text>
        <TouchableOpacity onPress={handleSave} style={styles.saveButton}>
          <Ionicons name="checkmark-circle" size={28} color={colors.accent} />
        </TouchableOpacity>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Volume */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
              Volume
            </Text>
            <Text style={[styles.volumeValue, { color: colors.accent }]}>
              {volume}%
            </Text>
          </View>
          
          <View style={styles.volumeContainer}>
            <Ionicons name="volume-low" size={18} color={colors.textSecondary} />
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={100}
              value={volume}
              onValueChange={handleVolumeChange}
              minimumTrackTintColor={colors.accent}
              maximumTrackTintColor={colors.border}
              thumbTintColor={colors.accent}
            />
            <Ionicons name="volume-high" size={18} color={colors.textSecondary} />
          </View>
        </View>

        {/* Genres préférés */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            Genres préférés
          </Text>
          
          <View style={styles.genresContainer}>
            {genres.map((genre) => (
              <TouchableOpacity
                key={genre.id}
                style={[
                  styles.genreChip,
                  {
                    backgroundColor: selectedGenre === genre.id ? genre.color : colors.card,
                    borderColor: genre.color,
                  }
                ]}
                onPress={() => handleGenrePress(genre.id)}
                activeOpacity={0.7}
              >
                <Ionicons 
                  name={genre.icon as any} 
                  size={16} 
                  color={selectedGenre === genre.id ? 'white' : genre.color} 
                />
                <Text style={[
                  styles.genreChipText,
                  { color: selectedGenre === genre.id ? 'white' : colors.text }
                ]}>
                  {genre.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Playlists recommandées */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            Playlists
          </Text>
          
          <FlatList
            horizontal
            data={playlists}
            keyExtractor={(item) => item.id}
            showsHorizontalScrollIndicator={false}
            renderItem={({ item }) => (
              <TouchableOpacity 
                style={[styles.playlistCard, { 
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                }]}
                onPress={() => handlePlaylistPress(item)}
                activeOpacity={0.7}
              >
                <View style={[styles.playlistIcon, { backgroundColor: colors.accent + '20' }]}>
                  <Ionicons name={item.icon as any} size={24} color={colors.accent} />
                </View>
                <Text style={[styles.playlistName, { color: colors.text }]} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={[styles.playlistSongs, { color: colors.textSecondary }]}>
                  {item.songs} titres
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>

        {/* Artistes favoris */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            Artistes
          </Text>
          
          <View style={[styles.searchBar, { 
            backgroundColor: colors.card,
            borderColor: colors.border,
          }]}>
            <Ionicons name="search" size={18} color={colors.textSecondary} />
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              placeholder="Rechercher un artiste..."
              placeholderTextColor={colors.textSecondary}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
              </TouchableOpacity>
            )}
          </View>

          {filteredArtists.map((artist) => (
            <View key={artist.id} style={[styles.artistRow, { 
              backgroundColor: colors.card,
              borderColor: colors.border,
            }]}>
              <View style={styles.artistInfo}>
                <View style={[styles.artistAvatar, { backgroundColor: colors.accent + '20' }]}>
                  <Text style={[styles.artistInitial, { color: colors.accent }]}>
                    {artist.name.charAt(0)}
                  </Text>
                </View>
                <View>
                  <Text style={[styles.artistName, { color: colors.text }]}>
                    {artist.name}
                  </Text>
                  <Text style={[styles.artistGenre, { color: colors.textSecondary }]}>
                    {artist.genre}
                  </Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => toggleFavorite(artist.id)}>
                <Ionicons 
                  name={artist.isFavorite ? 'heart' : 'heart-outline'} 
                  size={22} 
                  color={artist.isFavorite ? colors.error : colors.textSecondary} 
                />
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* Options supplémentaires */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            Options
          </Text>
          
          <View style={[styles.optionsCard, { 
            backgroundColor: colors.card,
            borderColor: colors.border,
          }]}>
            <TouchableOpacity 
              style={styles.optionRow}
              onPress={() => handleOptionPress('Mode aléatoire')}
            >
              <Ionicons name="shuffle" size={20} color={colors.textSecondary} />
              <Text style={[styles.optionText, { color: colors.text }]}>
                Mode aléatoire
              </Text>
              <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
            </TouchableOpacity>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            <TouchableOpacity 
              style={styles.optionRow}
              onPress={() => handleOptionPress('Répéter')}
            >
              <Ionicons name="repeat" size={20} color={colors.textSecondary} />
              <Text style={[styles.optionText, { color: colors.text }]}>
                Répéter la playlist
              </Text>
              <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
            </TouchableOpacity>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            <TouchableOpacity 
              style={styles.optionRow}
              onPress={() => handleOptionPress('Mode hors-ligne')}
            >
              <Ionicons name="download" size={20} color={colors.textSecondary} />
              <Text style={[styles.optionText, { color: colors.text }]}>
                Mode hors-ligne
              </Text>
              <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Note d'information */}
        <View style={styles.noteContainer}>
          <Ionicons name="information-circle-outline" size={16} color={colors.textSecondary} />
          <Text style={[styles.noteText, { color: colors.textSecondary }]}>
            Ces préférences seront appliquées à vos prochains trajets
          </Text>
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
  saveButton: {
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
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  volumeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  slider: {
    flex: 1,
    height: 40,
  },
  volumeValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  genresContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  genreChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  genreChipText: {
    fontSize: 12,
    fontWeight: '500',
  },
  playlistCard: {
    width: 130,
    padding: 12,
    borderRadius: 10,
    marginRight: 10,
    alignItems: 'center',
    borderWidth: 1,
  },
  playlistIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  playlistName: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 2,
  },
  playlistSongs: {
    fontSize: 11,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    marginBottom: 16,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    marginRight: 8,
    fontSize: 14,
    padding: 6,
  },
  artistRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    borderRadius: 10,
    marginBottom: 6,
    borderWidth: 1,
  },
  artistInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  artistAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  artistInitial: {
    fontSize: 14,
    fontWeight: '600',
  },
  artistName: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 2,
  },
  artistGenre: {
    fontSize: 11,
  },
  optionsCard: {
    borderRadius: 10,
    padding: 6,
    borderWidth: 1,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 12,
  },
  optionText: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  divider: {
    height: 1,
    marginHorizontal: 12,
  },
  noteContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    marginBottom: 10,
    gap: 6,
  },
  noteText: {
    fontSize: 11,
    textAlign: 'center',
  },
});