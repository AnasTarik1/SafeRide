import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  SafeAreaView,
  StatusBar,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';

interface Goal {
  id: string;
  title: string;
  target: number;
  current: number;
  unit: string;
  icon: string;
}

export default function DailyGoalsScreen({ navigation }: any) {
  const { colors, theme } = useTheme();
  const [autoGoals, setAutoGoals] = useState(true);
  const [selectedDay, setSelectedDay] = useState('today');

  const days = [
    { id: 'today', label: "Aujourd'hui" },
    { id: 'tomorrow', label: 'Demain' },
    { id: 'week', label: 'Cette semaine' },
  ];

  const goals: Goal[] = [
    {
      id: '1',
      title: 'Gains',
      target: 600,
      current: 450,
      unit: 'MAD',
      icon: 'cash-outline',
    },
    {
      id: '2',
      title: 'Trajets',
      target: 15,
      current: 9,
      unit: 'courses',
      icon: 'car-outline',
    },
    {
      id: '3',
      title: 'Heures en ligne',
      target: 8,
      current: 5,
      unit: 'heures',
      icon: 'time-outline',
    },
    {
      id: '4',
      title: 'Note moyenne',
      target: 4.8,
      current: 4.7,
      unit: '/5',
      icon: 'star-outline',
    },
  ];

  const suggestions = [
    {
      id: '1',
      text: 'Conduire entre 17h et 20h pour augmenter tes gains de 30%',
      icon: 'trending-up',
    },
    {
      id: '2',
      text: 'La zone Gauthier est très active, 5 courses en attente',
      icon: 'location',
    },
    {
      id: '3',
      text: '3 passagers t\'ont noté 5★ cette semaine !',
      icon: 'star',
    },
  ];

  const getProgressPercentage = (current: number, target: number) => {
    return Math.min((current / target) * 100, 100);
  };

  // FONCTIONS
  const handleDayChange = (day: string) => {
    setSelectedDay(day);
    const messages = {
      today: 'Objectifs du jour affichés',
      tomorrow: 'Objectifs de demain affichés',
      week: 'Objectifs de la semaine affichés'
    };
    Alert.alert('Période changée', messages[day as keyof typeof messages]);
  };

  const handleAutoGoalsToggle = (value: boolean) => {
    setAutoGoals(value);
    Alert.alert(
      'Objectifs automatiques',
      value ? 'Activés' : 'Désactivés'
    );
  };

  const handleGoalPress = (goal: Goal) => {
    Alert.alert(
      goal.title,
      `Objectif: ${goal.current}/${goal.target} ${goal.unit}\nProgression: ${Math.round(getProgressPercentage(goal.current, goal.target))}%`
    );
  };

  const handleCustomize = () => {
    Alert.alert(
      'Personnaliser',
      'Choisissez une option',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Modifier objectifs', onPress: () => Alert.alert('Modification', 'Ouvre l\'éditeur') },
        { text: 'Réinitialiser', onPress: () => Alert.alert('Réinitialisé', 'Objectifs remis à zéro') },
      ]
    );
  };

  const handleSuggestionPress = (suggestion: string) => {
    Alert.alert('Conseil', suggestion);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.primary }]}>Objectifs</Text>
        <TouchableOpacity onPress={handleCustomize} style={styles.settingsButton}>
          <Ionicons name="options-outline" size={22} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Sélecteur de jour */}
      <View style={styles.daySelector}>
        {days.map((day) => (
          <TouchableOpacity
            key={day.id}
            style={[
              styles.dayButton,
              {
                backgroundColor: selectedDay === day.id ? colors.primary : 'transparent',
                borderColor: colors.border,
              }
            ]}
            onPress={() => handleDayChange(day.id)}
          >
            <Text style={[
              styles.dayText,
              { color: selectedDay === day.id ? colors.background : colors.textSecondary }
            ]}>
              {day.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Objectifs automatiques */}
      <View style={[styles.autoGoalCard, { borderColor: colors.border }]}>
        <View style={styles.autoGoalHeader}>
          <View style={styles.autoGoalLeft}>
            <Ionicons name="flash-outline" size={20} color={colors.primary} />
            <Text style={[styles.autoGoalTitle, { color: colors.primary }]}>
              Objectifs auto
            </Text>
          </View>
          <Switch
            value={autoGoals}
            onValueChange={handleAutoGoalsToggle}
            trackColor={{ false: colors.border, true: colors.accent }}
            thumbColor={colors.background}
          />
        </View>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Liste des objectifs */}
        {goals.map((goal) => {
          const progress = getProgressPercentage(goal.current, goal.target);
          return (
            <TouchableOpacity
              key={goal.id}
              style={[styles.goalCard, { borderColor: colors.border }]}
              onPress={() => handleGoalPress(goal)}
            >
              <View style={styles.goalHeader}>
                <View style={styles.goalInfo}>
                  <Text style={[styles.goalTitle, { color: colors.textSecondary }]}>
                    {goal.title}
                  </Text>
                  <Text style={[styles.goalValue, { color: colors.primary }]}>
                    {goal.current} / {goal.target} {goal.unit}
                  </Text>
                </View>
                <Text style={[styles.goalPercentage, { color: colors.accent }]}>
                  {Math.round(progress)}%
                </Text>
              </View>

              <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
                <View 
                  style={[
                    styles.progressFill, 
                    { 
                      backgroundColor: colors.accent,
                      width: `${progress}%` 
                    }
                  ]} 
                />
              </View>
            </TouchableOpacity>
          );
        })}

        {/* Suggestions */}
        <View style={styles.suggestionsSection}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>
            Suggestions
          </Text>
          
          {suggestions.map((suggestion) => (
            <TouchableOpacity
              key={suggestion.id}
              style={[styles.suggestionCard, { borderColor: colors.border }]}
              onPress={() => handleSuggestionPress(suggestion.text)}
            >
              <Ionicons name={suggestion.icon as any} size={20} color={colors.primary} />
              <Text style={[styles.suggestionText, { color: colors.textSecondary }]}>
                {suggestion.text}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Bouton personnaliser */}
        <TouchableOpacity 
          style={[styles.customizeButton, { borderColor: colors.primary }]}
          onPress={handleCustomize}
        >
          <Text style={[styles.customizeText, { color: colors.primary }]}>
            Personnaliser
          </Text>
          <Ionicons name="arrow-forward" size={16} color={colors.primary} />
        </TouchableOpacity>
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
  settingsButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  daySelector: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  dayButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
  },
  dayText: {
    fontSize: 13,
    fontWeight: '500',
  },
  autoGoalCard: {
    marginHorizontal: 20,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 20,
  },
  autoGoalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  autoGoalLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  autoGoalTitle: {
    fontSize: 14,
    fontWeight: '500',
  },
  goalCard: {
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  goalInfo: {
    flex: 1,
  },
  goalTitle: {
    fontSize: 13,
    marginBottom: 4,
  },
  goalValue: {
    fontSize: 15,
    fontWeight: '600',
  },
  goalPercentage: {
    fontSize: 16,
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
  suggestionsSection: {
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 12,
  },
  suggestionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    gap: 12,
    borderWidth: 1,
  },
  suggestionText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  customizeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    borderWidth: 1,
    borderRadius: 8,
    padding: 14,
    gap: 8,
    marginTop: 8,
    marginBottom: 20,
  },
  customizeText: {
    fontSize: 14,
    fontWeight: '500',
  },
});