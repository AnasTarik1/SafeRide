import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeType = 'light' | 'dark';

export interface ThemeContextType {
  theme: ThemeType;
  toggleTheme: () => void;
  colors: typeof lightColors;
}

// Palette Uber minimaliste
export const lightColors = {
  primary: '#000000',      // Noir Uber
  secondary: '#333333',     // Gris foncé
  accent: '#06C167',        // Vert Uber signature
  background: '#FFFFFF',    // Blanc pur
  card: '#F8F8F8',         // Gris très clair pour les cartes
  text: '#000000',         // Texte principal noir
  textSecondary: '#757575', // Texte secondaire gris
  border: '#E0E0E0',       // Bordures légères
  error: '#DC3545',        // Rouge pour erreurs
  success: '#06C167',       // Vert pour succès
  warning: '#FFC107',       // Jaune pour avertissements
  inactive: '#9E9E9E',      // Gris pour éléments inactifs
};

export const darkColors = {
  primary: '#FFFFFF',       // Blanc en mode sombre
  secondary: '#CCCCCC',     // Gris clair
  accent: '#06C167',        // Vert Uber (gardé)
  background: '#121212',    // Fond sombre
  card: '#1E1E1E',         // Cartes légèrement plus claires
  text: '#FFFFFF',         // Texte blanc
  textSecondary: '#AAAAAA', // Texte secondaire gris clair
  border: '#333333',       // Bordures sombres
  error: '#DC3545',        // Rouge gardé
  success: '#06C167',       // Vert gardé
  warning: '#FFC107',       // Jaune gardé
  inactive: '#666666',      // Gris moyen
};

const ThemeContext = createContext<ThemeContextType>({
  theme: 'light',
  toggleTheme: () => {},
  colors: lightColors,
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeType>('light');

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem('theme');
      if (savedTheme) {
        setTheme(savedTheme as ThemeType);
      }
    } catch (error) {
      console.error('Error loading theme:', error);
    }
  };

  const toggleTheme = async () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    await AsyncStorage.setItem('theme', newTheme);
  };

  const colors = theme === 'light' ? lightColors : darkColors;

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, colors }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};