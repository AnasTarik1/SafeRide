import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';

interface Earning {
  id: string;
  date: string;
  trips: number;
  hours: number;
  amount: number;
  bonus?: number;
}

interface Transaction {
  id: string;
  type: 'ride' | 'bonus' | 'withdrawal';
  amount: number;
  date: string;
  description: string;
}

export default function EarningsScreen({ navigation }: any) {
  const { colors, theme } = useTheme();
  const [selectedPeriod, setSelectedPeriod] = useState<'day' | 'week' | 'month'>('week');
  const [showHistory, setShowHistory] = useState(false);

  // Données simulées
  const earnings: Earning[] = [
    { id: '1', date: 'Lun', trips: 8, hours: 6, amount: 450, bonus: 50 },
    { id: '2', date: 'Mar', trips: 12, hours: 8, amount: 720, bonus: 80 },
    { id: '3', date: 'Mer', trips: 7, hours: 5, amount: 380 },
    { id: '4', date: 'Jeu', trips: 15, hours: 9, amount: 890, bonus: 100 },
    { id: '5', date: 'Ven', trips: 18, hours: 10, amount: 1050, bonus: 150 },
    { id: '6', date: 'Sam', trips: 22, hours: 11, amount: 1350, bonus: 200 },
    { id: '7', date: 'Dim', trips: 16, hours: 8, amount: 980, bonus: 120 },
  ];

  const transactions: Transaction[] = [
    {
      id: '1',
      type: 'ride',
      amount: 89,
      date: "Aujourd'hui, 14:30",
      description: 'Gauthier → Maarif',
    },
    {
      id: '2',
      type: 'ride',
      amount: 65,
      date: "Aujourd'hui, 11:45",
      description: 'Centre → Californie',
    },
    {
      id: '3',
      type: 'bonus',
      amount: 50,
      date: 'Hier, 22:00',
      description: 'Bonus heure de pointe',
    },
    {
      id: '4',
      type: 'ride',
      amount: 120,
      date: 'Hier, 19:20',
      description: 'Aéroport → Morocco Mall',
    },
    {
      id: '5',
      type: 'withdrawal',
      amount: -500,
      date: '15 Jan 2024',
      description: 'Retrait bancaire',
    },
  ];

  const stats = {
    totalWeek: 5820,
    averagePerDay: 831,
    totalTrips: 98,
    totalHours: 57,
    bonusTotal: 700,
    peakHour: '17h-20h',
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'ride': return 'car-outline';
      case 'bonus': return 'gift-outline';
      case 'withdrawal': return 'arrow-down-outline';
      default: return 'ellipse-outline';
    }
  };

  const getTypeColor = (type: string) => {
    if (type === 'withdrawal') return colors.error;
    if (type === 'bonus') return colors.accent;
    return colors.primary;
  };

  const formatAmount = (amount: number) => {
    return amount > 0 ? `+${amount}` : `${amount}`;
  };

  // FONCTIONS
  const handlePeriodChange = (period: 'day' | 'week' | 'month') => {
    setSelectedPeriod(period);
    Alert.alert('Période changée', `Affichage des gains par ${period === 'day' ? 'jour' : period === 'week' ? 'semaine' : 'mois'}`);
  };

  const handleWithdrawal = () => {
    Alert.alert(
      'Retrait',
      'Montant à retirer ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: '500 MAD',
          onPress: () => Alert.alert('Succès', 'Demande de retrait de 500 MAD envoyée')
        },
        {
          text: '1000 MAD',
          onPress: () => Alert.alert('Succès', 'Demande de retrait de 1000 MAD envoyée')
        },
        {
          text: 'Autre',
          onPress: () => {
            Alert.prompt(
              'Retrait',
              'Montant en MAD',
              [
                { text: 'Annuler', style: 'cancel' },
                {
  text: 'Valider', 
  onPress: (amount?: string) => {
    if (amount && !isNaN(parseInt(amount))) {
      Alert.alert('Succès', `Retrait de ${amount} MAD demandé`);
    } else {
      Alert.alert('Erreur', 'Montant invalide');
    }
  }
}
              ],
              'plain-text'
            );
          }
        },
      ]
    );
  };

  const toggleHistory = () => {
    setShowHistory(!showHistory);
  };

  const viewFullHistory = () => {
    Alert.alert('Historique', 'Liste complète des retraits (simulée)');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.primary }]}>Gains</Text>
        <TouchableOpacity onPress={toggleHistory} style={styles.calendarButton}>
          <Ionicons 
            name={showHistory ? "close-outline" : "calendar-outline"} 
            size={22} 
            color={colors.primary} 
          />
        </TouchableOpacity>
      </View>

      {/* Période */}
      <View style={styles.periodContainer}>
        {['day', 'week', 'month'].map((period) => (
          <TouchableOpacity
            key={period}
            style={[
              styles.periodButton,
              {
                backgroundColor: selectedPeriod === period ? colors.primary : 'transparent',
                borderColor: colors.border,
              }
            ]}
            onPress={() => handlePeriodChange(period as 'day' | 'week' | 'month')}
          >
            <Text style={[
              styles.periodText,
              { color: selectedPeriod === period ? colors.background : colors.textSecondary }
            ]}>
              {period === 'day' ? 'Jour' : period === 'week' ? 'Sem' : 'Mois'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Carte des gains totaux */}
        <View style={[styles.totalCard, { backgroundColor: colors.accent }]}>
          <Text style={styles.totalLabel}>Cette semaine</Text>
          <Text style={styles.totalAmount}>{stats.totalWeek} MAD</Text>
          
          <View style={styles.totalStats}>
            <View style={styles.totalStat}>
              <Ionicons name="car-outline" size={14} color="white" />
              <Text style={styles.totalStatText}>{stats.totalTrips}</Text>
            </View>
            <View style={styles.totalStat}>
              <Ionicons name="time-outline" size={14} color="white" />
              <Text style={styles.totalStatText}>{stats.totalHours}h</Text>
            </View>
            <View style={styles.totalStat}>
              <Ionicons name="gift-outline" size={14} color="white" />
              <Text style={styles.totalStatText}>+{stats.bonusTotal}</Text>
            </View>
          </View>
        </View>

        {/* Statistiques */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { borderColor: colors.border }]}>
            <Text style={[styles.statValue, { color: colors.primary }]}>
              {stats.averagePerDay}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              Moy/jour
            </Text>
          </View>

          <View style={[styles.statCard, { borderColor: colors.border }]}>
            <Text style={[styles.statValue, { color: colors.primary }]}>
              {stats.peakHour}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              Pic
            </Text>
          </View>
        </View>

        {/* Gains par jour */}
        <View style={[styles.chartCard, { borderColor: colors.border }]}>
          <Text style={[styles.chartTitle, { color: colors.textSecondary }]}>
            Gains par jour
          </Text>
          
          {earnings.map((item) => (
            <View key={item.id} style={styles.chartRow}>
              <Text style={[styles.chartDay, { color: colors.textSecondary }]}>
                {item.date}
              </Text>
              <View style={[styles.chartBarContainer, { backgroundColor: colors.border }]}>
                <View 
                  style={[
                    styles.chartBar, 
                    { 
                      backgroundColor: colors.accent,
                      width: `${(item.amount / 1500) * 100}%` 
                    }
                  ]} 
                />
              </View>
              <Text style={[styles.chartAmount, { color: colors.primary }]}>
                {item.amount}
              </Text>
            </View>
          ))}
        </View>

        {/* Transactions */}
        <View style={styles.transactionsSection}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>
            Transactions
          </Text>

          {transactions.map((transaction) => (
            <TouchableOpacity 
              key={transaction.id} 
              style={[styles.transactionCard, { borderColor: colors.border }]}
              onPress={() => Alert.alert('Détails', `Transaction: ${transaction.description}`)}
            >
              <View style={styles.transactionLeft}>
                <Ionicons 
                  name={getTypeIcon(transaction.type)} 
                  size={18} 
                  color={getTypeColor(transaction.type)} 
                />
                <View style={styles.transactionInfo}>
                  <Text style={[styles.transactionDesc, { color: colors.textSecondary }]}>
                    {transaction.description}
                  </Text>
                  <Text style={[styles.transactionDate, { color: colors.textSecondary }]}>
                    {transaction.date}
                  </Text>
                </View>
              </View>
              <Text style={[
                styles.transactionAmount,
                { color: getTypeColor(transaction.type) }
              ]}>
                {formatAmount(transaction.amount)} MAD
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Bouton de retrait */}
        <TouchableOpacity 
          style={[styles.withdrawButton, { borderColor: colors.border }]}
          onPress={handleWithdrawal}
        >
          <Text style={[styles.withdrawText, { color: colors.primary }]}>
            Effectuer un retrait
          </Text>
          <Ionicons name="arrow-up-outline" size={18} color={colors.primary} />
        </TouchableOpacity>

        {/* Historique conditionnel */}
        {showHistory && (
          <TouchableOpacity 
            style={[styles.historyButton, { borderColor: colors.border }]}
            onPress={viewFullHistory}
          >
            <Text style={[styles.historyText, { color: colors.textSecondary }]}>
              Voir tout l'historique
            </Text>
            <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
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
  calendarButton: {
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
    paddingHorizontal: 20,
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
  totalCard: {
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
  },
  totalLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  totalAmount: {
    color: 'white',
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 16,
  },
  totalStats: {
    flexDirection: 'row',
    gap: 16,
  },
  totalStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  totalStatText: {
    color: 'white',
    fontSize: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
  },
  chartCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
  },
  chartTitle: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 16,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  chartDay: {
    width: 35,
    fontSize: 11,
  },
  chartBarContainer: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    marginHorizontal: 8,
  },
  chartBar: {
    height: '100%',
    borderRadius: 2,
  },
  chartAmount: {
    width: 45,
    fontSize: 11,
    textAlign: 'right',
    fontWeight: '500',
  },
  transactionsSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 12,
  },
  transactionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionDesc: {
    fontSize: 13,
    marginBottom: 2,
  },
  transactionDate: {
    fontSize: 10,
  },
  transactionAmount: {
    fontSize: 14,
    fontWeight: '600',
  },
  withdrawButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
    marginBottom: 12,
  },
  withdrawText: {
    fontSize: 14,
    fontWeight: '500',
  },
  historyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 8,
    padding: 14,
    marginBottom: 20,
    gap: 4,
  },
  historyText: {
    fontSize: 13,
  },
});