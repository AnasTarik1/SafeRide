import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
  TextInput,
  SafeAreaView,
  StatusBar,
  RefreshControl,
   Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

interface FavoritePlace {
  id: string;
  name: string;
  address: string;
  icon: string;
  latitude: number;
  longitude: number;
  isHome?: boolean;
  isWork?: boolean;
}

type IconName = 
  | 'home'
  | 'briefcase'
  | 'fitness'
  | 'heart'
  | 'cart'
  | 'restaurant'
  | 'airplane'
  | 'school'
  | 'location'
  | 'star';

export default function FavoritePlacesScreen({ navigation }: any) {
  const { colors, theme } = useTheme();
  const [favorites, setFavorites] = useState<FavoritePlace[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState<string | null>(null);

  // Charger les favoris
  const loadFavorites = async () => {
    try {
      const saved = await AsyncStorage.getItem('favoritePlaces');
      if (saved) {
        setFavorites(JSON.parse(saved));
      } else {
        // Données de démonstration
        const demoFavorites: FavoritePlace[] = [
          {
            id: '1',
            name: 'Maison',
            address: '123 Rue de la Mer, Casablanca',
            icon: 'home',
            latitude: 33.5731,
            longitude: -7.5898,
            isHome: true,
          },
          {
            id: '2',
            name: 'Travail',
            address: '456 Boulevard Mohammed V, Casablanca',
            icon: 'briefcase',
            latitude: 33.5898,
            longitude: -7.6031,
            isWork: true,
          },
          {
            id: '3',
            name: 'Gym',
            address: '789 Avenue des FAR, Casablanca',
            icon: 'fitness',
            latitude: 33.5812,
            longitude: -7.6189,
          },
          {
            id: '4',
            name: 'Morocco Mall',
            address: 'Route de l\'Oasis, Casablanca',
            icon: 'cart',
            latitude: 33.5599,
            longitude: -7.6922,
          },
        ];
        setFavorites(demoFavorites);
      }
    } catch (error) {
      console.error('Error loading favorites:', error);
      Alert.alert('Erreur', 'Impossible de charger les favoris');
    }
  };

  // Recharger quand l'écran est focus
  useFocusEffect(
    useCallback(() => {
      loadFavorites();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadFavorites();
    setRefreshing(false);
  };

  const saveFavorites = async (updatedFavorites: FavoritePlace[]) => {
    try {
      await AsyncStorage.setItem('favoritePlaces', JSON.stringify(updatedFavorites));
      setFavorites(updatedFavorites);
    } catch (error) {
      console.error('Error saving favorites:', error);
      Alert.alert('Erreur', 'Impossible de sauvegarder les modifications');
    }
  };

  const handleDeleteFavorite = (id: string) => {
    Alert.alert(
      'Supprimer',
      'Voulez-vous supprimer ce lieu favori ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            const updated = favorites.filter(f => f.id !== id);
            await saveFavorites(updated);
            Alert.alert('Succès', 'Lieu supprimé');
          },
        },
      ]
    );
  };

  const handleSetAsHome = async (place: FavoritePlace) => {
    const updated = favorites.map(f => ({
      ...f,
      isHome: f.id === place.id ? true : false,
      isWork: f.id === place.id ? false : f.isWork,
    }));
    await saveFavorites(updated);
    Alert.alert('Succès', `${place.name} défini comme domicile`);
  };

  const handleSetAsWork = async (place: FavoritePlace) => {
    const updated = favorites.map(f => ({
      ...f,
      isWork: f.id === place.id ? true : false,
      isHome: f.id === place.id ? false : f.isHome,
    }));
    await saveFavorites(updated);
    Alert.alert('Succès', `${place.name} défini comme travail`);
  };

  const handleSelectPlace = (place: FavoritePlace) => {
    navigation.navigate('HomeMap', { destination: place });
  };

  const handleLongPress = (place: FavoritePlace) => {
    setSelectedPlace(place.id);
    Alert.alert(
      'Options',
      `Que faire avec ${place.name} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Utiliser comme départ', onPress: () => handleSelectPlace(place) },
        { text: 'Modifier', onPress: () => navigation.navigate('AddFavorite', { place }) },
        { text: 'Supprimer', onPress: () => handleDeleteFavorite(place.id), style: 'destructive' },
      ]
    );
  };

  const getIconName = (place: FavoritePlace): IconName => {
    if (place.isHome) return 'home';
    if (place.isWork) return 'briefcase';
    
    const icon = place.icon as IconName;
    const validIcons: IconName[] = ['home', 'briefcase', 'fitness', 'heart', 'cart', 'restaurant', 'airplane', 'school', 'location', 'star'];
    
    return validIcons.includes(icon) ? icon : 'star';
  };

  const clearSearch = () => {
    setSearchQuery('');
  };

  const filteredFavorites = favorites.filter(place =>
    place.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    place.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.primary }]}>Favoris</Text>
        <TouchableOpacity 
          onPress={() => navigation.navigate('AddFavorite')} 
          style={styles.addButton}
        >
          <Ionicons name="add" size={28} color={colors.accent} />
        </TouchableOpacity>
      </View>

      {/* Barre de recherche */}
      <View style={[styles.searchContainer, { borderColor: colors.border }]}>
        <Ionicons name="search" size={20} color={colors.textSecondary} />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder="Rechercher un lieu..."
          placeholderTextColor={colors.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={clearSearch}>
            <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Statistiques */}
      <View style={styles.statsContainer}>
        <View style={[styles.statBadge, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="heart" size={14} color={colors.accent} />
          <Text style={[styles.statText, { color: colors.textSecondary }]}>
            {favorites.length} lieux
          </Text>
        </View>
        {favorites.some(f => f.isHome) && (
          <View style={[styles.statBadge, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="home" size={14} color={colors.accent} />
            <Text style={[styles.statText, { color: colors.textSecondary }]}>Domicile</Text>
          </View>
        )}
        {favorites.some(f => f.isWork) && (
          <View style={[styles.statBadge, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="briefcase" size={14} color={colors.accent} />
            <Text style={[styles.statText, { color: colors.textSecondary }]}>Travail</Text>
          </View>
        )}
      </View>

      {/* Liste des favoris */}
      <FlatList
        data={filteredFavorites}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.favoriteCard, { 
              backgroundColor: colors.card,
              borderColor: selectedPlace === item.id ? colors.accent : colors.border,
              borderWidth: selectedPlace === item.id ? 2 : 1,
            }]}
            onPress={() => handleSelectPlace(item)}
            onLongPress={() => handleLongPress(item)}
            delayLongPress={500}
          >
            <View style={[styles.iconContainer, { backgroundColor: colors.accent + '20' }]}>
              <Ionicons 
                name={getIconName(item)} 
                size={24} 
                color={colors.accent} 
              />
            </View>
            
            <View style={styles.placeInfo}>
              <View style={styles.placeHeader}>
                <Text style={[styles.placeName, { color: colors.text }]} numberOfLines={1}>
                  {item.name}
                </Text>
                {item.isHome && (
                  <View style={[styles.tag, { backgroundColor: colors.accent + '20' }]}>
                    <Text style={[styles.tagText, { color: colors.accent }]}>Domicile</Text>
                  </View>
                )}
                {item.isWork && !item.isHome && (
                  <View style={[styles.tag, { backgroundColor: colors.accent + '20' }]}>
                    <Text style={[styles.tagText, { color: colors.accent }]}>Travail</Text>
                  </View>
                )}
              </View>
              <Text style={[styles.placeAddress, { color: colors.textSecondary }]} numberOfLines={2}>
                {item.address}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.moreButton}
              onPress={() => handleLongPress(item)}
            >
              <Ionicons name="ellipsis-vertical" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.card }]}>
              <Ionicons name="heart-outline" size={48} color={colors.textSecondary} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              Aucun favori
            </Text>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Ajoutez vos lieux préférés pour y accéder rapidement
            </Text>
            <TouchableOpacity 
              style={[styles.emptyButton, { backgroundColor: colors.accent }]}
              onPress={() => navigation.navigate('AddFavorite')}
            >
              <Text style={styles.emptyButtonText}>Ajouter un lieu</Text>
            </TouchableOpacity>
          </View>
        }
        ListFooterComponent={favorites.length > 0 ? <View style={{ height: 20 }} /> : null}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  addButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 12,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
    fontSize: 15,
    padding: 0,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 16,
    gap: 8,
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
    borderWidth: 1,
    gap: 4,
  },
  statText: {
    fontSize: 11,
    fontWeight: '500',
  },
  favoriteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 10,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  placeInfo: {
    flex: 1,
  },
  placeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 8,
  },
  placeName: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '600',
  },
  placeAddress: {
    fontSize: 13,
    lineHeight: 18,
  },
  moreButton: {
    padding: 8,
    marginLeft: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  emptyIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  emptyButton: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 25,
  },
  emptyButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});