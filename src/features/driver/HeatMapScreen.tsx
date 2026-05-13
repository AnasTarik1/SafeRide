import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Dimensions,
  StatusBar,
  Alert,
} from 'react-native';
import MapView, { Heatmap, PROVIDER_GOOGLE, Marker } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';

const { width, height } = Dimensions.get('window');

export default function HeatMapScreen({ navigation }: any) {
  const { colors, theme } = useTheme();
  const [selectedTime, setSelectedTime] = useState<'day' | 'week' | 'month'>('week');
  const [showLegend, setShowLegend] = useState(true);
  const [selectedZone, setSelectedZone] = useState<string | null>(null);

  // Points de chaleur simulés pour Casablanca
  const heatmapData = [
    { latitude: 33.5898, longitude: -7.6031, weight: 0.9 },
    { latitude: 33.5875, longitude: -7.6150, weight: 0.8 },
    { latitude: 33.5920, longitude: -7.6250, weight: 0.7 },
    { latitude: 33.5810, longitude: -7.6200, weight: 0.6 },
    { latitude: 33.5780, longitude: -7.6350, weight: 0.8 },
    { latitude: 33.5820, longitude: -7.6400, weight: 0.7 },
    { latitude: 33.5750, longitude: -7.6450, weight: 0.5 },
    { latitude: 33.5900, longitude: -7.6950, weight: 0.7 },
    { latitude: 33.5950, longitude: -7.6900, weight: 0.6 },
    { latitude: 33.5850, longitude: -7.7000, weight: 0.5 },
    { latitude: 33.3670, longitude: -7.5810, weight: 0.4 },
    { latitude: 33.5599, longitude: -7.6922, weight: 0.6 },
    { latitude: 33.6020, longitude: -7.6370, weight: 0.7 },
    { latitude: 33.5930, longitude: -7.6180, weight: 0.8 },
    { latitude: 33.5520, longitude: -7.6550, weight: 0.5 },
    { latitude: 33.5370, longitude: -7.6350, weight: 0.4 },
  ];

  const zones = [
    { id: '1', name: 'Maarif', demand: 'Élevée', time: '8h-20h', earnings: '2.5k', lat: 33.5898, lng: -7.6031 },
    { id: '2', name: 'Gauthier', demand: 'Très élevée', time: '9h-22h', earnings: '3.2k', lat: 33.5780, lng: -7.6350 },
    { id: '3', name: 'Ain Diab', demand: 'Moyenne', time: '16h-2h', earnings: '1.8k', lat: 33.5900, lng: -7.6950 },
    { id: '4', name: 'Centre', demand: 'Élevée', time: '7h-21h', earnings: '2.8k', lat: 33.5930, lng: -7.6180 },
    { id: '5', name: 'California', demand: 'Faible', time: '10h-18h', earnings: '1.2k', lat: 33.5370, lng: -7.6350 },
  ];

  // FONCTIONS
  const handleTimeChange = (time: 'day' | 'week' | 'month') => {
    setSelectedTime(time);
    const messages = {
      day: 'Données du jour affichées',
      week: 'Données de la semaine affichées',
      month: 'Données du mois affichées'
    };
    Alert.alert('Période changée', messages[time]);
  };

  const toggleLegend = () => {
    setShowLegend(!showLegend);
    Alert.alert('Légende', showLegend ? 'Masquée' : 'Affichée');
  };

  const handleZonePress = (zone: typeof zones[0]) => {
    setSelectedZone(zone.id);
    Alert.alert(
      zone.name,
      `Demande: ${zone.demand}\nHoraires: ${zone.time}\nGains moyens: ${zone.earnings} MAD`,
      [
        { text: 'Fermer', style: 'cancel' },
        { text: 'Voir sur la carte', onPress: () => {
          // Ici tu pourrais centrer la carte sur la zone
          Alert.alert('Navigation', `Centrage sur ${zone.name}`);
        }}
      ]
    );
  };

  const handleTipPress = () => {
    Alert.alert(
      'Conseils du jour',
      '1. Gauthier: +30% de gains\n2. Maarif: forte demande\n3. Ain Diab: actif en soirée'
    );
  };

  const handleMapPress = () => {
    Alert.alert('Carte', 'Sélectionnez une zone pour voir les détails');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.primary }]}>Zones de chauffe</Text>
        <TouchableOpacity onPress={toggleLegend} style={styles.infoButton}>
          <Ionicons 
            name={showLegend ? "eye-outline" : "eye-off-outline"} 
            size={22} 
            color={colors.primary} 
          />
        </TouchableOpacity>
      </View>

      {/* Filtres de temps */}
      <View style={styles.timeFilter}>
        {(['day', 'week', 'month'] as const).map((time) => (
          <TouchableOpacity
            key={time}
            style={[
              styles.timeButton,
              {
                backgroundColor: selectedTime === time ? colors.primary : 'transparent',
                borderColor: colors.border,
              }
            ]}
            onPress={() => handleTimeChange(time)}
          >
            <Text style={[
              styles.timeText,
              { color: selectedTime === time ? colors.background : colors.textSecondary }
            ]}>
              {time === 'day' ? 'Jour' : time === 'week' ? 'Semaine' : 'Mois'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Carte avec heatmap */}
      <TouchableOpacity 
        style={styles.mapContainer}
        onPress={handleMapPress}
        activeOpacity={0.9}
      >
        <MapView
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          initialRegion={{
            latitude: 33.5731,
            longitude: -7.5898,
            latitudeDelta: 0.1,
            longitudeDelta: 0.1,
          }}
        >
          <Heatmap
            points={heatmapData}
            radius={40}
            opacity={0.6}
            gradient={{
              colors: [colors.border, colors.accent, colors.primary],
              startPoints: [0.2, 0.5, 0.8],
              colorMapSize: 256,
            }}
          />
          
          {/* Marqueurs pour chaque zone */}
          {zones.map((zone) => (
            <Marker 
              key={zone.id}
              coordinate={{ latitude: zone.lat, longitude: zone.lng }}
              onPress={() => handleZonePress(zone)}
            >
              <View style={[
                styles.marker, 
                { 
                  backgroundColor: selectedZone === zone.id ? colors.accent : colors.primary,
                  transform: [{ scale: selectedZone === zone.id ? 1.2 : 1 }]
                }
              ]}>
                <Text style={styles.markerText}>🔥</Text>
              </View>
            </Marker>
          ))}
        </MapView>

        {/* Légende minimaliste */}
        {showLegend && (
          <View style={[styles.legend, { backgroundColor: colors.background, borderColor: colors.border }]}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.primary }]} />
              <Text style={[styles.legendText, { color: colors.textSecondary }]}>Forte</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.accent }]} />
              <Text style={[styles.legendText, { color: colors.textSecondary }]}>Moyenne</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.border }]} />
              <Text style={[styles.legendText, { color: colors.textSecondary }]}>Faible</Text>
            </View>
          </View>
        )}
      </TouchableOpacity>

      {/* Liste des zones */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false} 
        style={styles.zonesList}
        contentContainerStyle={styles.zonesContent}
      >
        {zones.map((zone) => (
          <TouchableOpacity
            key={zone.id}
            style={[
              styles.zoneCard, 
              { 
                borderColor: selectedZone === zone.id ? colors.accent : colors.border,
                borderWidth: selectedZone === zone.id ? 2 : 1,
              }
            ]}
            onPress={() => handleZonePress(zone)}
          >
            <Text style={[styles.zoneName, { color: colors.primary }]}>{zone.name}</Text>
            <View style={styles.zoneStats}>
              <View style={styles.zoneStat}>
                <Ionicons name="trending-up" size={12} color={colors.accent} />
                <Text style={[styles.zoneStatText, { color: colors.textSecondary }]}>
                  {zone.demand}
                </Text>
              </View>
              <View style={styles.zoneStat}>
                <Ionicons name="time-outline" size={12} color={colors.textSecondary} />
                <Text style={[styles.zoneStatText, { color: colors.textSecondary }]}>
                  {zone.time}
                </Text>
              </View>
              <Text style={[styles.zoneEarnings, { color: colors.accent }]}>
                {zone.earnings} MAD
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Conseil cliquable */}
      <TouchableOpacity 
        style={[styles.tipCard, { borderColor: colors.border }]}
        onPress={handleTipPress}
      >
        <Ionicons name="bulb-outline" size={18} color={colors.accent} />
        <Text style={[styles.tipText, { color: colors.textSecondary }]}>
          Gauthier très actif, gains +30%
        </Text>
        <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
      </TouchableOpacity>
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
  infoButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  timeFilter: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  timeButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
  },
  timeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  mapContainer: {
    height: 280,
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  map: {
    width: '100%',
    height: '100%',
  },
  marker: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
  markerText: {
    fontSize: 14,
  },
  legend: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 10,
  },
  zonesList: {
    maxHeight: 120,
    marginBottom: 16,
  },
  zonesContent: {
    paddingHorizontal: 20,
    gap: 10,
  },
  zoneCard: {
    width: 140,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  zoneName: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  zoneStats: {
    gap: 4,
  },
  zoneStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  zoneStatText: {
    fontSize: 11,
  },
  zoneEarnings: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
  },
  tipText: {
    fontSize: 12,
    flex: 1,
  },
});