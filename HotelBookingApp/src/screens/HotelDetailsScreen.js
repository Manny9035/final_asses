import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Modal, TextInput, Alert } from 'react-native';
import { useAuth } from '../context/AuthContext';

const HotelDetailsScreen = ({ route, navigation }) => {
  const { hotel } = route.params;
  const { user } = useAuth();
  const [reviews, setReviews] = useState([
    {
      id: '1',
      userName: 'John Doe',
      rating: 5,
      comment: 'Amazing hotel with great service! The beach view was spectacular.',
      date: '2024-01-15'
    },
    {
      id: '2',
      userName: 'Jane Smith',
      rating: 4,
      comment: 'Beautiful location and friendly staff. Would definitely stay again!',
      date: '2024-01-10'
    }
  ]);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });

  const handleBookNow = () => {
    if (!user) {
      Alert.alert(
        'Sign In Required',
        'Please sign in to book a hotel',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Sign In', onPress: () => navigation.navigate('SignIn') }
        ]
      );
      return;
    }
    navigation.navigate('Booking', { hotel });
  };

  const handleAddReview = () => {
    if (!user) {
      Alert.alert('Sign In Required', 'Please sign in to add a review');
      return;
    }
    setShowReviewModal(true);
  };

  const submitReview = () => {
    if (!newReview.comment.trim()) {
      Alert.alert('Error', 'Please write a review comment');
      return;
    }

    const review = {
      id: Date.now().toString(),
      userName: user.displayName || 'Anonymous',
      rating: newReview.rating,
      comment: newReview.comment,
      date: new Date().toISOString().split('T')[0]
    };

    setReviews([review, ...reviews]);
    setNewReview({ rating: 5, comment: '' });
    setShowReviewModal(false);
    Alert.alert('Success', 'Thank you for your review!');
  };

  const renderStars = (rating) => {
    return '⭐'.repeat(rating) + '☆'.repeat(5 - rating);
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Image source={hotel.image} style={styles.hotelImage} />
        
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>

        <View style={styles.content}>
          <Text style={styles.hotelName}>{hotel.name}</Text>
          <Text style={styles.location}>📍 {hotel.location}</Text>
          
          <View style={styles.ratingContainer}>
            <Text style={styles.rating}>⭐ {hotel.rating} ({hotel.reviews} reviews)</Text>
          </View>

          <Text style={styles.description}>{hotel.description}</Text>

          <View style={styles.amenities}>
            <Text style={styles.sectionTitle}>Amenities</Text>
            {hotel.amenities.map((amenity, index) => (
              <Text key={index} style={styles.amenity}>• {amenity}</Text>
            ))}
          </View>

          {/* Reviews Section */}
          <View style={styles.reviewsSection}>
            <View style={styles.reviewsHeader}>
              <Text style={styles.sectionTitle}>Guest Reviews</Text>
              <TouchableOpacity onPress={handleAddReview}>
                <Text style={styles.addReviewButton}>Add Review</Text>
              </TouchableOpacity>
            </View>

            {reviews.length === 0 ? (
              <Text style={styles.noReviews}>No reviews yet. Be the first to review!</Text>
            ) : (
              reviews.map((review) => (
                <View key={review.id} style={styles.reviewCard}>
                  <View style={styles.reviewHeader}>
                    <Text style={styles.reviewerName}>{review.userName}</Text>
                    <Text style={styles.reviewRating}>{renderStars(review.rating)}</Text>
                  </View>
                  <Text style={styles.reviewComment}>{review.comment}</Text>
                  <Text style={styles.reviewDate}>{review.date}</Text>
                </View>
              ))
            )}
          </View>
        </View>
      </ScrollView>

      {/* Book Button */}
      <View style={styles.footer}>
        <View style={styles.priceContainer}>
          <Text style={styles.price}>${hotel.price}</Text>
          <Text style={styles.night}>/night</Text>
        </View>
        <TouchableOpacity style={styles.bookButton} onPress={handleBookNow}>
          <Text style={styles.bookButtonText}>Book Now</Text>
        </TouchableOpacity>
      </View>

      {/* Add Review Modal */}
      <Modal visible={showReviewModal} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Write a Review</Text>
            
            <Text style={styles.ratingLabel}>Your Rating:</Text>
            <View style={styles.starsContainer}>
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity key={star} onPress={() => setNewReview({...newReview, rating: star})}>
                  <Text style={styles.star}>{star <= newReview.rating ? '⭐' : '☆'}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={styles.reviewInput}
              placeholder="Share your experience..."
              value={newReview.comment}
              onChangeText={(text) => setNewReview({...newReview, comment: text})}
              multiline
              numberOfLines={4}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setShowReviewModal(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.submitButton} onPress={submitReview}>
                <Text style={styles.submitButtonText}>Submit Review</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  hotelImage: { width: '100%', height: 300 },
  backButton: {
    position: 'absolute', top: 50, left: 20,
    backgroundColor: 'rgba(255,255,255,0.9)', width: 40, height: 40,
    borderRadius: 20, justifyContent: 'center', alignItems: 'center'
  },
  backButtonText: { fontSize: 20, fontWeight: 'bold' },
  content: { padding: 20 },
  hotelName: { fontSize: 28, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  location: { fontSize: 16, color: '#666', marginBottom: 12 },
  ratingContainer: { marginBottom: 16 },
  rating: { fontSize: 16, color: '#333', fontWeight: '600' },
  description: { fontSize: 16, lineHeight: 24, color: '#666', marginBottom: 24 },
  amenities: { marginBottom: 24 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#333', marginBottom: 12 },
  amenity: { fontSize: 16, color: '#666', marginBottom: 4 },
  reviewsSection: { marginBottom: 24 },
  reviewsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  addReviewButton: { color: '#FF5A5F', fontSize: 16, fontWeight: '600' },
  noReviews: { textAlign: 'center', color: '#666', fontStyle: 'italic', padding: 20 },
  reviewCard: { backgroundColor: '#f8f8f8', padding: 15, borderRadius: 12, marginBottom: 12 },
  reviewHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  reviewerName: { fontWeight: 'bold', color: '#333' },
  reviewRating: { fontSize: 14 },
  reviewComment: { color: '#666', marginBottom: 8, lineHeight: 20 },
  reviewDate: { fontSize: 12, color: '#999' },
  footer: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 20, borderTopWidth: 1, borderTopColor: '#f0f0f0', backgroundColor: '#fff'
  },
  priceContainer: { flexDirection: 'row', alignItems: 'baseline' },
  price: { fontSize: 24, fontWeight: 'bold', color: '#FF5A5F' },
  night: { fontSize: 16, color: '#666', marginLeft: 4 },
  bookButton: {
    backgroundColor: '#FF5A5F', paddingHorizontal: 24, paddingVertical: 12,
    borderRadius: 12
  },
  bookButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  modalContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
  modalContent: { backgroundColor: '#fff', padding: 20, borderRadius: 16, width: '90%' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  ratingLabel: { fontSize: 16, fontWeight: '600', marginBottom: 10 },
  starsContainer: { flexDirection: 'row', justifyContent: 'center', marginBottom: 20 },
  star: { fontSize: 30, marginHorizontal: 5 },
  reviewInput: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, marginBottom: 20, minHeight: 100 },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between' },
  cancelButton: { padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#ddd', flex: 0.48 },
  cancelButtonText: { textAlign: 'center', color: '#666' },
  submitButton: { backgroundColor: '#FF5A5F', padding: 12, borderRadius: 8, flex: 0.48 },
  submitButtonText: { textAlign: 'center', color: '#fff', fontWeight: 'bold' }
});

export default HotelDetailsScreen;