import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  StatusBar,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';

export default function PaymentSuccessScreen({ navigation, route }: any) {
  const { colors, theme } = useTheme();
  const { amount, method, message } = route.params || { 
    amount: 0, 
    method: 'card',
    message: 'Paiement effectué avec succès'
  };
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    // Animation d'entrée
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }),
    ]).start();

    // Redirection automatique après 5 secondes
    const timer = setTimeout(() => {
      navigateHome();
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  const navigateHome = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'HomePassenger' }],
    });
  };

  const getMethodText = () => {
    switch (method) {
      case 'wallet': return 'portefeuille';
      case 'cash': return 'espèces';
      case 'card': return 'carte bancaire';
      default: return method;
    }
  };

  const getMethodIcon = () => {
    switch (method) {
      case 'wallet': return 'wallet-outline';
      case 'cash': return 'cash-outline';
      case 'card': return 'card-outline';
      default: return 'card-outline';
    }
  };

  const handleViewReceipt = () => {
    Alert.alert(
      'Reçu envoyé',
      'Le reçu a été envoyé à votre adresse email',
      [{ text: 'OK' }]
    );
  };

  const handleShareReceipt = () => {
    Alert.alert(
      'Partager',
      'Choisissez une option',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Envoyer par email', onPress: handleViewReceipt },
        { text: 'Télécharger PDF', onPress: () => Alert.alert('PDF', 'Téléchargement simulé') },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />
      
      <Animated.View 
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }]
          }
        ]}
      >
        <View style={[styles.iconContainer, { backgroundColor: colors.accent + '20' }]}>
          <Ionicons name="checkmark-circle" size={80} color={colors.accent} />
        </View>

        <Text style={[styles.title, { color: colors.primary }]}>
          Paiement réussi !
        </Text>

        <Text style={[styles.amount, { color: colors.accent }]}>
          {amount} MAD
        </Text>

        <View style={[styles.methodBadge, { backgroundColor: colors.card }]}>
          <Ionicons name={getMethodIcon()} size={16} color={colors.accent} />
          <Text style={[styles.methodText, { color: colors.textSecondary }]}>
            Payé par {getMethodText()}
          </Text>
        </View>

        <View style={[styles.receiptCard, { 
          backgroundColor: colors.card,
          borderColor: colors.border,
        }]}>
          <View style={styles.receiptHeader}>
            <Ionicons name="receipt-outline" size={20} color={colors.accent} />
            <Text style={[styles.receiptHeaderText, { color: colors.text }]}>
              Détails du paiement
            </Text>
          </View>

          <View style={styles.receiptRow}>
            <Text style={[styles.receiptLabel, { color: colors.textSecondary }]}>
              Date
            </Text>
            <Text style={[styles.receiptValue, { color: colors.text }]}>
              {new Date().toLocaleDateString('fr-FR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
              })}
            </Text>
          </View>

          <View style={[styles.receiptDivider, { backgroundColor: colors.border }]} />

          <View style={styles.receiptRow}>
            <Text style={[styles.receiptLabel, { color: colors.textSecondary }]}>
              Heure
            </Text>
            <Text style={[styles.receiptValue, { color: colors.text }]}>
              {new Date().toLocaleTimeString('fr-FR', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Text>
          </View>

          <View style={[styles.receiptDivider, { backgroundColor: colors.border }]} />

          <View style={styles.receiptRow}>
            <Text style={[styles.receiptLabel, { color: colors.textSecondary }]}>
              Transaction
            </Text>
            <Text style={[styles.receiptValue, { color: colors.text }]}>
              #SR{Math.floor(Math.random() * 1000000)}
            </Text>
          </View>

          <View style={[styles.receiptDivider, { backgroundColor: colors.border }]} />

          <View style={styles.receiptRow}>
            <Text style={[styles.receiptLabel, { color: colors.textSecondary }]}>
              Statut
            </Text>
            <View style={styles.statusBadge}>
              <View style={[styles.statusDot, { backgroundColor: colors.success }]} />
              <Text style={[styles.statusText, { color: colors.success }]}>
                Confirmé
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionButton, { borderColor: colors.border }]}
            onPress={handleViewReceipt}
          >
            <Ionicons name="document-text-outline" size={20} color={colors.accent} />
            <Text style={[styles.actionButtonText, { color: colors.accent }]}>
              Reçu
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { borderColor: colors.border }]}
            onPress={handleShareReceipt}
          >
            <Ionicons name="share-outline" size={20} color={colors.accent} />
            <Text style={[styles.actionButtonText, { color: colors.accent }]}>
              Partager
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.redirectText, { color: colors.textSecondary }]}>
          Redirection automatique dans 5 secondes...
        </Text>
      </Animated.View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.homeButton, { backgroundColor: colors.card }]}
          onPress={navigateHome}
          activeOpacity={0.7}
        >
          <Ionicons name="home-outline" size={20} color={colors.primary} />
          <Text style={[styles.homeButtonText, { color: colors.primary }]}>
            Retour à l'accueil
          </Text>
        </TouchableOpacity>

        <Text style={[styles.footerText, { color: colors.textSecondary }]}>
          Merci pour votre confiance
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  amount: {
    fontSize: 40,
    fontWeight: '800',
    marginBottom: 12,
  },
  methodBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
    marginBottom: 24,
  },
  methodText: {
    fontSize: 13,
  },
  receiptCard: {
    width: '100%',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
  },
  receiptHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  receiptHeaderText: {
    fontSize: 15,
    fontWeight: '600',
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  receiptLabel: {
    fontSize: 13,
  },
  receiptValue: {
    fontSize: 13,
    fontWeight: '600',
  },
  receiptDivider: {
    height: 1,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    borderWidth: 1,
    gap: 6,
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '500',
  },
  redirectText: {
    fontSize: 12,
    textAlign: 'center',
  },
  footer: {
    padding: 20,
    alignItems: 'center',
  },
  homeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 30,
    width: '100%',
    marginBottom: 12,
  },
  homeButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  footerText: {
    fontSize: 11,
  },
});