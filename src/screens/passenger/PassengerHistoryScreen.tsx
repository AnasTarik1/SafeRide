import React, { useEffect, useState } from 'react';
import { 
  StyleSheet, View, Text, FlatList, SafeAreaView, ActivityIndicator, 
  TouchableOpacity, Modal, StatusBar, ScrollView 
} from 'react-native';
import { db, auth } from '../../config/firebase'; 
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore'; 
import { Ionicons } from '@expo/vector-icons';

// ✅ Données d'exemples à Casablanca pour ta démonstration
const CASA_MOCK_DATA = [
  { 
    id: 'ride_001', 
    date: '14 Fév 2026', 
    price: 98, 
    vehicleType: 'SafeRideX', 
    status: 'completed',
    pickup: { address: 'Sidi Moumen, Casablanca' }, 
    destination: { address: 'Morocco Mall, Bd de l\'Océan' },
    driverName: 'Youssef',
    carInfo: 'Toyota Corolla • Noir'
  },
  { 
    id: 'ride_002', 
    date: '12 Fév 2026', 
    price: 132, 
    vehicleType: 'Comfort', 
    status: 'completed',
    pickup: { address: 'Gare Casa Voyageurs' }, 
    destination: { address: 'Anfa Place, Bd de la Corniche' },
    driverName: 'Hamza',
    carInfo: 'Dacia Logan • Gris'
  }
];

