import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  SafeAreaView,
  StatusBar,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

interface Transaction {
  id: string;
  type: 'ride' | 'deposit' | 'refund' | 'promo';
  amount: number;
  date: string;
  description: string;
  status: 'completed' | 'pending' | 'failed';
}

export default function WalletScreen({ navigation }: any) {
  const { colors, theme } = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const [balance, setBalance] = useState(245.50);
  const [transactions, setTransactions] = useState<Transaction[]>([
    {
      id: '1',
      type: 'ride',
      amount: -45,
      date: '2024-01-15T14:30:00',
      description: 'Trajet Casablanca - Maarif',
      status: 'completed',
    },
    {
      id: '2',
      type: 'deposit',
      amount: 200,
      date: '2024-01-14T09:15:00',
      description: 'Recharge portefeuille',
      status: 'completed',
    },
    {
      id: '3',
      type: 'ride',
      amount: -32.50,
      date: '2024-01-13T18:45:00',
      description: 'Trajet Casa Voyageurs - Gauthier',
      status: 'completed',
    },
    {
      id: '4',
      type: 'promo',
      amount: 50,
      date: '2024-01-12T10:00:00',
      description: 'Code promo BIENVENUE',
      status: 'completed',
    },
    {
      id: '5',
      type: 'ride',
      amount: -28,
      date: '2024-01-11T20:15:00',
      description: 'Trajet Ain Diab - Corniche',
      status: 'completed',
    },
  ]);

  // Charger les données
  const loadData = async () => {
    try {
      const savedBalance = await AsyncStorage.getItem('walletBalance');
      if (savedBalance) {
        setBalance(parseFloat(savedBalance));
      }
      
      const savedTransactions = await AsyncStorage.getItem('transactions');
      if (savedTransactions) {
        setTransactions(JSON.parse(savedTransactions));
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setTimeout(() => setRefreshing(false), 500);
  };

  const handleAction = (action: 'recharge' | 'pay' | 'transfer') => {
    switch (action) {
      case 'recharge':
        navigation.navigate('PaymentMethod', { amount: 0 });
        break;
      case 'pay':
        if (balance <= 0) {
          Alert.alert(
            'Solde insuffisant',
            'Veuillez recharger votre portefeuille',
            [
              { text: 'Annuler', style: 'cancel' },
              { text: 'Recharger', onPress: () => navigation.navigate('PaymentMethod', { amount: 0 }) }
            ]
          );
        } else {
          navigation.navigate('PaymentMethod', { amount: balance });
        }
        break;
      case 'transfer':
        Alert.alert(
          'Transférer',
          'Cette fonctionnalité sera bientôt disponible',
          [{ text: 'OK' }]
        );
        break;
    }
  };

  const handleTransactionPress = (transaction: Transaction) => {
    Alert.alert(
      'Détails de la transaction',
      `${transaction.description}\n\nMontant: ${transaction.amount > 0 ? '+' : ''}${transaction.amount.toFixed(2)} MAD\nDate: ${new Date(transaction.date).toLocaleDateString('fr-FR')}\nStatut: ${transaction.status}`,
      [{ text: 'OK' }]
    );
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'ride': return 'car-outline';
      case 'deposit': return 'wallet-outline';
      case 'refund': return 'refresh-outline';
      case 'promo': return 'gift-outline';
      default: return 'ellipse-outline';
    }
  };

  const getTransactionColor = (type: string, amount: number) => {
    if (type === 'deposit' || type === 'promo' || type === 'refund') {
      return colors.success;
    }
    return amount < 0 ? colors.error : colors.text;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) return "Aujourd'hui";
    if (days === 1) return 'Hier';
    if (days < 7) return `Il y a ${days} jours`;
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const totalDeposits = transactions
    .filter(t => t.amount > 0)
    .reduce((sum, t) => sum + t.amount, 0);

  const totalSpent = Math.abs(transactions
    .filter(t => t.amount < 0)
    .reduce((sum, t) => sum + t.amount, 0));

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.primary }]}>Portefeuille</Text>
        <TouchableOpacity 
          onPress={() => navigation.navigate('PaymentMethod', { amount: 0 })} 
          style={styles.addButton}
        >
          <Ionicons name="add" size={28} color={colors.accent} />
        </TouchableOpacity>
      </View>

      {/* Solde */}
      <View style={[styles.balanceCard, { backgroundColor: colors.accent }]}>
        <Text style={styles.balanceLabel}>Solde disponible</Text>
        <Text style={styles.balanceAmount}>{balance.toFixed(2)} MAD</Text>
        
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Dépensé</Text>
            <Text style={styles.statValue}>{totalSpent.toFixed(2)} MAD</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: 'rgba(255,255,255,0.2)' }]} />
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Rechargé</Text>
            <Text style={styles.statValue}>{totalDeposits.toFixed(2)} MAD</Text>
          </View>
        </View>
      </View>

      {/* Actions rapides */}
      <View style={styles.quickActions}>
        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: colors.card }]}
          onPress={() => handleAction('recharge')}
          activeOpacity={0.7}
        >
          <View style={[styles.actionIcon, { backgroundColor: colors.accent + '20' }]}>
            <Ionicons name="add" size={22} color={colors.accent} />
          </View>
          <Text style={[styles.actionText, { color: colors.text }]}>Recharger</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: colors.card }]}
          onPress={() => handleAction('pay')}
          activeOpacity={0.7}
        >
          <View style={[styles.actionIcon, { backgroundColor: colors.accent + '20' }]}>
            <Ionicons name="card" size={22} color={colors.accent} />
          </View>
          <Text style={[styles.actionText, { color: colors.text }]}>Payer</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: colors.card }]}
          onPress={() => handleAction('transfer')}
          activeOpacity={0.7}
        >
          <View style={[styles.actionIcon, { backgroundColor: colors.accent + '20' }]}>
            <Ionicons name="send" size={22} color={colors.accent} />
          </View>
          <Text style={[styles.actionText, { color: colors.text }]}>Transférer</Text>
        </TouchableOpacity>
      </View>

      {/* Historique */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            Transactions
          </Text>
          <TouchableOpacity onPress={() => Alert.alert('Info', 'Filtres bientôt disponibles')}>
            <Ionicons name="options-outline" size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <FlatList
          data={transactions}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl 
              refreshing={refreshing} 
              onRefresh={onRefresh}
              tintColor={colors.accent}
            />
          }
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.transactionCard, { 
                backgroundColor: colors.card,
                borderColor: colors.border,
              }]}
              onPress={() => handleTransactionPress(item)}
              activeOpacity={0.7}
            >
              <View style={[styles.transactionIcon, { backgroundColor: colors.accent + '20' }]}>
                <Ionicons 
                  name={getTransactionIcon(item.type)} 
                  size={18} 
                  color={getTransactionColor(item.type, item.amount)} 
                />
              </View>
              
              <View style={styles.transactionInfo}>
                <Text style={[styles.transactionDesc, { color: colors.text }]}>
                  {item.description}
                </Text>
                <Text style={[styles.transactionDate, { color: colors.textSecondary }]}>
                  {formatDate(item.date)}
                </Text>
              </View>

              <View style={styles.transactionRight}>
                <Text style={[
                  styles.transactionAmount, 
                  { color: getTransactionColor(item.type, item.amount) }
                ]}>
                  {item.amount > 0 ? '+' : ''}{item.amount.toFixed(2)}
                </Text>
                {item.status === 'pending' && (
                  <View style={[styles.pendingBadge, { backgroundColor: colors.warning + '20' }]}>
                    <Text style={[styles.pendingText, { color: colors.warning }]}>
                      En cours
                    </Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="wallet-outline" size={48} color={colors.textSecondary} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                Aucune transaction
              </Text>
            </View>
          }
          ListFooterComponent={<View style={{ height: 20 }} />}
        />
      </View>

      {/* Résumé */}
      <View style={[styles.summaryCard, { borderColor: colors.border }]}>
        <View style={styles.summaryRow}>
          <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
            Transactions
          </Text>
          <Text style={[styles.summaryValue, { color: colors.text }]}>
            {transactions.length}
          </Text>
        </View>
        <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
        <View style={styles.summaryRow}>
          <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
            Solde actuel
          </Text>
          <Text style={[styles.summaryValue, { color: colors.accent }]}>
            {balance.toFixed(2)} MAD
          </Text>
        </View>
      </View>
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
  balanceCard: {
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  balanceLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  balanceAmount: {
    color: 'white',
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
    paddingTop: 12,
  },
  stat: {
    alignItems: 'center',
    flex: 1,
  },
  statDivider: {
    width: 1,
  },
  statLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 10,
    marginBottom: 2,
  },
  statValue: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginHorizontal: 20,
    marginBottom: 24,
    gap: 10,
  },
  actionButton: {
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    flex: 1,
  },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '500',
  },
  section: {
    flex: 1,
    paddingHorizontal: 20,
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
  transactionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 1,
  },
  transactionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionDesc: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 2,
  },
  transactionDate: {
    fontSize: 10,
  },
  transactionRight: {
    alignItems: 'flex-end',
  },
  transactionAmount: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  pendingBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  pendingText: {
    fontSize: 9,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 14,
    marginTop: 12,
  },
  summaryCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 16,
    borderRadius: 10,
    borderWidth: 1,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  summaryLabel: {
    fontSize: 12,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  summaryDivider: {
    height: 1,
  },
});