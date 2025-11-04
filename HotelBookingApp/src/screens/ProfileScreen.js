import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, TextInput, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { db } from '../services/firebase';
import { doc, updateDoc, collection, query, where, getDocs, orderBy } from 'firebase/firestore';

const ProfileScreen = () => {
  const { user, logout } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(true);
  const [bookingsLoading, setBookingsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.displayName || '');
      fetchUserBookings();
    }
  }, [user]);

  const fetchUserBookings = async () => {
    if (!user) return;
    
    setBookingsLoading(true);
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
      Alert.alert('Error', 'Failed to load bookings');
    } finally {
      setBookingsLoading(false);
      setLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter your name');
      return;
    }

    try {
      // Update in Firestore
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        name: name,
        updatedAt: new Date().toISOString()
      });

      Alert.alert('Success', 'Profile updated successfully');
      setEditing(false);
    } catch (error) {
      console.error('Update profile error:', error);
      Alert.alert('Error', 'Failed to update profile');
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', onPress: logout, style: 'destructive' }
      ]
    );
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
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>My Profile</Text>

      {/* Profile Info */}
      <View style={styles.profileSection}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user?.displayName?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || 'U'}
          </Text>
        </View>
        
        {editing ? (
          <View style={styles.editForm}>
            <TextInput
              style={styles.nameInput}
              value={name}
              onChangeText={setName}
              placeholder="Enter your name"
              autoFocus
            />
            <View style={styles.editButtons}>
              <TouchableOpacity style={styles.saveButton} onPress={handleUpdateProfile}>
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setEditing(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <>
            <Text style={styles.userName}>{user?.displayName || 'User'}</Text>
            <Text style={styles.userEmail}>{user?.email}</Text>
            <TouchableOpacity style={styles.editButton} onPress={() => setEditing(true)}>
              <Text style={styles.editButtonText}>Edit Profile</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* My Bookings */}
      <View style={styles.bookingsSection}>
        <Text style={styles.sectionTitle}>My Bookings</Text>
        
        {bookingsLoading ? (
          <View style={styles.loadingBookings}>
            <ActivityIndicator color="#FF5A5F" />
            <Text style={styles.loadingText}>Loading bookings...</Text>
          </View>
        ) : bookings.length === 0 ? (
          <View style={styles.noBookings}>
            <Text style={styles.noBookingsText}>No bookings yet</Text>
            <Text style={styles.noBookingsSubtext}>Your confirmed bookings will appear here</Text>
          </View>
        ) : (
          bookings.map(booking => (
            <View key={booking.id} style={styles.bookingCard}>
              <View style={styles.bookingHeader}>
                <Text style={styles.bookingHotel}>{booking.hotelName}</Text>
                <Text style={styles.bookingPrice}>${booking.totalPrice}</Text>
              </View>
              <Text style={styles.bookingLocation}>📍 {booking.location}</Text>
              <Text style={styles.bookingDates}>
                {formatDate(booking.checkInDate)} - {formatDate(booking.checkOutDate)}
              </Text>
              <View style={styles.bookingDetails}>
                <Text style={styles.bookingDetail}>
                  {calculateNights(booking.checkInDate, booking.checkOutDate)} nights
                </Text>
                <Text style={styles.bookingDetail}>
                  {booking.rooms} room{booking.rooms > 1 ? 's' : ''}
                </Text>
                <Text style={styles.bookingDetail}>
                  {booking.guests} guest{booking.guests > 1 ? 's' : ''}
                </Text>
              </View>
              <View style={styles.bookingFooter}>
                <Text style={styles.bookingId}>Booking #: {booking.bookingId}</Text>
                <Text style={[styles.bookingStatus, { color: '#4CAF50' }]}>
                  {booking.status?.charAt(0).toUpperCase() + booking.status?.slice(1)}
                </Text>
              </View>
            </View>
          ))
        )}
      </View>

      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 10, color: '#666' },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 30, color: '#333' },
  profileSection: { 
    alignItems: 'center', 
    marginBottom: 30, 
    paddingBottom: 20, 
    borderBottomWidth: 1, 
    borderBottomColor: '#eee' 
  },
  avatar: { 
    width: 80, 
    height: 80, 
    borderRadius: 40, 
    backgroundColor: '#FF5A5F', 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 15 
  },
  avatarText: { color: '#fff', fontSize: 32, fontWeight: 'bold' },
  editForm: { width: '100%', alignItems: 'center' },
  nameInput: { 
    borderWidth: 1, 
    borderColor: '#ddd', 
    padding: 12, 
    borderRadius: 8, 
    fontSize: 16, 
    width: '80%', 
    marginBottom: 15,
    backgroundColor: '#fafafa'
  },
  editButtons: { flexDirection: 'row', gap: 10 },
  saveButton: { 
    backgroundColor: '#FF5A5F', 
    paddingHorizontal: 20, 
    paddingVertical: 10, 
    borderRadius: 8 
  },
  saveButtonText: { color: '#fff', fontWeight: 'bold' },
  cancelButton: { 
    backgroundColor: '#f0f0f0', 
    paddingHorizontal: 20, 
    paddingVertical: 10, 
    borderRadius: 8 
  },
  cancelButtonText: { color: '#666', fontWeight: 'bold' },
  userName: { fontSize: 24, fontWeight: 'bold', marginBottom: 5, color: '#333' },
  userEmail: { fontSize: 16, color: '#666', marginBottom: 15 },
  editButton: { 
    backgroundColor: '#fff', 
    borderWidth: 1, 
    borderColor: '#FF5A5F', 
    paddingHorizontal: 20, 
    paddingVertical: 8, 
    borderRadius: 8 
  },
  editButtonText: { color: '#FF5A5F', fontWeight: 'bold' },
  bookingsSection: { marginBottom: 30 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 15, color: '#333' },
  loadingBookings: { alignItems: 'center', padding: 20 },
  noBookings: { alignItems: 'center', padding: 40 },
  noBookingsText: { fontSize: 16, color: '#666', marginBottom: 8 },
  noBookingsSubtext: { fontSize: 14, color: '#999', textAlign: 'center' },
  bookingCard: { 
    backgroundColor: '#f9f9f9', 
    padding: 16, 
    borderRadius: 12, 
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FF5A5F'
  },
  bookingHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'flex-start',
    marginBottom: 8 
  },
  bookingHotel: { 
    fontSize: 16, 
    fontWeight: 'bold', 
    color: '#333',
    flex: 1,
    marginRight: 10
  },
  bookingPrice: { 
    fontSize: 18, 
    fontWeight: 'bold', 
    color: '#FF5A5F' 
  },
  bookingLocation: { 
    fontSize: 14, 
    color: '#666', 
    marginBottom: 6 
  },
  bookingDates: { 
    fontSize: 14, 
    color: '#666', 
    marginBottom: 8 
  },
  bookingDetails: { 
    flexDirection: 'row', 
    marginBottom: 8,
    flexWrap: 'wrap' 
  },
  bookingDetail: { 
    fontSize: 12, 
    color: '#666', 
    marginRight: 12,
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6
  },
  bookingFooter: { 
    flexDirection: 'row', 
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  bookingId: { 
    fontSize: 12, 
    color: '#999' 
  },
  bookingStatus: { 
    fontWeight: 'bold',
    fontSize: 12
  },
  logoutButton: { 
    backgroundColor: '#f44336', 
    padding: 15, 
    borderRadius: 8, 
    alignItems: 'center',
    marginBottom: 30 
  },
  logoutButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});

export default ProfileScreen;