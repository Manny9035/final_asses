import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { db } from '../services/firebase';
import { collection, addDoc } from 'firebase/firestore';

const BookingScreen = ({ route, navigation }) => {
  const { hotel } = route.params;
  const { user } = useAuth();
  const [checkInDate, setCheckInDate] = useState('2024-11-10');
  const [checkOutDate, setCheckOutDate] = useState('2024-11-15');
  const [rooms, setRooms] = useState(1);
  const [guests, setGuests] = useState(2);
  const [loading, setLoading] = useState(false);

  const calculateTotal = () => {
    const nights = 5; 
    return nights * hotel.price * rooms;
  };

  const saveBookingToFirebase = async () => {
    try {
      const bookingData = {
        userId: user.uid,
        hotelId: hotel.id,
        hotelName: hotel.name,
        hotelImage: hotel.image,
        location: hotel.location,
        pricePerNight: hotel.price,
        checkInDate: checkInDate,
        checkOutDate: checkOutDate,
        rooms: rooms,
        guests: guests,
        totalPrice: calculateTotal(),
        status: 'confirmed',
        bookedAt: new Date().toISOString(),
        bookingId: `BKG${Date.now()}`
      };

      const docRef = await addDoc(collection(db, 'bookings'), bookingData);
      console.log('Booking saved with ID:', docRef.id);
      return docRef.id;
    } catch (error) {
      console.error('Error saving booking:', error);
      throw error;
    }
  };

  const handleConfirmBooking = async () => {
    if (!user) {
      Alert.alert('Error', 'You must be logged in to book a hotel');
      return;
      
    }

    setLoading(true);
    try {
      await saveBookingToFirebase();
      
      Alert.alert(
        'Booking Confirmed! 🎉',
        `Your booking at ${hotel.name} has been confirmed.\n\nCheck-in: ${checkInDate}\nCheck-out: ${checkOutDate}\nTotal: $${calculateTotal()}`,
        [
          { 
            text: 'View My Bookings', 
            onPress: () => navigation.navigate('Bookings') 
          },
          { 
            text: 'Continue Exploring', 
            onPress: () => navigation.navigate('ExploreMain'),
            style: 'cancel'
          }
        ]
      );
      
    } catch (error) {
      Alert.alert('Error', 'Failed to confirm booking. Please try again.');
      console.error('Booking error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>Book Your Stay</Text>
      
      <View style={styles.hotelInfo}>
        <Text style={styles.hotelName}>{hotel.name}</Text>
        <Text style={styles.hotelLocation}>{hotel.location}</Text>
        <Text style={styles.price}>${hotel.price}/night</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Booking Details</Text>
        
        <View style={styles.detailRow}>
          <Text style={styles.label}>Check-in</Text>
          <Text style={styles.value}>{checkInDate}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.label}>Check-out</Text>
          <Text style={styles.value}>{checkOutDate}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.label}>Rooms</Text>
          <View style={styles.stepper}>
            <TouchableOpacity 
              style={styles.stepperButton}
              onPress={() => setRooms(Math.max(1, rooms - 1))}
            >
              <Text style={styles.stepperButtonText}>-</Text>
            </TouchableOpacity>
            <Text style={styles.stepperValue}>{rooms}</Text>
            <TouchableOpacity 
              style={styles.stepperButton}
              onPress={() => setRooms(rooms + 1)}
            >
              <Text style={styles.stepperButtonText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.label}>Guests</Text>
          <View style={styles.stepper}>
            <TouchableOpacity 
              style={styles.stepperButton}
              onPress={() => setGuests(Math.max(1, guests - 1))}
            >
              <Text style={styles.stepperButtonText}>-</Text>
            </TouchableOpacity>
            <Text style={styles.stepperValue}>{guests}</Text>
            <TouchableOpacity 
              style={styles.stepperButton}
              onPress={() => setGuests(guests + 1)}
            >
              <Text style={styles.stepperButtonText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.summary}>
        <Text style={styles.sectionTitle}>Booking Summary</Text>
        <View style={styles.summaryRow}>
          <Text>5 nights × ${hotel.price} × {rooms} room(s)</Text>
          <Text>${hotel.price * 5 * rooms}</Text>
        </View>
        <View style={[styles.summaryRow, styles.totalRow]}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalAmount}>${calculateTotal()}</Text>
        </View>
      </View>

      <TouchableOpacity 
        style={[styles.confirmButton, loading && styles.buttonDisabled]} 
        onPress={handleConfirmBooking} 
        disabled={loading}
      >
        <Text style={styles.confirmButtonText}>
          {loading ? 'Processing...' : 'Confirm Booking'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20 },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 20, color: '#333' },
  hotelInfo: { backgroundColor: '#f8f8f8', padding: 15, borderRadius: 12, marginBottom: 20 },
  hotelName: { fontSize: 18, fontWeight: 'bold', marginBottom: 5 },
  hotelLocation: { color: '#666', marginBottom: 5 },
  price: { fontSize: 16, fontWeight: 'bold', color: '#FF5A5F' },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 15, color: '#333' },
  detailRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0'
  },
  label: { fontSize: 16, color: '#333', fontWeight: '600' },
  value: { fontSize: 16, color: '#666' },
  stepper: { flexDirection: 'row', alignItems: 'center' },
  stepperButton: { 
    width: 35,
    height: 35,
    borderRadius: 17.5,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center'
  },
  stepperButtonText: { 
    fontSize: 18, 
    fontWeight: 'bold',
    color: '#333'
  },
  stepperValue: { 
    marginHorizontal: 15, 
    fontSize: 16, 
    fontWeight: 'bold',
    minWidth: 20,
    textAlign: 'center'
  },
  summary: { backgroundColor: '#f8f8f8', padding: 15, borderRadius: 12, marginBottom: 20 },
  summaryRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between',
    marginBottom: 8
  },
  totalRow: { 
    borderTopWidth: 1, 
    borderTopColor: '#ddd', 
    paddingTop: 12,
    marginTop: 4
  },
  totalLabel: { fontSize: 18, fontWeight: 'bold' },
  totalAmount: { fontSize: 20, fontWeight: 'bold', color: '#FF5A5F' },
  confirmButton: {
    backgroundColor: '#FF5A5F',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 30
  },
  buttonDisabled: {
    opacity: 0.6
  },
  confirmButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});

export default BookingScreen;