export default function PassengerHistoryScreen() {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRide, setSelectedRide] = useState<any>(null);

  // ✅ Récupération des données Firestore avec tri par date
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        if (auth.currentUser) {
          const q = query(
            collection(db, "rides"),
            where("passengerId", "==", auth.currentUser.uid), 
            where("status", "==", "completed")
          );
          
          const querySnapshot = await getDocs(q);
          const fetchedData = querySnapshot.docs.map(doc => ({ 
            id: doc.id, 
            ...doc.data(),
            date: doc.data().createdAt ? new Date(doc.data().createdAt.seconds * 1000).toLocaleDateString('fr-FR') : 'Date inconnue'
          }));
          
          // Fallback sur Casa Mock si vide
          setHistory(fetchedData.length > 0 ? fetchedData : CASA_MOCK_DATA);
        }
      } catch (e) { 
        console.error("Erreur historique:", e);
        setHistory(CASA_MOCK_DATA); 
      } finally { setLoading(false); }
    };
    fetchHistory();
  }, []);

  const renderRideItem = ({ item }: any) => (
    <TouchableOpacity style={styles.card} onPress={() => setSelectedRide(item)}>
      <View style={styles.cardHeader}>
        <View style={styles.iconContainer}>
          <Ionicons name="car-sport" size={24} color="black" />
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.rideDate}>{item.date}</Text>
          <Text style={styles.rideVehicle}>{item.vehicleType}</Text>
        </View>
        <Text style={styles.priceText}>{item.price} MAD</Text>
      </View>
      <View style={styles.routeContainer}>
        <View style={styles.dotLine}>
          <View style={styles.dot} />
          <View style={styles.line} />
          <View style={[styles.dot, { backgroundColor: '#000' }]} />
        </View>
        <View style={styles.addressBox}>
          <Text style={styles.addressText} numberOfLines={1}>{item.pickup?.address}</Text>
          <Text style={[styles.addressText, styles.destText]} numberOfLines={1}>{item.destination?.address}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.headerTitleContainer}>
        <Text style={styles.title}>Mes activités</Text>
        <View style={styles.filterBadge}>
          <Text style={styles.filterText}>Casablanca</Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color="#000" /></View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item) => item.id}
          renderItem={renderRideItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={<Text style={styles.empty}>Aucun trajet enregistré.</Text>}
        />
      )}

      {/* --- MODALE DE DÉTAILS --- */}
      <Modal visible={!!selectedRide} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.dragHandle} />
            <TouchableOpacity style={styles.closeBtn} onPress={() => setSelectedRide(null)}>
              <Ionicons name="close" size={24} color="black" />
            </TouchableOpacity>

            <Text style={styles.modalTitle}>Détails de la course</Text>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.summaryBox}>
                <Text style={styles.summaryPrice}>{selectedRide?.price}.00 MAD</Text>
                <Text style={styles.summaryStatus}>Terminé • {selectedRide?.date}</Text>
              </View>

              <View style={styles.detailSection}>
                <Text style={styles.sectionLabel}>ITINÉRAIRE</Text>
                <View style={styles.detailRow}>
                  <Ionicons name="location-outline" size={20} color="#666" />
                  <Text style={styles.detailValue}>{selectedRide?.pickup?.address}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Ionicons name="flag-outline" size={20} color="black" />
                  <Text style={styles.detailValue}>{selectedRide?.destination?.address}</Text>
                </View>
              </View>

              <View style={styles.detailSection}>
                <Text style={styles.sectionLabel}>CHAUFFEUR & VÉHICULE</Text>
                <View style={styles.detailRow}>
                  <Ionicons name="person-outline" size={20} color="#666" />
                  <Text style={styles.detailValue}>{selectedRide?.driverName || "Youssef"}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Ionicons name="car-outline" size={20} color="#666" />
                  <Text style={styles.detailValue}>{selectedRide?.carInfo || "Toyota Corolla"}</Text>
                </View>
              </View>
              
              <TouchableOpacity style={styles.rebookBtn} onPress={() => setSelectedRide(null)}>
                <Text style={styles.rebookText}>Fermer</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerTitleContainer: { paddingHorizontal: 20, paddingTop: 20, marginBottom: 10 },
  title: { fontSize: 32, fontWeight: '900', color: '#000' },
  filterBadge: { alignSelf: 'flex-start', backgroundColor: '#000', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 5, marginTop: 8 },
  filterText: { fontSize: 10, fontWeight: '800', color: '#fff', textTransform: 'uppercase' },
  listContent: { padding: 20 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 18, elevation: 3, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, borderWidth: 1, borderColor: '#F0F0F0' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  iconContainer: { width: 40, height: 40, backgroundColor: '#F3F3F3', borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  headerInfo: { flex: 1, marginLeft: 12 },
  rideDate: { fontSize: 14, fontWeight: '700', color: '#000' },
  rideVehicle: { fontSize: 12, color: '#888' },
  priceText: { fontSize: 16, fontWeight: '900' },
  routeContainer: { flexDirection: 'row', alignItems: 'center', marginLeft: 5 },
  dotLine: { alignItems: 'center', width: 20 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#DDD' },
  line: { width: 1, height: 15, backgroundColor: '#EEE' },
  addressBox: { flex: 1, marginLeft: 10 },
  addressText: { fontSize: 13, color: '#777' },
  destText: { marginTop: 8, color: '#000', fontWeight: '600' },
  empty: { textAlign: 'center', marginTop: 50, color: '#888' },
  
  // MODALE
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 25, borderTopRightRadius: 25, height: '70%', padding: 25 },
  dragHandle: { width: 40, height: 4, backgroundColor: '#EEE', borderRadius: 5, alignSelf: 'center', marginBottom: 20 },
  closeBtn: { position: 'absolute', top: 20, right: 20 },
  modalTitle: { fontSize: 20, fontWeight: '900', marginBottom: 20 },
  summaryBox: { alignItems: 'center', marginBottom: 30 },
  summaryPrice: { fontSize: 38, fontWeight: '900' },
  summaryStatus: { color: '#888', fontWeight: '600', marginTop: 5 },
  detailSection: { marginBottom: 25, borderBottomWidth: 1, borderColor: '#F8F8F8', paddingBottom: 20 },
  sectionLabel: { fontSize: 11, fontWeight: '800', color: '#BBB', marginBottom: 15, letterSpacing: 1 },
  detailRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  detailValue: { marginLeft: 12, fontSize: 14, fontWeight: '500', flex: 1, color: '#333' },
  rebookBtn: { backgroundColor: '#000', padding: 18, borderRadius: 15, alignItems: 'center', marginTop: 10 },
  rebookText: { color: '#fff', fontWeight: '800', fontSize: 16 }
});