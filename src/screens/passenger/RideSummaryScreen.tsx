import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, View, Text, TouchableOpacity, Image, SafeAreaView, 
  Modal, ActivityIndicator, TextInput, FlatList, KeyboardAvoidingView, Platform, Alert 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CommonActions } from '@react-navigation/native';
import { db } from '../../config/firebase'; 
import { doc, onSnapshot, updateDoc, arrayUnion } from 'firebase/firestore'; 

// Uber-inspired color palette
const colors = {
  primary: '#000000',
  secondary: '#333333',
  accent: '#06C167',
  gray: '#757575',
  lightGray: '#F6F6F6',
  white: '#FFFFFF',
  error: '#DC3545',
  star: '#FFC107'
};

export default function RideSummaryScreen({ route, navigation }: any) {
  const { rideId, price, vehicleType, icon } = route.params;
  
  const [showRating, setShowRating] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [rating, setRating] = useState(0);
  const [rideStatus, setRideStatus] = useState('pending');
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');
  const [pinCode] = useState(Math.floor(1000 + Math.random() * 9000));

  useEffect(() => {
    if (rideId) {
      const unsubscribe = onSnapshot(doc(db, "rides", rideId), (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          setRideStatus(data.status);
          setMessages(data.messages || []); 
          if (data.status === 'completed') setShowRating(true);
        }
      });
      return () => unsubscribe();
    }
  }, [rideId]);

  const handleCompleteRide = async () => {
    try {
      const rideRef = doc(db, "rides", rideId);
      await updateDoc(rideRef, {
        status: 'completed',
        completedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error(error);
      Alert.alert("Erreur", "Impossible de clôturer la course.");
    }
  };

  const handleFinalize = () => {
    setShowRating(false);
    setTimeout(() => {
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'HomePassenger' }],
        })
      );
    }, 300);
  };

  const sendMessage = async () => {
    if (inputText.trim() === '') return;
    const rideRef = doc(db, "rides", rideId);
    await updateDoc(rideRef, {
      messages: arrayUnion({
        text: inputText,
        sender: 'passenger',
        timestamp: new Date().toISOString()
      })
    });
    setInputText('');
  };

  const getStatusMessage = () => {
    switch (rideStatus) {
      case 'accepted': return "Le chauffeur arrive";
      case 'on_way': return "Course en cours";
      case 'completed': return "Vous êtes arrivé";
      default: return "Confirmation en cours";
    }
  };

  const getStatusIcon = () => {
    switch (rideStatus) {
      case 'accepted': return "car-outline";
      case 'on_way': return "navigate-outline";
      case 'completed': return "checkmark-circle-outline";
      default: return "time-outline";
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header with Uber-style PIN display */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="chevron-down" size={24} color={colors.primary} />
        </TouchableOpacity>
        <View style={styles.pinBadge}>
          <Text style={styles.pinLabel}>CODE</Text>
          <Text style={styles.pinValue}>{pinCode}</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.content}>
        {/* Status Section with Icon */}
        <View style={styles.statusContainer}>
          <View style={styles.statusIconContainer}>
            <Ionicons name={getStatusIcon()} size={32} color={colors.primary} />
          </View>
          <View style={styles.statusTextContainer}>
            <Text style={styles.statusText}>{getStatusMessage()}</Text>
            <Text style={styles.subStatus}>Toyota Corolla • CB7-1234</Text>
          </View>
        </View>

        {/* Driver Card - Uber style */}
        <View style={styles.driverCard}>
          <View style={styles.driverHeader}>
            <View style={styles.driverAvatar}>
              <Text style={styles.driverAvatarText}>Y</Text>
            </View>
            <View style={styles.driverInfo}>
              <Text style={styles.driverName}>Youssef</Text>
              <View style={styles.ratingContainer}>
                <Ionicons name="star" size={14} color={colors.star} />
                <Text style={styles.driverRating}>4.9</Text>
                <Text style={styles.driverBadge}>• Chauffeur Pro</Text>
              </View>
            </View>
            <Image source={{ uri: icon }} style={styles.carImg} />
          </View>
          
          {/* Action Buttons - Uber style */}
          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.actionBtn} onPress={() => setShowChat(true)}>
              <View style={styles.actionIconContainer}>
                <Ionicons name="chatbubble-ellipses" size={20} color={colors.primary} />
              </View>
              <Text style={styles.actionText}>Message</Text>
            </TouchableOpacity>
            
            <View style={styles.actionDivider} />
            
            <TouchableOpacity style={styles.actionBtn}>
              <View style={styles.actionIconContainer}>
                <Ionicons name="call" size={20} color={colors.primary} />
              </View>
              <Text style={styles.actionText}>Appeler</Text>
            </TouchableOpacity>
            
            <View style={styles.actionDivider} />
            
            <TouchableOpacity style={styles.actionBtn}>
              <View style={styles.actionIconContainer}>
                <Ionicons name="shield-checkmark" size={20} color={colors.primary} />
              </View>
              <Text style={styles.actionText}>Sécurité</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Trip Details - Uber style */}
        <View style={styles.tripDetailsContainer}>
          <View style={styles.tripDetailItem}>
            <Text style={styles.tripDetailLabel}>Distance</Text>
            <Text style={styles.tripDetailValue}>3.2 km</Text>
          </View>
          <View style={styles.tripDetailDivider} />
          <View style={styles.tripDetailItem}>
            <Text style={styles.tripDetailLabel}>Durée</Text>
            <Text style={styles.tripDetailValue}>12 min</Text>
          </View>
          <View style={styles.tripDetailDivider} />
          <View style={styles.tripDetailItem}>
            <Text style={styles.tripDetailLabel}>Type</Text>
            <Text style={styles.tripDetailValue}>{vehicleType}</Text>
          </View>
        </View>

        {/* Price Section */}
        <View style={styles.priceContainer}>
          <Text style={styles.priceLabel}>Total</Text>
          <Text style={styles.priceValue}>{price}.00 MAD</Text>
        </View>

        {/* Complete Ride Button - Uber style */}
        <TouchableOpacity 
          style={[styles.finishBtn, rideStatus === 'completed' && styles.finishBtnDisabled]} 
          onPress={handleCompleteRide}
          disabled={rideStatus === 'completed'}
        >
          <Text style={styles.finishBtnText}>
            {rideStatus === 'completed' ? 'COURSE TERMINÉE' : 'TERMINER LA COURSE'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Chat Modal - Uber style */}
      <Modal visible={showChat} animationType="slide">
        <SafeAreaView style={styles.chatContainer}>
          <View style={styles.chatHeader}>
            <TouchableOpacity onPress={() => setShowChat(false)} style={styles.chatCloseBtn}>
              <Ionicons name="close" size={24} color={colors.primary} />
            </TouchableOpacity>
            <View style={styles.chatTitleContainer}>
              <View style={styles.chatDriverAvatar}>
                <Text style={styles.chatDriverAvatarText}>Y</Text>
              </View>
              <View>
                <Text style={styles.chatTitle}>Youssef</Text>
                <Text style={styles.chatSubtitle}>Chauffeur</Text>
              </View>
            </View>
            <View style={{ width: 40 }} />
          </View>

          <FlatList
            data={messages}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item }) => (
              <View style={[
                styles.msgBubble, 
                item.sender === 'passenger' ? styles.msgRight : styles.msgLeft
              ]}>
                <Text style={[
                  styles.msgText, 
                  item.sender === 'passenger' ? styles.textWhite : styles.textBlack
                ]}>
                  {item.text}
                </Text>
                <Text style={[
                  styles.msgTime,
                  item.sender === 'passenger' ? styles.timeWhite : styles.timeBlack
                ]}>
                  {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
            )}
            contentContainerStyle={styles.chatMessages}
          />

          <KeyboardAvoidingView 
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
          >
            <View style={styles.inputRow}>
              <TextInput 
                style={styles.textInput} 
                placeholder="Écrire un message..." 
                placeholderTextColor={colors.gray}
                value={inputText}
                onChangeText={setInputText}
              />
              <TouchableOpacity onPress={sendMessage} style={styles.sendBtn}>
                <Ionicons name="send" size={20} color={colors.white} />
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>

      {/* Rating Modal - Uber style */}
      <Modal visible={showRating} transparent={true} animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.ratingCard}>
            <View style={styles.dragHandle} />
            
            <View style={styles.ratingHeader}>
              <Image source={{ uri: icon }} style={styles.ratingCarIcon} />
              <Text style={styles.ratingTitle}>Notez votre trajet</Text>
              <Text style={styles.ratingSub}>
                Comment s'est passé votre trajet avec Youssef ?
              </Text>
            </View>
            
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((s) => (
                <TouchableOpacity key={s} onPress={() => setRating(s)}>
                  <Ionicons 
                    name={rating >= s ? "star" : "star-outline"} 
                    size={44} 
                    color={rating >= s ? colors.star : colors.lightGray} 
                  />
                </TouchableOpacity>
              ))}
            </View>

            {rating > 0 && (
              <Text style={styles.ratingFeedback}>
                {rating === 5 ? "Excellent !" : 
                 rating === 4 ? "Très bien" :
                 rating === 3 ? "Correct" :
                 rating === 2 ? "Moyen" : "À améliorer"}
              </Text>
            )}

            <TouchableOpacity 
              style={[styles.submitBtn, rating === 0 && styles.submitBtnDisabled]} 
              onPress={handleFinalize}
              disabled={rating === 0}
            >
              <Text style={styles.submitBtnText}>
                {rating > 0 ? 'ENVOYER' : 'SÉLECTIONNEZ UNE NOTE'}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity onPress={handleFinalize} style={styles.skipBtn}>
              <Text style={styles.skipBtnText}>Passer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: colors.white 
  },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 20, 
    paddingTop: 10 
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.lightGray,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pinBadge: { 
    backgroundColor: colors.lightGray, 
    paddingHorizontal: 16, 
    paddingVertical: 8, 
    borderRadius: 20, 
    flexDirection: 'row', 
    alignItems: 'center',
    gap: 8,
  },
  pinLabel: { 
    fontSize: 12, 
    fontWeight: '600', 
    color: colors.gray,
    letterSpacing: 0.5,
  },
  pinValue: { 
    fontSize: 18, 
    fontWeight: '700', 
    color: colors.primary, 
    letterSpacing: 1 
  },
  content: { 
    flex: 1, 
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    backgroundColor: colors.lightGray,
    padding: 16,
    borderRadius: 12,
  },
  statusIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  statusTextContainer: {
    flex: 1,
  },
  statusText: { 
    fontSize: 18, 
    fontWeight: '700', 
    color: colors.primary,
    marginBottom: 4,
  },
  subStatus: { 
    fontSize: 14, 
    color: colors.gray,
    fontWeight: '500',
  },
  driverCard: { 
    backgroundColor: colors.white, 
    borderRadius: 16, 
    padding: 16,
    borderWidth: 1,
    borderColor: colors.lightGray,
    marginBottom: 20,
  },
  driverHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  driverAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  driverAvatarText: {
    color: colors.white,
    fontSize: 20,
    fontWeight: '700',
  },
  driverInfo: {
    flex: 1,
  },
  driverName: { 
    fontSize: 18, 
    fontWeight: '700', 
    color: colors.primary,
    marginBottom: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  driverRating: { 
    fontSize: 14, 
    color: colors.primary,
    fontWeight: '600',
    marginLeft: 4,
  },
  driverBadge: {
    fontSize: 14,
    color: colors.gray,
    marginLeft: 4,
  },
  carImg: { 
    width: 70, 
    height: 40, 
    resizeMode: 'contain' 
  },
  actionRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-around',
    paddingTop: 16,
    borderTopWidth: 1,
    borderColor: colors.lightGray,
  },
  actionBtn: { 
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  actionIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.lightGray,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionDivider: { 
    width: 1, 
    backgroundColor: colors.lightGray,
    height: '100%',
  },
  actionText: { 
    fontWeight: '600', 
    fontSize: 13,
    color: colors.primary,
  },
  tripDetailsContainer: {
    flexDirection: 'row',
    backgroundColor: colors.lightGray,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  tripDetailItem: {
    flex: 1,
    alignItems: 'center',
  },
  tripDetailLabel: {
    fontSize: 12,
    color: colors.gray,
    marginBottom: 4,
    fontWeight: '500',
  },
  tripDetailValue: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
  },
  tripDetailDivider: {
    width: 1,
    backgroundColor: colors.gray,
    opacity: 0.2,
  },
  priceContainer: { 
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.lightGray,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  priceLabel: { 
    color: colors.gray, 
    fontSize: 14, 
    fontWeight: '600',
  },
  priceValue: { 
    fontSize: 24, 
    fontWeight: '800', 
    color: colors.primary,
  },
  finishBtn: { 
    backgroundColor: colors.primary, 
    padding: 18, 
    borderRadius: 12, 
    alignItems: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginTop: 'auto',
  },
  finishBtnDisabled: {
    backgroundColor: colors.lightGray,
  },
  finishBtnText: { 
    color: colors.white, 
    fontWeight: '700', 
    fontSize: 16,
    letterSpacing: 0.5,
  },
  chatContainer: { 
    flex: 1, 
    backgroundColor: colors.white 
  },
  chatHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderColor: colors.lightGray,
  },
  chatCloseBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.lightGray,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chatTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  chatDriverAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chatDriverAvatarText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  chatTitle: { 
    fontSize: 16, 
    fontWeight: '700',
    color: colors.primary,
  },
  chatSubtitle: {
    fontSize: 12,
    color: colors.gray,
  },
  chatMessages: {
    padding: 16,
    flexGrow: 1,
  },
  msgBubble: { 
    padding: 12, 
    borderRadius: 20, 
    marginBottom: 8, 
    maxWidth: '75%',
  },
  msgRight: { 
    alignSelf: 'flex-end', 
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  msgLeft: { 
    alignSelf: 'flex-start', 
    backgroundColor: colors.lightGray,
    borderBottomLeftRadius: 4,
  },
  msgText: { 
    fontSize: 15,
    marginBottom: 4,
  },
  msgTime: {
    fontSize: 10,
    alignSelf: 'flex-end',
  },
  timeWhite: {
    color: 'rgba(255,255,255,0.6)',
  },
  timeBlack: {
    color: colors.gray,
  },
  textWhite: { 
    color: colors.white 
  },
  textBlack: { 
    color: colors.primary 
  },
  inputRow: { 
    flexDirection: 'row', 
    padding: 16, 
    alignItems: 'center', 
    borderTopWidth: 1, 
    borderColor: colors.lightGray,
    backgroundColor: colors.white,
  },
  textInput: { 
    flex: 1, 
    backgroundColor: colors.lightGray, 
    padding: 12, 
    borderRadius: 24, 
    fontSize: 15,
    marginRight: 12,
  },
  sendBtn: { 
    backgroundColor: colors.primary, 
    width: 48, 
    height: 48, 
    borderRadius: 24, 
    justifyContent: 'center', 
    alignItems: 'center',
  },
  modalOverlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.5)', 
    justifyContent: 'flex-end' 
  },
  ratingCard: { 
    backgroundColor: colors.white, 
    borderTopLeftRadius: 24, 
    borderTopRightRadius: 24, 
    padding: 24, 
    alignItems: 'center',
    paddingBottom: 32,
  },
  dragHandle: { 
    width: 40, 
    height: 4, 
    backgroundColor: colors.lightGray, 
    borderRadius: 2, 
    marginBottom: 24,
  },
  ratingHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  ratingCarIcon: {
    width: 60,
    height: 40,
    resizeMode: 'contain',
    marginBottom: 16,
  },
  ratingTitle: { 
    fontSize: 20, 
    fontWeight: '700', 
    color: colors.primary,
    marginBottom: 8,
  },
  ratingSub: { 
    fontSize: 14, 
    color: colors.gray, 
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  starsRow: { 
    flexDirection: 'row', 
    marginVertical: 24,
    gap: 8,
  },
  ratingFeedback: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 24,
  },
  submitBtn: { 
    width: '100%', 
    backgroundColor: colors.primary, 
    padding: 18, 
    borderRadius: 12, 
    alignItems: 'center',
    marginBottom: 12,
  },
  submitBtnDisabled: {
    backgroundColor: colors.lightGray,
  },
  submitBtnText: { 
    color: colors.white, 
    fontSize: 16, 
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  skipBtn: {
    padding: 12,
  },
  skipBtnText: {
    color: colors.gray,
    fontSize: 14,
    fontWeight: '600',
  },
});