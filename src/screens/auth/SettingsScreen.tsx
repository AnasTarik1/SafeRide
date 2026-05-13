import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, View, Text, TouchableOpacity, SafeAreaView, 
  Alert, ScrollView, StatusBar, Linking 
} from 'react-native';
import { auth, db } from '../../config/firebase';
import { signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../features/theme/ThemeContext';

export default function SettingsScreen({ navigation }: any) {
  const { colors, theme, toggleTheme } = useTheme();
  const user = auth.currentUser;
  const [userName, setUserName] = useState<string>('');
  const [userRole, setUserRole] = useState<string>('passenger');

  useEffect(() => {
    const fetchUserData = async () => {
      if (user) {
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
          setUserName(userDoc.data().name);
          setUserRole(userDoc.data().role);
        }
      }
    };
    fetchUserData();
  }, [user]);

  const handleLogout = () => {
    Alert.alert("Déconnexion", "Voulez-vous vraiment quitter SafeRide ?", [
      { text: "Annuler", style: "cancel" },
      { text: "Déconnexion", style: "destructive", onPress: () => signOut(auth) }
    ]);
  };

  const handleMenuPress = (route: string, title: string) => {
    if (title === "Support") {
      Linking.openURL('mailto:support@saferide.ma');
    } else if (route) {
      navigation.navigate(route);
    } else {
      Alert.alert(title, `La section ${title} sera disponible dans la prochaine mise à jour.`);
    }
  };

  const renderMenuItem = (icon: any, title: string, route: string, subtitle?: string) => (
    <TouchableOpacity 
      style={[styles.menuItem, { borderBottomColor: colors.border }]} 
      onPress={() => handleMenuPress(route, title)}
    >
      <View style={styles.menuIconContainer}>
        <Ionicons name={icon} size={22} color={colors.primary} />
      </View>
      <View style={styles.menuTextContainer}>
        <Text style={[styles.menuTitle, { color: colors.text }]}>{title}</Text>
        {subtitle && <Text style={[styles.menuSubtitle, { color: colors.textSecondary }]}>{subtitle}</Text>}
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />
      <ScrollView showsVerticalScrollIndicator={false}>
        
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Compte</Text>
          <TouchableOpacity onPress={toggleTheme}>
            <Ionicons 
              name={theme === 'dark' ? 'sunny-outline' : 'moon-outline'} 
              size={24} 
              color={colors.text} 
            />
          </TouchableOpacity>
        </View>

        {/* PROFIL */}
        <TouchableOpacity 
          style={styles.profileSection}
          onPress={() => Alert.alert("Profil", "Modifier vos informations personnelles.")}
        >
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>
              {userName ? userName.charAt(0).toUpperCase() : user?.email?.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={[styles.userName, { color: colors.text }]}>{userName || "Utilisateur SafeRide"}</Text>
            <Text style={[styles.userEmail, { color: colors.textSecondary }]}>{user?.email}</Text>
            <View style={[styles.ratingBadge, { backgroundColor: colors.card }]}>
              <Ionicons name="star" size={12} color={colors.accent} />
              <Text style={[styles.ratingText, { color: colors.text }]}>4.9</Text>
            </View>
          </View>
        </TouchableOpacity>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        {/* PRÉFÉRENCES */}
        <View style={styles.menuSection}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Préférences</Text>
          {renderMenuItem("musical-notes-outline", "Musique", "MusicPreferences", "Style préféré")}
          {renderMenuItem("thermometer-outline", "Température", "RidePreferences", "22°C • Climatisation")}
          {renderMenuItem("chatbubbles-outline", "Discussion", "", "Préférence de conversation")}
        </View>

        {/* PARAMÈTRES */}
        <View style={styles.menuSection}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Paramètres</Text>
          {renderMenuItem("notifications-outline", "Notifications", "", "Activées")}
          {renderMenuItem("shield-checkmark-outline", "Sécurité", "", "CODE PIN actif")}
          {renderMenuItem("language-outline", "Langue", "", "Français")}
          {renderMenuItem("document-text-outline", "Conditions d'utilisation", "", "Lire")}
          {renderMenuItem("help-circle-outline", "Support", "", "support@saferide.ma")}
        </View>

        {/* OBJECTIFS (visible seulement pour chauffeurs) */}
        {userRole === 'driver' && (
          <View style={styles.menuSection}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Performance</Text>
            {renderMenuItem("flag-outline", "Objectifs", "DailyGoals", "Objectifs quotidiens")}
          </View>
        )}

        {/* BOUTON DÉCONNEXION */}
        <TouchableOpacity style={[styles.logoutBtn, { backgroundColor: colors.error + '20' }]} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color={colors.error} />
          <Text style={[styles.logoutText, { color: colors.error }]}>Se déconnecter</Text>
        </TouchableOpacity>

        <Text style={[styles.footer, { color: colors.textSecondary }]}>
          SafeRide v1.0.4 • Casablanca
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    paddingHorizontal: 25, 
    paddingTop: 20, 
    paddingBottom: 10 
  },
  title: { fontSize: 34, fontWeight: '900' },
  profileSection: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingHorizontal: 25, 
    paddingVertical: 20 
  },
  avatar: { 
    width: 70, 
    height: 70, 
    borderRadius: 35, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  avatarText: { 
    color: '#FFF', 
    fontSize: 26, 
    fontWeight: 'bold' 
  },
  userInfo: { 
    marginLeft: 20,
    flex: 1,
  },
  userName: { 
    fontSize: 20, 
    fontWeight: '800',
    marginBottom: 4,
  },
  userEmail: { 
    fontSize: 14,
    marginBottom: 8,
  },
  ratingBadge: { 
    flexDirection: 'row', 
    alignItems: 'center',
    paddingHorizontal: 10, 
    paddingVertical: 4, 
    borderRadius: 12, 
    alignSelf: 'flex-start',
    gap: 4,
  },
  ratingText: { 
    fontSize: 12, 
    fontWeight: '700' 
  },
  divider: { 
    height: 8, 
    marginVertical: 10 
  },
  menuSection: { 
    paddingVertical: 10 
  },
  sectionTitle: { 
    fontSize: 18, 
    fontWeight: '800', 
    marginLeft: 25, 
    marginBottom: 15 
  },
  menuItem: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingVertical: 18, 
    paddingHorizontal: 25,
    borderBottomWidth: 1,
  },
  menuIconContainer: { 
    width: 30 
  },
  menuTextContainer: { 
    flex: 1, 
    marginLeft: 15 
  },
  menuTitle: { 
    fontSize: 16, 
    fontWeight: '600' 
  },
  menuSubtitle: { 
    fontSize: 12, 
    marginTop: 2 
  },
  logoutBtn: { 
    flexDirection: 'row', 
    marginHorizontal: 25, 
    marginTop: 30, 
    padding: 18, 
    borderRadius: 15, 
    alignItems: 'center', 
    justifyContent: 'center', 
    gap: 10 
  },
  logoutText: { 
    fontWeight: '800', 
    fontSize: 16 
  },
  footer: { 
    textAlign: 'center', 
    fontSize: 10, 
    marginTop: 20, 
    marginBottom: 40 
  }
});