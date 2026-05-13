import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';

interface PaymentOption {
  id: string;
  name: string;
  icon: string;
  description: string;
  isAvailable: boolean;
}

export default function PaymentMethodScreen({ navigation, route }: any) {
  const { colors, theme } = useTheme();
  const { amount = 0 } = route.params || {};
  const [selectedMethod, setSelectedMethod] = useState<string>('card');

  const paymentOptions: PaymentOption[] = [
    {
      id: 'card',
      name: 'Carte bancaire',
      icon: 'card-outline',
      description: 'Visa, Mastercard, American Express',
      isAvailable: true,
    },
    {
      id: 'wallet',
      name: 'Portefeuille SafeRide',
      icon: 'wallet-outline',
      description: 'Solde disponible: 245 MAD',
      isAvailable: true,
    },
    {
      id: 'cash',
      name: 'Espèces',
      icon: 'cash-outline',
      description: 'Payer en espèces au chauffeur',
      isAvailable: true,
    },
    {
      id: 'paypal',
      name: 'PayPal',
      icon: 'logo-paypal',
      description: 'Compte PayPal',
      isAvailable: false,
    },
    {
      id: 'applepay',
      name: 'Apple Pay',
      icon: 'logo-apple',
      description: 'Paiement rapide avec Apple',
      isAvailable: false,
    },
  ];

  const handleConfirmPayment = () => {
    if (selectedMethod === 'wallet') {
      // Vérifier le solde (simulé)
      const walletBalance = 245;
      if (amount > walletBalance) {
        Alert.alert(
          'Solde insuffisant',
          `Votre solde est de ${walletBalance} MAD. Rechargez votre portefeuille ou choisissez un autre moyen de paiement.`,
          [
            { text: 'Annuler', style: 'cancel' },
            { 
              text: 'Recharger', 
              onPress: () => navigation.navigate('Wallet')
            }
          ]
        );
        return;
      }

      Alert.alert(
        'Confirmation',
        `Payer ${amount} MAD avec votre portefeuille ?`,
        [
          { text: 'Annuler', style: 'cancel' },
          {
            text: 'Confirmer',
            onPress: () => {
              navigation.navigate('PaymentSuccess', { 
                amount, 
                method: 'wallet',
                message: 'Paiement effectué avec votre portefeuille'
              });
            },
          },
        ]
      );
    } else if (selectedMethod === 'card') {
      navigation.navigate('AddCard', { amount });
    } else if (selectedMethod === 'cash') {
      Alert.alert(
        'Paiement en espèces',
        'Vous paierez directement au chauffeur',
        [
          { text: 'Annuler', style: 'cancel' },
          {
            text: 'Confirmer',
            onPress: () => {
              navigation.navigate('PaymentSuccess', { 
                amount, 
                method: 'cash',
                message: 'Paiement à effectuer en espèces'
              });
            },
          },
        ]
      );
    }
  };

  const handleMethodInfo = (method: PaymentOption) => {
    if (!method.isAvailable) {
      Alert.alert(
        'Bientôt disponible',
        `${method.name} sera disponible dans une prochaine mise à jour.`
      );
    }
  };

  const getMethodIcon = (icon: string, isAvailable: boolean) => {
    return (
      <Ionicons 
        name={icon as any} 
        size={24} 
        color={isAvailable ? colors.accent : colors.textSecondary} 
      />
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.primary }]}>Paiement</Text>
        <View style={{ width: 40 }} />
      </View>

      {amount > 0 && (
        <View style={[styles.amountCard, { 
          backgroundColor: colors.card,
          borderColor: colors.border,
        }]}>
          <Text style={[styles.amountLabel, { color: colors.textSecondary }]}>
            Montant à payer
          </Text>
          <Text style={[styles.amountValue, { color: colors.primary }]}>
            {amount} MAD
          </Text>
          <View style={[styles.amountBadge, { backgroundColor: colors.accent + '20' }]}>
            <Text style={[styles.amountBadgeText, { color: colors.accent }]}>
              TTC
            </Text>
          </View>
        </View>
      )}

      <FlatList
        data={paymentOptions}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.methodCard,
              { 
                backgroundColor: colors.card,
                borderColor: selectedMethod === item.id && item.isAvailable ? colors.accent : colors.border,
                borderWidth: 1,
                opacity: item.isAvailable ? 1 : 0.7,
              }
            ]}
            onPress={() => {
              if (item.isAvailable) {
                setSelectedMethod(item.id);
              } else {
                handleMethodInfo(item);
              }
            }}
            activeOpacity={0.7}
          >
            <View style={styles.methodLeft}>
              <View style={[styles.iconContainer, { 
                backgroundColor: item.isAvailable ? colors.accent + '20' : colors.border + '40',
              }]}>
                {getMethodIcon(item.icon, item.isAvailable)}
              </View>
              
              <View style={styles.methodInfo}>
                <Text style={[
                  styles.methodName, 
                  { color: item.isAvailable ? colors.text : colors.textSecondary }
                ]}>
                  {item.name}
                </Text>
                <Text style={[styles.methodDescription, { color: colors.textSecondary }]}>
                  {item.description}
                </Text>
              </View>
            </View>

            {!item.isAvailable ? (
              <View style={[styles.comingSoonBadge, { backgroundColor: colors.border }]}>
                <Text style={[styles.comingSoonText, { color: colors.textSecondary }]}>
                  Bientôt
                </Text>
              </View>
            ) : (
              <View style={[
                styles.radioButton,
                { 
                  borderColor: selectedMethod === item.id ? colors.accent : colors.border,
                }
              ]}>
                {selectedMethod === item.id && (
                  <View style={[styles.radioInner, { backgroundColor: colors.accent }]} />
                )}
              </View>
            )}
          </TouchableOpacity>
        )}
      />

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.confirmButton, { backgroundColor: colors.accent }]}
          onPress={handleConfirmPayment}
          activeOpacity={0.8}
        >
          <Text style={styles.confirmButtonText}>
            Payer {amount > 0 ? `${amount} MAD` : ''}
          </Text>
        </TouchableOpacity>

        <View style={styles.securityContainer}>
          <Ionicons name="lock-closed" size={14} color={colors.textSecondary} />
          <Text style={[styles.securityText, { color: colors.textSecondary }]}>
            Paiement 100% sécurisé
          </Text>
        </View>

        <View style={styles.paymentMethods}>
          <Ionicons name="card" size={24} color={colors.textSecondary} />
<Ionicons name="card-outline" size={24} color={colors.textSecondary} />
          <Ionicons name="card-outline" size={24} color={colors.textSecondary} />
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
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  amountCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    position: 'relative',
  },
  amountLabel: {
    fontSize: 12,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  amountValue: {
    fontSize: 28,
    fontWeight: '700',
  },
  amountBadge: {
    position: 'absolute',
    top: 8,
    right: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  amountBadgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  methodCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
  },
  methodLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  methodInfo: {
    flex: 1,
  },
  methodName: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  methodDescription: {
    fontSize: 11,
  },
  comingSoonBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  comingSoonText: {
    fontSize: 10,
    fontWeight: '500',
    fontStyle: 'italic',
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  confirmButton: {
    height: 52,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  confirmButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  securityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 16,
  },
  securityText: {
    fontSize: 11,
  },
  paymentMethods: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
  },
});