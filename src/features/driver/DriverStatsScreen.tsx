import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  SafeAreaView,
  StatusBar,
  Alert,
  Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { LineChart, PieChart } from 'react-native-chart-kit';

const { width } = Dimensions.get('window');

export default function DriverStatsScreen({ navigation }: any) {
  const { colors, theme } = useTheme();
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('week');
  const [selectedStat, setSelectedStat] = useState<string | null>(null);

  // Données simulées
  const earningsData = {
    labels: selectedPeriod === 'week' 
      ? ['L', 'M', 'M', 'J', 'V', 'S', 'D']
      : selectedPeriod === 'month'
      ? ['S1', 'S2', 'S3', 'S4']
      : ['J', 'F', 'M', 'A', 'M', 'J'],
    datasets: [{
      data: selectedPeriod === 'week'
        ? [320, 450, 280, 560, 720, 890, 650]
        : selectedPeriod === 'month'
        ? [2450, 3200, 4100, 3800]
        : [8500, 9200, 8800, 10500, 11200, 9800],
    }],
  };

  const ratingData = [
    {
      name: '5★',
      population: 75,
      color: colors.accent,
      legendFontColor: colors.textSecondary,
    },
    {
      name: '4★',
      population: 15,
      color: colors.primary,
      legendFontColor: colors.textSecondary,
    },
    {
      name: '3★',
      population: 7,
      color: colors.textSecondary,
      legendFontColor: colors.textSecondary,
    },
    {
      name: '2★',
      population: 2,
      color: colors.error,
      legendFontColor: colors.textSecondary,
    },
    {
      name: '1★',
      population: 1,
      color: colors.border,
      legendFontColor: colors.textSecondary,
    },
  ];

  const stats = {
    totalEarnings: 48500,
    totalTrips: 342,
    totalHours: 287,
    averageRating: 4.8,
    acceptanceRate: 92,
    cancellationRate: 3,
  };

  // FONCTIONS
  const handlePeriodChange = (period: 'week' | 'month' | 'year') => {
    setSelectedPeriod(period);
    const messages = {
      week: 'Statistiques de la semaine',
      month: 'Statistiques du mois',
      year: 'Statistiques de l\'année'
    };
    Alert.alert('Période changée', messages[period]);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `🚗 Mes statistiques SafeRide:\n💰 Gains: ${stats.totalEarnings} MAD\n🔄 Trajets: ${stats.totalTrips}\n⭐ Note: ${stats.averageRating}/5`,
        title: 'Mes statistiques chauffeur',
      });
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de partager');
    }
  };

  const handleStatPress = (statName: string, value: string) => {
    setSelectedStat(statName);
    Alert.alert(
      statName,
      `Valeur: ${value}\n\nPlus de détails disponibles dans la version complète.`,
      [
        { text: 'Fermer', style: 'cancel' },
        { text: 'Voir historique', onPress: () => Alert.alert('Historique', 'Fonctionnalité à venir') }
      ]
    );
  };

  const handleGoalPress = (goalName: string, current: number, target: number) => {
    const remaining = target - current;
    Alert.alert(
      `Objectif: ${goalName}`,
      `Progression: ${current}/${target}\nReste: ${remaining} ${goalName === 'Gains' ? 'MAD' : ''}`,
      [
        { text: 'Fermer', style: 'cancel' },
        { text: 'Voir conseils', onPress: () => Alert.alert('Conseils', 'Pour atteindre votre objectif, concentrez-vous aux heures de pointe') }
      ]
    );
  };

  const handleChartPress = () => {
    Alert.alert(
      'Graphique des gains',
      'Sélectionnez une période pour voir l\'évolution',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Voir détails', onPress: () => handlePeriodChange(selectedPeriod) }
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.primary }]}>Statistiques</Text>
        <TouchableOpacity onPress={handleShare} style={styles.shareButton}>
          <Ionicons name="share-outline" size={22} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Période */}
        <View style={styles.periodContainer}>
          {(['week', 'month', 'year'] as const).map((period) => (
            <TouchableOpacity
              key={period}
              style={[
                styles.periodButton,
                {
                  backgroundColor: selectedPeriod === period ? colors.primary : 'transparent',
                  borderColor: colors.border,
                }
              ]}
              onPress={() => handlePeriodChange(period)}
            >
              <Text style={[
                styles.periodText,
                { color: selectedPeriod === period ? colors.background : colors.textSecondary }
              ]}>
                {period === 'week' ? '7j' : period === 'month' ? '30j' : '12m'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Carte des gains - cliquable */}
        <TouchableOpacity 
          style={[styles.statsCard, { borderColor: colors.border }]}
          onPress={handleChartPress}
          activeOpacity={0.7}
        >
          <Text style={[styles.cardTitle, { color: colors.textSecondary }]}>Gains totaux</Text>
          <Text style={[styles.mainStat, { color: colors.primary }]}>
            {stats.totalEarnings.toLocaleString()} MAD
          </Text>
          
          <LineChart
            data={earningsData}
            width={width - 72}
            height={160}
            chartConfig={{
              backgroundColor: 'transparent',
              backgroundGradientFrom: 'transparent',
              backgroundGradientTo: 'transparent',
              decimalPlaces: 0,
              color: (opacity = 1) => colors.accent,
              labelColor: (opacity = 1) => colors.textSecondary,
              style: {
                borderRadius: 16,
              },
              propsForDots: {
                r: '3',
                strokeWidth: '1',
                stroke: colors.background,
              },
            }}
            bezier
            style={styles.chart}
          />
        </TouchableOpacity>

        {/* Statistiques clés - cliquables */}
        <View style={styles.keyStatsGrid}>
          <TouchableOpacity 
            style={[styles.keyStatCard, { borderColor: colors.border }]}
            onPress={() => handleStatPress('Trajets', stats.totalTrips.toString())}
          >
            <Text style={[styles.keyStatValue, { color: colors.primary }]}>
              {stats.totalTrips}
            </Text>
            <Text style={[styles.keyStatLabel, { color: colors.textSecondary }]}>
              Trajets
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.keyStatCard, { borderColor: colors.border }]}
            onPress={() => handleStatPress('Heures en ligne', `${stats.totalHours}h`)}
          >
            <Text style={[styles.keyStatValue, { color: colors.primary }]}>
              {stats.totalHours}h
            </Text>
            <Text style={[styles.keyStatLabel, { color: colors.textSecondary }]}>
              En ligne
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.keyStatCard, { borderColor: colors.border }]}
            onPress={() => handleStatPress('Note moyenne', stats.averageRating.toString())}
          >
            <Text style={[styles.keyStatValue, { color: colors.primary }]}>
              {stats.averageRating}
            </Text>
            <Text style={[styles.keyStatLabel, { color: colors.textSecondary }]}>
              Note
            </Text>
          </TouchableOpacity>
        </View>

        {/* Graphique des notes - cliquable */}
        <TouchableOpacity 
          style={[styles.statsCard, { borderColor: colors.border }]}
          onPress={() => handleStatPress('Répartition des notes', 'Voir détails')}
          activeOpacity={0.7}
        >
          <Text style={[styles.cardTitle, { color: colors.textSecondary }]}>Notes</Text>
          <PieChart
            data={ratingData}
            width={width - 40}
            height={160}
            chartConfig={{
              color: (opacity = 1) => colors.text,
            }}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="15"
            absolute
          />
        </TouchableOpacity>

        {/* Performance - cliquable */}
        <TouchableOpacity 
          style={[styles.statsCard, { borderColor: colors.border }]}
          onPress={() => handleStatPress('Performance', `${stats.acceptanceRate}% acceptation, ${stats.cancellationRate}% annulation`)}
          activeOpacity={0.7}
        >
          <Text style={[styles.cardTitle, { color: colors.textSecondary }]}>Performance</Text>
          
          <View style={styles.progressSection}>
            <View style={styles.progressHeader}>
              <Text style={[styles.progressLabel, { color: colors.textSecondary }]}>
                Acceptation
              </Text>
              <Text style={[styles.progressValue, { color: colors.accent }]}>
                {stats.acceptanceRate}%
              </Text>
            </View>
            <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
              <View 
                style={[
                  styles.progressFill, 
                  { 
                    backgroundColor: colors.accent,
                    width: `${stats.acceptanceRate}%` 
                  }
                ]} 
              />
            </View>
          </View>

          <View style={styles.progressSection}>
            <View style={styles.progressHeader}>
              <Text style={[styles.progressLabel, { color: colors.textSecondary }]}>
                Annulation
              </Text>
              <Text style={[styles.progressValue, { color: colors.error }]}>
                {stats.cancellationRate}%
              </Text>
            </View>
            <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
              <View 
                style={[
                  styles.progressFill, 
                  { 
                    backgroundColor: colors.error,
                    width: `${stats.cancellationRate}%` 
                  }
                ]} 
              />
            </View>
          </View>
        </TouchableOpacity>

        {/* Objectifs - cliquables */}
        <View style={[styles.statsCard, { borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.textSecondary }]}>Objectifs</Text>
          
          <TouchableOpacity 
            style={styles.goalItem}
            onPress={() => handleGoalPress('Gains', 2450, 3000)}
          >
            <View style={styles.goalHeader}>
              <Text style={[styles.goalLabel, { color: colors.textSecondary }]}>Gains</Text>
              <Text style={[styles.goalValue, { color: colors.primary }]}>2 450 / 3 000</Text>
            </View>
            <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
              <View style={[styles.progressFill, { backgroundColor: colors.accent, width: '82%' }]} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.goalItem}
            onPress={() => handleGoalPress('Trajets', 28, 35)}
          >
            <View style={styles.goalHeader}>
              <Text style={[styles.goalLabel, { color: colors.textSecondary }]}>Trajets</Text>
              <Text style={[styles.goalValue, { color: colors.primary }]}>28 / 35</Text>
            </View>
            <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
              <View style={[styles.progressFill, { backgroundColor: colors.accent, width: '80%' }]} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.goalItem}
            onPress={() => handleGoalPress('Heures', 22, 30)}
          >
            <View style={styles.goalHeader}>
              <Text style={[styles.goalLabel, { color: colors.textSecondary }]}>Heures</Text>
              <Text style={[styles.goalValue, { color: colors.primary }]}>22 / 30</Text>
            </View>
            <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
              <View style={[styles.progressFill, { backgroundColor: colors.accent, width: '73%' }]} />
            </View>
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
    marginBottom: 8,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  shareButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  periodContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
  },
  periodText: {
    fontSize: 13,
    fontWeight: '500',
  },
  statsCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  mainStat: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 16,
  },
  chart: {
    marginLeft: -16,
    borderRadius: 12,
  },
  keyStatsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  keyStatCard: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  keyStatValue: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  keyStatLabel: {
    fontSize: 11,
  },
  progressSection: {
    marginBottom: 16,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  progressLabel: {
    fontSize: 13,
  },
  progressValue: {
    fontSize: 13,
    fontWeight: '600',
  },
  progressBar: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  goalItem: {
    marginBottom: 16,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  goalLabel: {
    fontSize: 13,
  },
  goalValue: {
    fontSize: 13,
    fontWeight: '600',
  },
});