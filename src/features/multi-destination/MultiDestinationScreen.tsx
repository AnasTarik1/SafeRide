import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
  Alert,
  SafeAreaView,
  StatusBar,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';

interface Destination {
  id: string;
  address: string;
  latitude?: number;
  longitude?: number;
  notes?: string;
}

export default function MultiDestinationScreen({ navigation }: any) {
  const { colors, theme } = useTheme();
  const [destinations, setDestinations] = useState<Destination[]>([
    { id: '1', address: 'Ma position actuelle' },
  ]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  // FONCTIONS
  const addDestination = () => {
    if (destinations.length >= 5) {
      Alert.alert('Limite atteinte', 'Vous ne pouvez pas ajouter plus de 5 destinations');
      return;
    }
    const newDest: Destination = {
      id: Date.now().toString(),
      address: `Destination ${destinations.length}`,
    };
    setDestinations([...destinations, newDest]);
  };

  const removeDestination = (id: string) => {
    if (destinations.length <= 1) {
      Alert.alert('Erreur', 'Vous devez avoir au moins une destination');
      return;
    }
    
    Alert.alert(
      'Supprimer',
      'Voulez-vous supprimer cette destination ?',
      [
        { text: 'Annuler', style: 'cancel' },
        { 
          text: 'Supprimer', 
          style: 'destructive',
          onPress: () => {
            setDestinations(destinations.filter(d => d.id !== id));
          }
        }
      ]
    );
  };

  const moveUp = (index: number) => {
    if (index > 0) {
      const newDestinations = [...destinations];
      [newDestinations[index], newDestinations[index - 1]] = 
      [newDestinations[index - 1], newDestinations[index]];
      setDestinations(newDestinations);
    }
  };

  const moveDown = (index: number) => {
    if (index < destinations.length - 1) {
      const newDestinations = [...destinations];
      [newDestinations[index], newDestinations[index + 1]] = 
      [newDestinations[index + 1], newDestinations[index]];
      setDestinations(newDestinations);
    }
  };

  const startEditing = (id: string, address: string) => {
    setEditingId(id);
    setEditText(address);
  };

  const saveEdit = (id: string) => {
    if (editText.trim()) {
      setDestinations(destinations.map(d => 
        d.id === id ? { ...d, address: editText.trim() } : d
      ));
    }
    setEditingId(null);
    setEditText('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText('');
  };

  const handleConfirm = () => {
    const validDestinations = destinations.filter(d => d.id !== '1');
    if (validDestinations.length === 0) {
      Alert.alert('Erreur', 'Ajoutez au moins une destination');
      return;
    }
    
    Alert.alert(
      'Confirmer',
      `Trajet avec ${validDestinations.length} destination${validDestinations.length > 1 ? 's' : ''}`,
      [
        { text: 'Annuler', style: 'cancel' },
        { 
          text: 'Confirmer', 
          onPress: () => {
            navigation.navigate('HomeMap', { 
              multiDestination: validDestinations
            });
          }
        }
      ]
    );
  };

  const resetDestinations = () => {
    Alert.alert(
      'Réinitialiser',
      'Voulez-vous recommencer ?',
      [
        { text: 'Annuler', style: 'cancel' },
        { 
          text: 'Réinitialiser', 
          style: 'destructive',
          onPress: () => {
            setDestinations([{ id: '1', address: 'Ma position actuelle' }]);
          }
        }
      ]
    );
  };

  const getIconForIndex = (index: number) => {
    if (index === 0) return 'location';
    if (index === destinations.length - 1) return 'flag';
    return 'ellipse';
  };

  const getColorForIndex = (index: number) => {
    if (index === 0) return colors.accent;
    if (index === destinations.length - 1) return colors.error;
    return colors.textSecondary;
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />
      
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.primary} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.primary }]}>Multi-destinations</Text>
          <TouchableOpacity onPress={resetDestinations} style={styles.resetButton}>
            <Ionicons name="refresh-outline" size={24} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <Text style={[styles.info, { color: colors.textSecondary }]}>
          {destinations.length}/5 destinations
        </Text>

        <FlatList
          data={destinations}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          renderItem={({ item, index }) => (
            <View style={[styles.destinationCard, { 
              backgroundColor: colors.card,
              borderColor: editingId === item.id ? colors.accent : colors.border,
              borderWidth: editingId === item.id ? 2 : 1,
            }]}>
              <View style={styles.destinationLeft}>
                <View style={[styles.iconContainer, { backgroundColor: getColorForIndex(index) + '20' }]}>
                  <Ionicons 
                    name={getIconForIndex(index)} 
                    size={20} 
                    color={getColorForIndex(index)} 
                  />
                </View>
                
                {editingId === item.id ? (
                  <TextInput
                    style={[styles.editInput, { 
                      color: colors.text,
                      borderColor: colors.accent,
                      backgroundColor: colors.background 
                    }]}
                    value={editText}
                    onChangeText={setEditText}
                    autoFocus
                    onBlur={() => saveEdit(item.id)}
                    onSubmitEditing={() => saveEdit(item.id)}
                    placeholder="Nom de la destination"
                    placeholderTextColor={colors.textSecondary}
                  />
                ) : (
                  <TouchableOpacity 
                    style={styles.addressContainer}
                    onPress={() => startEditing(item.id, item.address)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.address, { color: colors.text }]}>
                      {item.address}
                    </Text>
                    {item.notes && (
                      <Text style={[styles.notes, { color: colors.textSecondary }]}>
                        {item.notes}
                      </Text>
                    )}
                  </TouchableOpacity>
                )}
              </View>

              <View style={styles.actions}>
                {editingId === item.id ? (
                  <TouchableOpacity onPress={cancelEdit}>
                    <Ionicons name="close" size={20} color={colors.error} />
                  </TouchableOpacity>
                ) : (
                  <>
                    {index > 0 && (
                      <>
                        <TouchableOpacity onPress={() => moveUp(index)}>
                          <Ionicons name="arrow-up" size={20} color={colors.textSecondary} />
                        </TouchableOpacity>
                        {index < destinations.length - 1 && (
                          <TouchableOpacity onPress={() => moveDown(index)}>
                            <Ionicons name="arrow-down" size={20} color={colors.textSecondary} />
                          </TouchableOpacity>
                        )}
                        <TouchableOpacity onPress={() => removeDestination(item.id)}>
                          <Ionicons name="close-circle" size={20} color={colors.error} />
                        </TouchableOpacity>
                      </>
                    )}
                    {index === 0 && (
                      <View style={[styles.startBadge, { backgroundColor: colors.accent + '20' }]}>
                        <Text style={[styles.startText, { color: colors.accent }]}>Départ</Text>
                      </View>
                    )}
                  </>
                )}
              </View>
            </View>
          )}
          ListFooterComponent={
            destinations.length < 5 ? (
              <TouchableOpacity 
                style={[styles.addButton, { borderColor: colors.accent }]}
                onPress={addDestination}
              >
                <Ionicons name="add-circle-outline" size={24} color={colors.accent} />
                <Text style={[styles.addButtonText, { color: colors.accent }]}>
                  Ajouter une destination
                </Text>
              </TouchableOpacity>
            ) : null
          }
        />

        {/* Résumé du trajet */}
        {destinations.length > 1 && (
          <View style={[styles.summaryCard, { 
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderWidth: 1,
          }]}>
            <Text style={[styles.summaryTitle, { color: colors.primary }]}>
              Résumé du trajet
            </Text>
            
            <View style={styles.summaryPoints}>
              {destinations.map((dest, idx) => (
                <View key={dest.id} style={styles.summaryPoint}>
                  <View style={[styles.summaryDot, { backgroundColor: getColorForIndex(idx) }]} />
                  <Text style={[styles.summaryText, { color: colors.textSecondary }]} numberOfLines={1}>
                    {dest.address}
                  </Text>
                </View>
              ))}
            </View>

            <View style={[styles.summaryStats, { borderTopColor: colors.border }]}>
              <View style={styles.stat}>
                <Text style={[styles.statValue, { color: colors.primary }]}>
                  {destinations.length}
                </Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                  destinations
                </Text>
              </View>
              <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
              <View style={styles.stat}>
                <Text style={[styles.statValue, { color: colors.primary }]}>
                  ~{destinations.length * 5} min
                </Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                  temps estimé
                </Text>
              </View>
            </View>

            <TouchableOpacity 
              style={[styles.confirmButton, { backgroundColor: colors.accent }]}
              onPress={handleConfirm}
            >
              <Text style={styles.confirmButtonText}>Confirmer le trajet</Text>
            </TouchableOpacity>
          </View>
        )}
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
  resetButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  info: {
    fontSize: 13,
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  destinationCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
  },
  destinationLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  addressContainer: {
    flex: 1,
  },
  address: {
    fontSize: 14,
    fontWeight: '500',
  },
  notes: {
    fontSize: 11,
    marginTop: 2,
  },
  editInput: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  startBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  startText: {
    fontSize: 11,
    fontWeight: '600',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginTop: 10,
    marginBottom: 10,
    gap: 8,
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  summaryCard: {
    marginHorizontal: 20,
    marginTop: 10,
    marginBottom: 20,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  summaryTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 12,
  },
  summaryPoints: {
    marginBottom: 16,
  },
  summaryPoint: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 10,
  },
  summaryText: {
    fontSize: 13,
    flex: 1,
  },
  summaryStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 12,
    borderTopWidth: 1,
  },
  stat: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
  },
  statDivider: {
    width: 1,
    height: 30,
  },
  confirmButton: {
    marginTop: 16,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  confirmButtonText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '600',
  },
});