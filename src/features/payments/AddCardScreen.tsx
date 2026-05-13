import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ScrollView,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';

export default function AddCardScreen({ navigation }: any) {
  const { colors, theme } = useTheme();
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [saveCard, setSaveCard] = useState(true);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const formatCardNumber = (text: string) => {
    const cleaned = text.replace(/\s/g, '');
    const matches = cleaned.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];

    for (let i = 0; i < match.length; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    return parts.length ? parts.join(' ') : text;
  };

  const formatExpiry = (text: string) => {
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.length >= 2) {
      return cleaned.substring(0, 2) + '/' + cleaned.substring(2, 4);
    }
    return cleaned;
  };

  const detectCardType = (number: string) => {
    const cleaned = number.replace(/\s/g, '');
    if (cleaned.startsWith('4')) return 'Visa';
    if (cleaned.startsWith('5')) return 'Mastercard';
    if (cleaned.startsWith('3')) return 'American Express';
    return 'Carte';
  };

  const validateForm = () => {
    if (!cardNumber || !cardName || !expiryDate || !cvv) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return false;
    }

    const cleanedNumber = cardNumber.replace(/\s/g, '');
    if (cleanedNumber.length < 15 || cleanedNumber.length > 16) {
      Alert.alert('Erreur', 'Numéro de carte invalide');
      return false;
    }

    if (cvv.length < 3 || cvv.length > 4) {
      Alert.alert('Erreur', 'Code CVV invalide');
      return false;
    }

    const [month, year] = expiryDate.split('/');
    const currentYear = new Date().getFullYear() % 100;
    const currentMonth = new Date().getMonth() + 1;

    if (parseInt(month) < 1 || parseInt(month) > 12) {
      Alert.alert('Erreur', 'Mois d\'expiration invalide');
      return false;
    }

    if (parseInt(year) < currentYear || (parseInt(year) === currentYear && parseInt(month) < currentMonth)) {
      Alert.alert('Erreur', 'Carte expirée');
      return false;
    }

    return true;
  };

  const handleAddCard = () => {
    if (!validateForm()) return;

    Alert.alert(
      'Succès',
      'Carte ajoutée avec succès',
      [{ text: 'OK', onPress: () => navigation.goBack() }]
    );
  };

  const handleCancel = () => {
    Alert.alert(
      'Annuler',
      'Voulez-vous vraiment annuler ?',
      [
        { text: 'Non', style: 'cancel' },
        { text: 'Oui', onPress: () => navigation.goBack() }
      ]
    );
  };

  const clearField = (field: string) => {
    switch (field) {
      case 'cardNumber':
        setCardNumber('');
        break;
      case 'cardName':
        setCardName('');
        break;
      case 'expiryDate':
        setExpiryDate('');
        break;
      case 'cvv':
        setCvv('');
        break;
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />
      
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={handleCancel} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.primary} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.primary }]}>Nouvelle carte</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Preview de la carte */}
          <View style={[styles.cardPreview, { backgroundColor: colors.primary }]}>
            <View style={styles.cardHeader}>
              <View style={styles.cardHeaderLeft}>
                <Ionicons name="card" size={28} color="white" />
                <Text style={styles.cardBrand}>
                  {detectCardType(cardNumber)}
                </Text>
              </View>
              {cardNumber && (
                <Ionicons name="checkmark-circle" size={24} color={colors.accent} />
              )}
            </View>
            
            <Text style={styles.cardNumber}>
              {cardNumber || '•••• •••• •••• ••••'}
            </Text>
            
            <View style={styles.cardFooter}>
              <View>
                <Text style={styles.cardLabel}>Titulaire</Text>
                <Text style={styles.cardValue} numberOfLines={1}>
                  {cardName.toUpperCase() || 'VOTRE NOM'}
                </Text>
              </View>
              <View>
                <Text style={styles.cardLabel}>Expire</Text>
                <Text style={styles.cardValue}>
                  {expiryDate || 'MM/AA'}
                </Text>
              </View>
            </View>
          </View>

          {/* Formulaire */}
          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>
                Numéro de carte
              </Text>
              <View style={[
                styles.inputWrapper, 
                { 
                  borderColor: focusedField === 'cardNumber' ? colors.accent : colors.border,
                  backgroundColor: colors.card,
                }
              ]}>
                <Ionicons name="card-outline" size={20} color={colors.textSecondary} />
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  placeholder="1234 5678 9012 3456"
                  placeholderTextColor={colors.textSecondary}
                  value={cardNumber}
                  onChangeText={(text) => setCardNumber(formatCardNumber(text))}
                  keyboardType="numeric"
                  maxLength={19}
                  onFocus={() => setFocusedField('cardNumber')}
                  onBlur={() => setFocusedField(null)}
                />
                {cardNumber.length > 0 && (
                  <TouchableOpacity onPress={() => clearField('cardNumber')}>
                    <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>
                Nom du titulaire
              </Text>
              <View style={[
                styles.inputWrapper, 
                { 
                  borderColor: focusedField === 'cardName' ? colors.accent : colors.border,
                  backgroundColor: colors.card,
                }
              ]}>
                <Ionicons name="person-outline" size={20} color={colors.textSecondary} />
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  placeholder="JEAN DUPONT"
                  placeholderTextColor={colors.textSecondary}
                  value={cardName}
                  onChangeText={setCardName}
                  autoCapitalize="characters"
                  onFocus={() => setFocusedField('cardName')}
                  onBlur={() => setFocusedField(null)}
                />
                {cardName.length > 0 && (
                  <TouchableOpacity onPress={() => clearField('cardName')}>
                    <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>
                  Expiration
                </Text>
                <View style={[
                  styles.inputWrapper, 
                  { 
                    borderColor: focusedField === 'expiryDate' ? colors.accent : colors.border,
                    backgroundColor: colors.card,
                  }
                ]}>
                  <Ionicons name="calendar-outline" size={20} color={colors.textSecondary} />
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    placeholder="MM/AA"
                    placeholderTextColor={colors.textSecondary}
                    value={expiryDate}
                    onChangeText={(text) => setExpiryDate(formatExpiry(text))}
                    keyboardType="numeric"
                    maxLength={5}
                    onFocus={() => setFocusedField('expiryDate')}
                    onBlur={() => setFocusedField(null)}
                  />
                  {expiryDate.length > 0 && (
                    <TouchableOpacity onPress={() => clearField('expiryDate')}>
                      <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
                    </TouchableOpacity>
                  )}
                </View>
              </View>

              <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>
                  CVV
                </Text>
                <View style={[
                  styles.inputWrapper, 
                  { 
                    borderColor: focusedField === 'cvv' ? colors.accent : colors.border,
                    backgroundColor: colors.card,
                  }
                ]}>
                  <Ionicons name="lock-closed-outline" size={20} color={colors.textSecondary} />
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    placeholder="123"
                    placeholderTextColor={colors.textSecondary}
                    value={cvv}
                    onChangeText={setCvv}
                    keyboardType="numeric"
                    maxLength={4}
                    secureTextEntry
                    onFocus={() => setFocusedField('cvv')}
                    onBlur={() => setFocusedField(null)}
                  />
                  {cvv.length > 0 && (
                    <TouchableOpacity onPress={() => clearField('cvv')}>
                      <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </View>

            <TouchableOpacity 
              style={styles.saveCardRow}
              onPress={() => setSaveCard(!saveCard)}
              activeOpacity={0.7}
            >
              <View style={[
                styles.checkbox,
                { 
                  borderColor: saveCard ? colors.accent : colors.border,
                  backgroundColor: saveCard ? colors.accent : 'transparent',
                }
              ]}>
                {saveCard && <Ionicons name="checkmark" size={16} color="white" />}
              </View>
              <Text style={[styles.saveCardText, { color: colors.text }]}>
                Enregistrer pour les prochains paiements
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.addButton, { backgroundColor: colors.accent }]}
              onPress={handleAddCard}
              activeOpacity={0.8}
            >
              <Text style={styles.addButtonText}>Ajouter la carte</Text>
            </TouchableOpacity>

            <View style={styles.securityContainer}>
              <Ionicons name="lock-closed" size={14} color={colors.textSecondary} />
              <Text style={[styles.securityText, { color: colors.textSecondary }]}>
                Paiement 100% sécurisé
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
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
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  cardPreview: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 24,
    height: 180,
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardBrand: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  cardNumber: {
    color: 'white',
    fontSize: 20,
    fontWeight: '500',
    letterSpacing: 2,
    textAlign: 'center',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 10,
  },
  cardValue: {
    color: 'white',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
    maxWidth: 120,
  },
  form: {
    flex: 1,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 48,
  },
  input: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    padding: 0,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  saveCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveCardText: {
    fontSize: 13,
    flex: 1,
  },
  addButton: {
    height: 52,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  addButtonText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '600',
  },
  securityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  securityText: {
    fontSize: 11,
  },
});