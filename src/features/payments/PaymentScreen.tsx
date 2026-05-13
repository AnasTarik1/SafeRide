import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
  RefreshControl,
  Modal,
  TextInput,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';

interface PaymentMethod {
  id: string;
  type: 'card' | 'paypal' | 'applepay';
  last4: string;
  brand: string;
  isDefault: boolean;
  expiryDate?: string;
}

interface Transaction {
  id: string;
  type: 'ride' | 'deposit' | 'refund';
  amount: number;
  date: string;
  description: string;
}

export default function PaymentScreen({ navigation }: any) {
  const { colors, theme } = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const [balance, setBalance] = useState(245);
  const [showAddMoneyModal, setShowAddMoneyModal] = useState(false);
  const [amount, setAmount] = useState('');
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([
    {
      id: '1',
      type: 'card',
      last4: '4242',
      brand: 'Visa',
      isDefault: true,
      expiryDate: '12/25',
    },
    {
      id: '2',
      type: 'card',
      last4: '1234',
      brand: 'Mastercard',
      isDefault: false,
      expiryDate: '08/24',
    },
  ]);

  const [transactions, setTransactions] = useState<Transaction[]>([
    {
      id: '1',
      type: 'ride',
      amount: -45,
      date: "Aujourd'hui, 14:30",
      description: 'Trajet Casablanca',
    },
    {
      id: '2',
      type: 'deposit',
      amount: 200,
      date: 'Hier, 09:15',
      description: 'Recharge portefeuille',
    },
    {
      id: '3',
      type: 'ride',
      amount: -32,
      date: 'Hier, 18:45',
      description: 'Trajet Maarif',
    },
  ]);

  // Recharger les données
  const loadData = async () => {
    try {
      const savedBalance = await AsyncStorage.getItem('walletBalance');
      if (savedBalance) {
        setBalance(parseInt(savedBalance));
      }
      
      const savedCards = await AsyncStorage.getItem('paymentMethods');
      if (savedCards) {
        setPaymentMethods(JSON.parse(savedCards));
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

  const handleAddMoney = () => {
    if (!amount || isNaN(parseInt(amount)) || parseInt(amount) <= 0) {
      Alert.alert('Erreur', 'Veuillez entrer un montant valide');
      return;
    }

    const numAmount = parseInt(amount);
    const newBalance = balance + numAmount;
    setBalance(newBalance);
    
    // Sauvegarder le nouveau solde
    AsyncStorage.setItem('walletBalance', newBalance.toString());
    
    // Ajouter la transaction
    const newTransaction: Transaction = {
      id: Date.now().toString(),
      type: 'deposit',
      amount: numAmount,
      date: 'Maintenant',
      description: 'Recharge portefeuille',
    };
    setTransactions([newTransaction, ...transactions]);
    
    Alert.alert('Succès', `${numAmount} MAD ajoutés à votre portefeuille`);
    setAmount('');
    setShowAddMoneyModal(false);
  };

  const handleSetDefault = async (id: string) => {
    const updated = paymentMethods.map(method => ({
      ...method,
      isDefault: method.id === id,
    }));
    setPaymentMethods(updated);
    await AsyncStorage.setItem('paymentMethods', JSON.stringify(updated));
    Alert.alert('Succès', 'Carte par défaut mise à jour');
  };

  const handleDeleteCard = (id: string) => {
    Alert.alert(
      'Supprimer la carte',
      'Êtes-vous sûr de vouloir supprimer cette carte ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            const updated = paymentMethods.filter(m => m.id !== id);
            setPaymentMethods(updated);
            await AsyncStorage.setItem('paymentMethods', JSON.stringify(updated));
          },
        },
      ]
    );
  };

  const handleViewAllTransactions = () => {
    Alert.alert('Info', 'Historique complet bientôt disponible');
  };

  const getCardIcon = (brand: string) => {
    switch (brand.toLowerCase()) {
      case 'visa':
        return 'card';
      case 'mastercard':
        return 'card-outline';
      default:
        return 'card-outline';
    }
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'ride': return 'car-outline';
      case 'deposit': return 'wallet-outline';
      case 'refund': return 'refresh-outline';
      default: return 'ellipse-outline';
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.primary }]}>Portefeuille</Text>
        <TouchableOpacity 
          onPress={() => navigation.navigate('AddCard')} 
          style={styles.addButton}
        >
          <Ionicons name="add" size={28} color={colors.accent} />
        </TouchableOpacity>
      </View>

      {/* Solde */}
      <View style={[styles.balanceCard, { backgroundColor: colors.accent }]}>
        <View style={styles.balanceHeader}>
          <Ionicons name="wallet-outline" size={24} color="white" />
          <Text style={styles.balanceLabel}>Solde disponible</Text>
        </View>
        <Text style={styles.balanceAmount}>{balance} MAD</Text>
        
        <View style={styles.balanceActions}>
          <TouchableOpacity 
            style={styles.balanceAction}
            onPress={() => setShowAddMoneyModal(true)}
          >
            <Ionicons name="add-circle-outline" size={20} color="white" />
            <Text style={styles.balanceActionText}>Recharger</Text>
          </TouchableOpacity>
          
          <View style={styles.balanceActionDivider} />
          
          <TouchableOpacity 
            style={styles.balanceAction}
            onPress={() => navigation.navigate('PaymentMethod', { amount: balance })}
          >
            <Ionicons name="arrow-up-outline" size={20} color="white" />
            <Text style={styles.balanceActionText}>Payer</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Méthodes de paiement */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            Cartes
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('AddCard')}>
            <Text style={[styles.sectionAction, { color: colors.accent }]}>
              + Ajouter
            </Text>
          </TouchableOpacity>
        </View>
        
        <FlatList
          data={paymentMethods}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl 
              refreshing={refreshing} 
              onRefresh={onRefresh}
              tintColor={colors.accent}
            />
          }
          horizontal
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={[styles.cardItem, { 
              backgroundColor: colors.card,
              borderColor: item.isDefault ? colors.accent : colors.border,
              borderWidth: item.isDefault ? 2 : 1,
            }]}>
              <View style={styles.cardHeader}>
                <Ionicons 
                  name={getCardIcon(item.brand)} 
                  size={24} 
                  color={colors.accent} 
                />
                {item.isDefault && (
                  <View style={[styles.defaultChip, { backgroundColor: colors.accent + '20' }]}>
                    <Text style={[styles.defaultChipText, { color: colors.accent }]}>
                      Par défaut
                    </Text>
                  </View>
                )}
              </View>
              
              <Text style={[styles.cardNumber, { color: colors.text }]}>
                •••• {item.last4}
              </Text>
              
              <View style={styles.cardFooter}>
                <Text style={[styles.cardExpiry, { color: colors.textSecondary }]}>
                  {item.expiryDate}
                </Text>
                <View style={styles.cardActions}>
                  {!item.isDefault && (
                    <TouchableOpacity onPress={() => handleSetDefault(item.id)}>
                      <Ionicons name="checkmark-circle-outline" size={20} color={colors.accent} />
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity onPress={() => handleDeleteCard(item.id)}>
                    <Ionicons name="trash-outline" size={20} color={colors.error} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.emptyCards}>
              <Ionicons name="card-outline" size={32} color={colors.textSecondary} />
              <Text style={[styles.emptyCardsText, { color: colors.textSecondary }]}>
                Aucune carte
              </Text>
            </View>
          }
        />
      </View>

      {/* Transactions récentes */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            Transactions
          </Text>
          <TouchableOpacity onPress={handleViewAllTransactions}>
            <Text style={[styles.sectionAction, { color: colors.accent }]}>
              Voir tout
            </Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={transactions.slice(0, 3)}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={[styles.transactionItem, { borderBottomColor: colors.border }]}>
              <View style={styles.transactionLeft}>
                <View style={[styles.transactionIcon, { backgroundColor: colors.accent + '20' }]}>
                  <Ionicons 
                    name={getTransactionIcon(item.type)} 
                    size={18} 
                    color={item.amount > 0 ? colors.success : colors.text} 
                  />
                </View>
                <View>
                  <Text style={[styles.transactionDesc, { color: colors.text }]}>
                    {item.description}
                  </Text>
                  <Text style={[styles.transactionDate, { color: colors.textSecondary }]}>
                    {item.date}
                  </Text>
                </View>
              </View>
              <Text style={[
                styles.transactionAmount,
                { color: item.amount > 0 ? colors.success : colors.text }
              ]}>
                {item.amount > 0 ? '+' : ''}{item.amount} MAD
              </Text>
            </View>
          )}
        />
      </View>

      {/* Modal pour ajouter de l'argent */}
      <Modal
        visible={showAddMoneyModal}
        transparent={true}
        animationType="slide"
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.background }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.primary }]}>
                Recharger
              </Text>
              <TouchableOpacity onPress={() => setShowAddMoneyModal(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <Text style={[styles.modalLabel, { color: colors.textSecondary }]}>
                Montant
              </Text>
              
              <TextInput
                style={[styles.modalInput, { 
                  backgroundColor: colors.card,
                  color: colors.text,
                  borderColor: colors.border,
                }]}
                placeholder="0 MAD"
                placeholderTextColor={colors.textSecondary}
                value={amount}
                onChangeText={setAmount}
                keyboardType="numeric"
                autoFocus
              />

              <View style={styles.suggestedAmounts}>
                {[50, 100, 200, 500].map((suggested) => (
                  <TouchableOpacity
                    key={suggested}
                    style={[styles.suggestedButton, { 
                      borderColor: colors.border,
                      backgroundColor: amount === suggested.toString() ? colors.accent + '20' : 'transparent',
                    }]}
                    onPress={() => setAmount(suggested.toString())}
                  >
                    <Text style={[styles.suggestedText, { 
                      color: amount === suggested.toString() ? colors.accent : colors.text 
                    }]}>
                      {suggested} MAD
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity
                style={[styles.confirmButton, { backgroundColor: colors.accent }]}
                onPress={handleAddMoney}
                activeOpacity={0.8}
              >
                <Text style={styles.confirmButtonText}>Confirmer</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelModalButton}
                onPress={() => setShowAddMoneyModal(false)}
              >
                <Text style={[styles.cancelModalText, { color: colors.textSecondary }]}>
                  Annuler
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  balanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  balanceLabel: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
    fontWeight: '500',
  },
  balanceAmount: {
    color: 'white',
    fontSize: 36,
    fontWeight: '700',
    marginBottom: 16,
  },
  balanceActions: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
    paddingTop: 12,
  },
  balanceAction: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  balanceActionText: {
    color: 'white',
    fontSize: 13,
    fontWeight: '500',
  },
  balanceActionDivider: {
    width: 1,
    height: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  section: {
    marginBottom: 24,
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
  sectionAction: {
    fontSize: 12,
    fontWeight: '500',
  },
  cardItem: {
    width: 160,
    padding: 14,
    borderRadius: 12,
    marginRight: 12,
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  defaultChip: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  defaultChipText: {
    fontSize: 9,
    fontWeight: '600',
  },
  cardNumber: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardExpiry: {
    fontSize: 11,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
  },
  emptyCards: {
    width: 120,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  emptyCardsText: {
    fontSize: 11,
    marginTop: 6,
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  transactionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  transactionDesc: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 2,
  },
  transactionDate: {
    fontSize: 10,
  },
  transactionAmount: {
    fontSize: 14,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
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
  modalBody: {
    gap: 20,
  },
  modalLabel: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: -10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  modalInput: {
    height: 50,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  suggestedAmounts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  suggestedButton: {
    flex: 1,
    minWidth: '45%',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
  },
  suggestedText: {
    fontSize: 13,
    fontWeight: '600',
  },
  confirmButton: {
    height: 50,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  confirmButtonText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '600',
  },
  cancelModalButton: {
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelModalText: {
    fontSize: 14,
  },
});