import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { db } from '../services/firebase';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';

const BookingsScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (user) {
      fetchUserBookings();
    }
  }, [user]);

  const fetchUserBookings = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const q = query(
        collection(db, 'bookings'),
        where('userId', '==', user.uid),
        orderBy('bookedAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      const userBookings = [];
      
      querySnapshot.forEach((doc) => {
        userBookings.push({ id: doc.id, ...doc.data() });
      });

      setBookings(userBookings);
      console.log('Found bookings:', userBookings.length);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchUserBookings();
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const calculateNights = (checkIn, checkOut) => {
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const diffTime = Math.abs(checkOutDate - checkInDate);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF5A5F" />
        <Text style={styles.loadingText}>Loading your bookings...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Bookings</Text>
        <Text style={styles.subtitle}>Your travel plans and history</Text>
      </View>

      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {bookings.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No bookings yet</Text>
            <Text style={styles.emptyText}>
              Start exploring hotels and make your first booking!
            </Text>
            <TouchableOpacity 
              style={styles.exploreButton}
              onPress={() => navigation.navigate('ExploreMain')}
            >
              <Text style={styles.exploreButtonText}>Explore Hotels</Text>
            </TouchableOpacity>
          </View>
        ) : (
          bookings.map(booking => (
            <TouchableOpacity key={booking.id} style={styles.bookingCard}>
              <View style={styles.bookingHeader}>
                <Text style={styles.hotelName}>{booking.hotelName}</Text>
                <Text style={styles.totalPrice}>${booking.totalPrice}</Text>
              </View>
              <Text style={styles.location}>📍 {booking.location}</Text>
              <View style={styles.datesContainer}>
                <Text style={styles.dates}>
                  {formatDate(booking.checkInDate)} - {formatDate(booking.checkOutDate)}
                </Text>
                <Text style={styles.nights}>
                  {calculateNights(booking.checkInDate, booking.checkOutDate)} nights
                </Text>
              </View>
              <View style={styles.bookingDetails}>
                <Text style={styles.detail}>{booking.rooms} room{booking.rooms > 1 ? 's' : ''}</Text>
                <Text style={styles.detail}>{booking.guests} guest{booking.guests > 1 ? 's' : ''}</Text>
                <Text style={styles.detail}>${booking.pricePerNight}/night</Text>
              </View>
              <View style={styles.bookingFooter}>
                <Text style={styles.bookingId}>#{booking.bookingId}</Text>
                <View style={[
                  styles.statusBadge,
                  { backgroundColor: booking.status === 'confirmed' ? '#4CAF50' : '#FF9800' }
                ]}>
                  <Text style={styles.statusText}>
                    {booking.status?.charAt(0).toUpperCase() + booking.status?.slice(1)}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 10, color: '#666' },
  header: { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  subtitle: { fontSize: 16, color: '#666' },
  scrollView: { flex: 1, paddingHorizontal: 20 },
  emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyTitle: { fontSize: 20, fontWeight: 'bold', color: '#666', marginBottom: 8 },
  emptyText: { fontSize: 16, color: '#999', textAlign: 'center', marginBottom: 20, lineHeight: 22 },
  exploreButton: { backgroundColor: '#FF5A5F', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 },
  exploreButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  bookingCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderLeftWidth: 4,
    borderLeftColor: '#FF5A5F'
  },
  bookingHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  hotelName: { fontSize: 18, fontWeight: 'bold', color: '#333', flex: 1, marginRight: 10 },
  totalPrice: { fontSize: 20, fontWeight: 'bold', color: '#FF5A5F' },
  location: { fontSize: 14, color: '#666', marginBottom: 8 },
  datesContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  dates: { fontSize: 14, color: '#333', fontWeight: '500' },
  nights: { fontSize: 14, color: '#666' },
  bookingDetails: { flexDirection: 'row', marginBottom: 12, flexWrap: 'wrap' },
  detail: {
    fontSize: 12,
    color: '#666',
    marginRight: 12,
    backgroundColor: '#f8f8f8',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6
  },
  bookingFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bookingId: { fontSize: 12, color: '#999' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  statusText: { color: '#fff', fontSize: 12, fontWeight: 'bold' }
});

export default BookingsScreen;