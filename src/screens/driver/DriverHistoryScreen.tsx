import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, FlatList, SafeAreaView, ActivityIndicator } from 'react-native';
import { db, auth } from '../../config/firebase';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';

export default function DriverHistoryScreen() {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        if (auth.currentUser) {
          // Requête pour récupérer uniquement les courses terminées de ce chauffeur
          const q = query(
            collection(db, "rides"),
            where("driverId", "==", auth.currentUser.uid),
            where("status", "==", "completed")
          );

          const querySnapshot = await getDocs(q);
          const rides: any[] = [];
          querySnapshot.forEach((doc) => {
            rides.push({ id: doc.id, ...doc.data() });
          });
          setHistory(rides);
        }
      } catch (e) {
        console.error("Erreur historique:", e);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const renderItem = ({ item }: any) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.dateText}>{item.createdAt?.toDate().toLocaleDateString() || "Aujourd'hui"}</Text>
        <Text style={styles.priceText}>{item.price} MAD</Text>
      </View>
      <View style={styles.routeBox}>
        <Text style={styles.addr}><Ionicons name="radio-button-on" color="#2ecc71" /> {item.pickup?.address}</Text>
        <View style={styles.line} />
        <Text style={styles.addr}><Ionicons name="location" color="#000" /> {item.destination?.address}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mes Courses</Text>
        <Text style={styles.subTitle}>{history.length} trajets effectués</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#000" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 20 }}
          ListEmptyComponent={<Text style={styles.empty}>Aucun historique pour le moment.</Text>}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  header: { padding: 25, backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#eee' },
  title: { fontSize: 28, fontWeight: '900' },
  subTitle: { color: '#666', marginTop: 5, fontWeight: '600' },
  card: { backgroundColor: '#fff', borderRadius: 15, padding: 20, marginBottom: 15, elevation: 3 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  dateText: { color: '#888', fontWeight: 'bold' },
  priceText: { fontSize: 18, fontWeight: '900', color: '#000' },
  routeBox: { borderTopWidth: 1, borderColor: '#f0f0f0', paddingTop: 15 },
  addr: { fontSize: 14, fontWeight: '500', marginVertical: 3 },
  line: { width: 1, height: 10, backgroundColor: '#ddd', marginLeft: 6 },
  empty: { textAlign: 'center', marginTop: 50, color: '#999' }
});