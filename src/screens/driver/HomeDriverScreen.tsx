import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Switch, Modal, Dimensions, SafeAreaView, Alert } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import polyline from '@mapbox/polyline';
import { db, auth } from '../../config/firebase'; // Ton import Firebase
import { doc, updateDoc, collection, query, where, onSnapshot, serverTimestamp } from 'firebase/firestore';

const { width, height } = Dimensions.get('window');
const GOOGLE_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;;

type RideStatus = 'IDLE' | 'PICKUP' | 'WAITING_PASSENGER' | 'DROPOFF';

export default function HomeDriverScreen() {
  const mapRef = useRef<MapView>(null);
  const [isOnline, setIsOnline] = useState(false);
  const [newRequest, setNewRequest] = useState<any>(null);
  const [rideStatus, setRideStatus] = useState<RideStatus>('IDLE');
  const [routeCoords, setRouteCoords] = useState<any[]>([]);
  const [currentLoc, setCurrentLoc] = useState({ latitude: 33.5731, longitude: -7.5898 });

  // 1. Écouter les nouvelles courses en temps réel (Backend Firebase)
  useEffect(() => {
    if (isOnline && rideStatus === 'IDLE') {
      const q = query(collection(db, "rides"), where("status", "==", "pending"));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        snapshot.docChanges().forEach((change) => {
          if (change.type === "added") {
            setNewRequest({ id: change.doc.id, ...change.doc.data() });
          }
        });
      });
      return () => unsubscribe();
    }
  }, [isOnline, rideStatus]);

  // 2. Mettre à jour le statut "En Ligne" dans Firestore
  const toggleOnline = async (val: boolean) => {
    setIsOnline(val);
    if (auth.currentUser) {
      const userRef = doc(db, "users", auth.currentUser.uid);
      await updateDoc(userRef, { isOnline: val }); // Champ de ton image_02632e.png
    }
  };

  // 3. Moteur de trajet synchronisé avec la BDD
  const runTripSegment = async (start: any, end: any, status: RideStatus) => {
    const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${start.latitude},${start.longitude}&destination=${end.latitude},${end.longitude}&key=${GOOGLE_API_KEY}`;
    
    try {
      const resp = await fetch(url);
      const data = await resp.json();
      if (data.routes.length) {
        const points = polyline.decode(data.routes[0].overview_polyline.points);
        const coords = points.map((p: number[]) => ({ latitude: p[0], longitude: p[1] }));
        
        setRouteCoords(coords);
        setRideStatus(status);

        // Mise à jour du statut dans Firestore
        const rideRef = doc(db, "rides", newRequest.id);
        await updateDoc(rideRef, { status: status === 'PICKUP' ? 'accepted' : 'on_way' });

        let i = 0;
        const interval = setInterval(() => {
          if (i < coords.length) {
            const nextLoc = coords[i];
            setCurrentLoc(nextLoc);
            // Optionnel : updateDoc(userRef, { currentLocation: nextLoc }) pour le suivi passager
            i++;
          } else {
            clearInterval(interval);
            handleArrivalAtStep(status);
          }
        }, 400); 
      }
    } catch (e) { Alert.alert("Erreur réseau"); }
  };

  const handleArrivalAtStep = async (status: RideStatus) => {
    if (status === 'PICKUP') {
      setRideStatus('WAITING_PASSENGER');
      setTimeout(() => {
        runTripSegment(newRequest.pickup, newRequest.destination, 'DROPOFF');
      }, 3000);
    } else if (status === 'DROPOFF') {
      const rideRef = doc(db, "rides", newRequest.id);
      await updateDoc(rideRef, { status: 'completed' }); // Finalisation
      
      Alert.alert("Terminé", `Course finie. +${newRequest.price} MAD`);
      setRideStatus('IDLE');
      setRouteCoords([]);
      setNewRequest(null);
    }
  };

  return (
    <View style={styles.container}>
      <MapView ref={mapRef} provider={PROVIDER_GOOGLE} style={styles.map} 
        region={{ ...currentLoc, latitudeDelta: 0.01, longitudeDelta: 0.01 }}>
        <Marker coordinate={currentLoc} flat anchor={{x: 0.5, y: 0.5}}>
          <View style={styles.driverMarker}><Ionicons name="car" size={22} color="white" /></View>
        </Marker>

        {rideStatus !== 'IDLE' && routeCoords.length > 0 && (
          <>
            <Polyline coordinates={routeCoords} strokeWidth={6} strokeColor={rideStatus === 'DROPOFF' ? "#2ecc71" : "#3498db"} />
            <Marker coordinate={routeCoords[routeCoords.length - 1]}>
               <View style={[styles.destMarker, {backgroundColor: rideStatus === 'DROPOFF' ? '#000' : '#3498db'}]}>
                 <Ionicons name={rideStatus === 'DROPOFF' ? "flag" : "person"} size={14} color="white"/>
               </View>
            </Marker>
          </>
        )}
      </MapView>

      <SafeAreaView style={styles.topBar}>
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>{isOnline ? "EN LIGNE" : "HORS LIGNE"}</Text>
          <Switch value={isOnline} onValueChange={toggleOnline} trackColor={{ false: "#767577", true: "#2ecc71" }} />
        </View>
      </SafeAreaView>

      {rideStatus === 'WAITING_PASSENGER' && (
        <View style={styles.waitCard}>
          <Text style={styles.waitText}>Le passager monte dans le véhicule...</Text>
          <View style={styles.loadingBar} />
        </View>
      )}

      {rideStatus === 'DROPOFF' && (
        <View style={styles.statusCard}>
          <Text style={styles.statusLabel}>TRAJET EN COURS</Text>
          <Text style={styles.cardAddr} numberOfLines={1}>Vers: {newRequest?.destination.address}</Text>
        </View>
      )}

      <Modal visible={!!newRequest && rideStatus === 'IDLE'} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.requestCard}>
            <Text style={styles.reqTitle}>COURSE DISPONIBLE ({newRequest?.price} MAD)</Text>
            <View style={styles.routePreview}>
                <Text style={styles.addrText} numberOfLines={1}>📍 {newRequest?.pickup.address}</Text>
                <Ionicons name="arrow-down" size={16} color="#ccc" style={{marginVertical: 5}} />
                <Text style={styles.addrText} numberOfLines={1}>🏁 {newRequest?.destination.address}</Text>
            </View>
            <TouchableOpacity style={styles.yesBtn} onPress={() => runTripSegment(currentLoc, newRequest.pickup, 'PICKUP')}>
              <Text style={styles.yesText}>ACCEPTER ET PARTIR</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { width, height },
  topBar: { position: 'absolute', top: 50, width: '100%', alignItems: 'center' },
  statusBadge: { backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 30, elevation: 10 },
  statusText: { fontWeight: 'bold', marginRight: 10 },
  driverMarker: { backgroundColor: '#000', padding: 8, borderRadius: 25, borderWidth: 2, borderColor: '#fff' },
  destMarker: { padding: 8, borderRadius: 25, borderWidth: 2, borderColor: '#fff' },
  statusCard: { position: 'absolute', bottom: 40, width: '90%', alignSelf: 'center', backgroundColor: '#fff', padding: 20, borderRadius: 20, elevation: 15 },
  statusLabel: { color: '#2ecc71', fontWeight: '900', fontSize: 11 },
  cardAddr: { fontSize: 16, fontWeight: 'bold', marginTop: 5 },
  waitCard: { position: 'absolute', top: 150, alignSelf: 'center', backgroundColor: '#fff', padding: 15, borderRadius: 15, elevation: 10, alignItems: 'center' },
  waitText: { fontWeight: 'bold', color: '#3498db' },
  loadingBar: { height: 3, width: 100, backgroundColor: '#3498db', marginTop: 10, borderRadius: 2 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  requestCard: { backgroundColor: '#fff', padding: 30, borderTopLeftRadius: 30, borderTopRightRadius: 30 },
  reqTitle: { fontWeight: '900', color: '#666', marginBottom: 20, textAlign: 'center' },
  routePreview: { backgroundColor: '#f5f5f5', padding: 15, borderRadius: 15, marginBottom: 25 },
  addrText: { fontSize: 13, fontWeight: '600' },
  yesBtn: { backgroundColor: '#000', padding: 20, borderRadius: 15, alignItems: 'center' },
  yesText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});