import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
  SafeAreaView,
  StatusBar,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

interface ScheduledRide {
  id: string;
  pickup: string;
  destination: string;
  date: string;
  time: string;
  recurring: 'none' | 'daily' | 'weekly' | 'monthly';
  passengers: number;
  notes?: string;
}

export default function UpcomingRidesScreen({ navigation, route }: any) {
  const { colors, theme } = useTheme();
  const [rides, setRides] = useState<ScheduledRide[]>([]);
  const [filter, setFilter] = useState<'upcoming' | 'past' | 'cancelled'>('upcoming');
  const [refreshing, setRefreshing] = useState(false);
  const [selectedRide, setSelectedRide] = useState<string | null>(null);

  // Charger les trajets
  const loadRides = async () => {
    try {
      const saved = await AsyncStorage.getItem('scheduledRides');
      if (saved) {
        setRides(JSON.parse(saved));
      } else {
        // Données de démonstration
        const demoRides: ScheduledRide[] = [
          {
            id: '1',
            pickup: 'Ma position',
            destination: 'Morocco Mall',
            date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
            time: '09:30',
            recurring: 'none',
            passengers: 2,
          },
          {
            id: '2',
            pickup: 'Ma position',
            destination: 'Aéroport CMN',
            date: new Date(Date.now() + 172800000).toISOString().split('T')[0],
            time: '14:00',
            recurring: 'none',
            passengers: 1,
          },
          {
            id: '3',
            pickup: 'Ma position',
            destination: 'Travail',
            date: new Date(Date.now() + 259200000).toISOString().split('T')[0],
            time: '08:15',
            recurring: 'daily',
            passengers: 1,
          },
          {
            id: '4',
            pickup: 'Ma position',
            destination: 'Gym',
            date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
            time: '18:00',
            recurring: 'none',
            passengers: 1,
          },
        ];
        setRides(demoRides);
      }
    } catch (error) {
      console.error('Error loading rides:', error);
    }
  };

  // Recharger quand l'écran est focus
  useFocusEffect(
    useCallback(() => {
      loadRides();
    }, [])
  );

  useEffect(() => {
    if (route.params?.newRide) {
      const newRide = route.params.newRide;
      setRides(prev => {
        const exists = prev.some(r => r.id === newRide.id);
        if (exists) {
          return prev.map(r => r.id === newRide.id ? newRide : r);
        }
        return [newRide, ...prev];
      });
      saveRides([newRide, ...rides.filter(r => r.id !== newRide.id)]);
    }
  }, [route.params?.newRide]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadRides();
    setRefreshing(false);
  };

  const saveRides = async (updatedRides: ScheduledRide[]) => {
    try {
      await AsyncStorage.setItem('scheduledRides', JSON.stringify(updatedRides));
    } catch (error) {
      console.error('Error saving rides:', error);
    }
  };

  const handleCancelRide = (rideId: string) => {
    Alert.alert(
      'Annuler le trajet',
      'Êtes-vous sûr de vouloir annuler ce trajet ?',
      [
        { text: 'Non', style: 'cancel' },
        {
          text: 'Oui',
          style: 'destructive',
          onPress: () => {
            const updated = rides.filter(r => r.id !== rideId);
            setRides(updated);
            saveRides(updated);
            Alert.alert('Succès', 'Trajet annulé');
          },
        },
      ]
    );
  };

  const handleModifyRide = (ride: ScheduledRide) => {
    navigation.navigate('ScheduleRide', { modifyRide: ride });
  };

  const handleRidePress = (ride: ScheduledRide) => {
    setSelectedRide(ride.id);
    Alert.alert(
      'Détails du trajet',
      `${ride.pickup} → ${ride.destination}\n\n${formatDate(ride.date)} à ${ride.time}\n${ride.passengers} passager(s)`,
      [
        { text: 'Fermer', style: 'cancel' },
        { text: 'Modifier', onPress: () => handleModifyRide(ride) },
        { text: 'Annuler', onPress: () => handleCancelRide(ride.id), style: 'destructive' },
      ]
    );
  };

  const getRecurringText = (recurring: string) => {
    switch (recurring) {
      case 'daily': return 'Tous les jours';
      case 'weekly': return 'Toutes les semaines';
      case 'monthly': return 'Tous les mois';
      default: return 'Une fois';
    }
  };

  const getRecurringIcon = (recurring: string) => {
    switch (recurring) {
      case 'daily': return 'repeat';
      case 'weekly': return 'calendar';
      case 'monthly': return 'calendar';
      default: return 'time';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    today.setHours(0, 0, 0, 0);
    date.setHours(0, 0, 0, 0);

    if (date.getTime() === today.getTime()) {
      return "Aujourd'hui";
    } else if (date.getTime() === tomorrow.getTime()) {
      return 'Demain';
    } else {
      return date.toLocaleDateString('fr-FR', { 
        day: 'numeric', 
        month: 'short' 
      });
    }
  };

  const filteredRides = rides.filter(ride => {
    const rideDate = new Date(ride.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    rideDate.setHours(0, 0, 0, 0);

    if (filter === 'upcoming') {
      return rideDate >= today;
    } else if (filter === 'past') {
      return rideDate < today;
    }
    return filter === 'cancelled' ? false : true; // Pour l'exemple, pas de trajets annulés
  });

  const getCountForFilter = (filterType: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return rides.filter(ride => {
      const rideDate = new Date(ride.date);
      rideDate.setHours(0, 0, 0, 0);
      
      if (filterType === 'upcoming') return rideDate >= today;
      if (filterType === 'past') return rideDate < today;
      return false;
    }).length;
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.primary }]}>Mes trajets</Text>
        <TouchableOpacity 
          onPress={() => navigation.navigate('ScheduleRide')} 
          style={styles.addButton}
        >
          <Ionicons name="add" size={28} color={colors.accent} />
        </TouchableOpacity>
      </View>

      {/* Filtres avec compteurs */}
      <View style={styles.filterContainer}>
        {[
          { key: 'upcoming', label: 'À venir' },
          { key: 'past', label: 'Passés' },
        ].map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[
              styles.filterButton,
              { 
                backgroundColor: filter === f.key ? colors.accent : 'transparent',
                borderColor: filter === f.key ? colors.accent : colors.border,
              }
            ]}
            onPress={() => setFilter(f.key as any)}
          >
            <Text style={[
              styles.filterText,
              { color: filter === f.key ? 'white' : colors.textSecondary }
            ]}>
              {f.label}
            </Text>
            <View style={[
              styles.filterBadge,
              { backgroundColor: filter === f.key ? 'white' : colors.border }
            ]}>
              <Text style={[
                styles.filterBadgeText,
                { color: filter === f.key ? colors.accent : colors.textSecondary }
              ]}>
                {getCountForFilter(f.key)}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filteredRides}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.rideCard, { 
              backgroundColor: colors.card,
              borderColor: selectedRide === item.id ? colors.accent : colors.border,
              borderWidth: selectedRide === item.id ? 2 : 1,
            }]}
            onPress={() => handleRidePress(item)}
            activeOpacity={0.7}
          >
            <View style={styles.rideHeader}>
              <View style={[styles.dateBadge, { backgroundColor: colors.accent + '20' }]}>
                <Text style={[styles.dateDay, { color: colors.accent }]}>
                  {new Date(item.date).getDate()}
                </Text>
                <Text style={[styles.dateMonth, { color: colors.textSecondary }]}>
                  {new Date(item.date).toLocaleDateString('fr-FR', { month: 'short' })}
                </Text>
              </View>
              
              <View style={styles.rideInfo}>
                <View style={styles.addressContainer}>
                  <View style={[styles.dot, { backgroundColor: colors.accent }]} />
                  <Text style={[styles.address, { color: colors.text }]} numberOfLines={1}>
                    {item.pickup}
                  </Text>
                </View>
                <View style={styles.addressContainer}>
                  <View style={[styles.dot, { backgroundColor: colors.error }]} />
                  <Text style={[styles.address, { color: colors.text }]} numberOfLines={1}>
                    {item.destination}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.rideDetails}>
              <View style={styles.detailRow}>
                <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
                <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                  {formatDate(item.date)} • {item.time}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Ionicons 
                  name={getRecurringIcon(item.recurring)} 
                  size={14} 
                  color={colors.textSecondary} 
                />
                <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                  {getRecurringText(item.recurring)}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Ionicons name="people-outline" size={14} color={colors.textSecondary} />
                <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                  {item.passengers} passager{item.passengers > 1 ? 's' : ''}
                </Text>
              </View>
            </View>

            {filter === 'upcoming' && (
              <View style={[styles.rideActions, { borderTopColor: colors.border }]}>
                <TouchableOpacity 
                  style={[styles.actionButton]}
                  onPress={() => handleModifyRide(item)}
                >
                  <Ionicons name="create-outline" size={18} color={colors.accent} />
                  <Text style={[styles.actionText, { color: colors.accent }]}>Modifier</Text>
                </TouchableOpacity>

                <View style={[styles.actionDivider, { backgroundColor: colors.border }]} />

                <TouchableOpacity 
                  style={[styles.actionButton]}
                  onPress={() => handleCancelRide(item.id)}
                >
                  <Ionicons name="close-outline" size={18} color={colors.error} />
                  <Text style={[styles.actionText, { color: colors.error }]}>Annuler</Text>
                </TouchableOpacity>
              </View>
            )}
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.card }]}>
              <Ionicons name="calendar-outline" size={48} color={colors.textSecondary} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              Aucun trajet {filter === 'upcoming' ? 'à venir' : 'passé'}
            </Text>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {filter === 'upcoming' 
                ? 'Planifiez votre prochain trajet' 
                : 'Vos trajets passés apparaîtront ici'}
            </Text>
            {filter === 'upcoming' && (
              <TouchableOpacity 
                style={[styles.emptyButton, { backgroundColor: colors.accent }]}
                onPress={() => navigation.navigate('ScheduleRide')}
              >
                <Text style={styles.emptyButtonText}>Planifier un trajet</Text>
              </TouchableOpacity>
            )}
          </View>
        }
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
  filterContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  filterButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '500',
  },
  filterBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 20,
    alignItems: 'center',
  },
  filterBadgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  rideCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  rideHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  dateBadge: {
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    width: 50,
    height: 50,
    borderRadius: 10,
  },
  dateDay: {
    fontSize: 18,
    fontWeight: '700',
  },
  dateMonth: {
    fontSize: 10,
    textTransform: 'uppercase',
  },
  rideInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  addressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 8,
  },
  address: {
    fontSize: 13,
    fontWeight: '500',
    flex: 1,
  },
  rideDetails: {
    marginBottom: 12,
    paddingLeft: 14,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 8,
  },
  detailText: {
    fontSize: 12,
  },
  rideActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    paddingTop: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 6,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '500',
  },
  actionDivider: {
    width: 1,
    height: 20,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 18,
  },
  emptyButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
  },
  emptyButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
});