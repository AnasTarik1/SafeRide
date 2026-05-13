import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Image } from 'react-native';
import { db } from '../../config/firebase'; //
import { doc, onSnapshot, updateDoc } from 'firebase/firestore'; //

export default function SearchingDriverScreen({ route, navigation }: any) {
  const { rideId, price, vehicleType, icon } = route.params;

  useEffect(() => {
    if (rideId) {
      // --- 🚀 DÉBUT DE LA LOGIQUE DÉMO ---
      // On simule une acceptation automatique après 5 secondes pour la soutenance
      const demoTimer = setTimeout(async () => {
        try {
          const rideRef = doc(db, "rides", rideId);
          await updateDoc(rideRef, { 
            driverId: "DEMO_DRIVER_ID_2026", // ID fictif pour la démo
            status: "accepted" // On passe le statut à 'accepted'
          });
        } catch (e) {
          console.error("Erreur simulation démo:", e);
        }
      }, 5000); 
      // --- 🏁 FIN DE LA LOGIQUE DÉMO ---

      // Écoute en temps réel du document de la course
      const unsubscribe = onSnapshot(doc(db, "rides", rideId), (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          
          // Transition dès que le statut change (soit par le driver réel, soit par notre démo)
          if (data.driverId !== "" || data.status === "accepted") {
            navigation.navigate('RideSummary', { 
              rideId, 
              price, 
              vehicleType, 
              icon 
            });
          }
        }
      });

      return () => {
        unsubscribe();
        clearTimeout(demoTimer); // Nettoyage du timer si on quitte l'écran
      };
    }
  }, [rideId]);

  return (
    <View style={styles.container}>
      <Image source={{ uri: icon }} style={styles.carImage} />
      
      <Text style={styles.title}>Recherche de votre chauffeur...</Text>
      <Text style={styles.subTitle}>SafeRide trouve le meilleur trajet pour vous.</Text>
      
      <ActivityIndicator size="large" color="#000" style={{ marginTop: 30 }} />
      
      <View style={styles.priceBadge}>
        <Text style={styles.priceText}>{price}.00 MAD</Text>
      </View>

      <Text style={styles.footerNote}>Simulation de recherche active (5s)...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', padding: 25 },
  carImage: { width: 180, height: 120, resizeMode: 'contain', marginBottom: 20 },
  title: { fontSize: 24, fontWeight: '900', textAlign: 'center', color: '#000' },
  subTitle: { fontSize: 16, color: '#666', textAlign: 'center', marginTop: 12, paddingHorizontal: 20 },
  priceBadge: { marginTop: 40, backgroundColor: '#F3F3F3', paddingHorizontal: 25, paddingVertical: 12, borderRadius: 15 },
  priceText: { fontWeight: '800', fontSize: 20, color: '#000' },
  footerNote: { position: 'absolute', bottom: 50, fontSize: 12, color: '#BDC3C7', textAlign: 'center' }
});