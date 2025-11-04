import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  Image, 
  TextInput, 
  ScrollView, 
  ActivityIndicator,
  Dimensions 
} from 'react-native';
import { apiService } from '../services/api';

const { width } = Dimensions.get('window');

const ExploreScreen = ({ navigation }) => {
  const [hotels, setHotels] = useState([]);
  const [filteredHotels, setFilteredHotels] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [apiDeals, setApiDeals] = useState([]);
  const [dealsLoading, setDealsLoading] = useState(false);


  const sampleHotels = [
    {
      id: '1',
      name: 'Luxury Resort & Spa',
      location: 'Bali, Indonesia',
      price: 299,
      rating: 4.8,
      reviews: 1247,
      image: { uri: 'https://picsum.photos/400/300?random=1' },
      description: 'Beautiful luxury resort with private beach',
      amenities: ['Pool', 'Spa', 'Beach Front', 'Free WiFi']
    },
    {
      id: '2',
      name: 'City Center Hotel',
      location: 'New York, USA',
      price: 199,
      rating: 4.3,
      reviews: 892,
      image: { uri: 'https://picsum.photos/400/300?random=2' },
      description: 'Modern hotel in heart of the city',
      amenities: ['Gym', 'Restaurant', 'City View', 'Free WiFi']
    },
    {
      id: '3',
      name: 'Mountain Retreat',
      location: 'Swiss Alps',
      price: 349,
      rating: 4.9,
      reviews: 567,
      image: { uri: 'https://picsum.photos/400/300?random=3' },
      description: 'Cozy retreat with mountain views',
      amenities: ['Fireplace', 'Mountain View', 'Ski-in/Ski-out']
    },
    {
      id: '4',
      name: 'Beachfront Paradise',
      location: 'Maldives',
      price: 499,
      rating: 4.7,
      reviews: 2341,
      image: { uri: 'https://picsum.photos/400/300?random=4' },
      description: 'Luxury overwater bungalows',
      amenities: ['Private Pool', 'Beach Front', 'Spa', 'Free WiFi']
    },
    {
      id: '5',
      name: 'Business Hotel',
      location: 'Tokyo, Japan',
      price: 159,
      rating: 4.2,
      reviews: 678,
      image: { uri: 'https://picsum.photos/400/300?random=5' },
      description: 'Perfect for business travelers',
      amenities: ['Business Center', 'Gym', 'Restaurant', 'Free WiFi']
    }
  ];

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterHotels();
  }, [searchQuery, selectedFilter, hotels]);

  const loadData = async () => {
    setLoading(true);
    
    
    setHotels(sampleHotels);
    setFilteredHotels(sampleHotels);
    
    
    await loadApiDeals();
    
    setLoading(false);
  };

  const loadApiDeals = async () => {
    setDealsLoading(true);
    try {
      const deals = await apiService.getRecommendedDeals();
      setApiDeals(deals);
    } catch (error) {
      console.error('Error loading deals:', error);
    } finally {
      setDealsLoading(false);
    }
  };

  const filterHotels = () => {
    let filtered = [...hotels];

    if (searchQuery) {
      filtered = filtered.filter(hotel =>
        hotel.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        hotel.location.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (selectedFilter === 'budget') {
      filtered = filtered.filter(hotel => hotel.price < 200);
    } else if (selectedFilter === 'mid-range') {
      filtered = filtered.filter(hotel => hotel.price >= 200 && hotel.price < 400);
    } else if (selectedFilter === 'luxury') {
      filtered = filtered.filter(hotel => hotel.price >= 400);
    }

    setFilteredHotels(filtered);
  };

  const renderHotelCard = ({ item }) => (
    <TouchableOpacity style={styles.hotelCard} onPress={() => navigation.navigate('HotelDetails', { hotel: item })}>
      <Image source={item.image} style={styles.hotelImage} />
      <View style={styles.hotelInfo}>
        <Text style={styles.hotelName}>{item.name}</Text>
        <Text style={styles.hotelLocation}>📍 {item.location}</Text>
        <View style={styles.ratingContainer}>
          <Text style={styles.rating}>⭐ {item.rating}</Text>
          <Text style={styles.reviews}>({item.reviews})</Text>
        </View>
        <View style={styles.priceContainer}>
          <Text style={styles.price}>${item.price}</Text>
          <Text style={styles.night}>/night</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderDealCard = ({ item }) => (
    <TouchableOpacity style={styles.dealCard} onPress={() => navigation.navigate('HotelDetails', { hotel: item })}>
      <View style={styles.dealBadge}>
        <Text style={styles.dealBadgeText}>Hot Deal 🔥</Text>
      </View>
      <Image source={item.image} style={styles.dealImage} />
      <View style={styles.dealInfo}>
        <Text style={styles.dealName} numberOfLines={2}>{item.name}</Text>
        <Text style={styles.dealLocation}>📍 {item.location}</Text>
        <View style={styles.ratingContainer}>
          <Text style={styles.rating}>⭐ {item.rating}</Text>
        </View>
        <View style={styles.priceContainer}>
          <Text style={styles.dealPrice}>${item.price}</Text>
          <Text style={styles.night}>/night</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  // Shorter filter labels
  const filters = [
    { id: 'all', label: 'All' },
    { id: 'budget', label: 'Budget' },
    { id: 'mid-range', label: 'Mid' },
    { id: 'luxury', label: 'Luxury' }
  ];

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF5A5F" />
        <Text style={styles.loadingText}>Loading hotels...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {}
      <View style={styles.header}>
        <Text style={styles.title}>Find Your Perfect Stay</Text>
        <Text style={styles.subtitle}>Discover amazing hotels worldwide</Text>
      </View>

      {}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search hotels or locations..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {}
      <View style={styles.filterSection}>
        <Text style={styles.filterLabel}>Filter by price:</Text>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContainer}
        >
          {filters.map((filter) => (
            <TouchableOpacity
              key={filter.id}
              style={[
                styles.filterChip,
                selectedFilter === filter.id && styles.filterChipActive
              ]}
              onPress={() => setSelectedFilter(filter.id)}
            >
              <Text style={[
                styles.filterText,
                selectedFilter === filter.id && styles.filterTextActive
              ]}>
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {}
      <ScrollView 
        style={styles.mainScroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {}
        {apiDeals.length > 0 && (
          <View style={styles.dealsSection}>
            <Text style={styles.sectionTitle}>Hot Deals 🔥</Text>
            {dealsLoading ? (
              <ActivityIndicator color="#FF5A5F" style={styles.dealsLoading} />
            ) : (
              <FlatList
                horizontal
                data={apiDeals}
                renderItem={renderDealCard}
                keyExtractor={item => item.id}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.dealsList}
                snapToAlignment="start"
                decelerationRate="fast"
              />
            )}
          </View>
        )}

        {}
        <View style={styles.hotelsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>All Hotels</Text>
            <Text style={styles.resultsCount}>({filteredHotels.length} found)</Text>
          </View>
          
          {filteredHotels.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No hotels found</Text>
              <Text style={styles.emptySubtext}>
                Try adjusting your search or filters
              </Text>
            </View>
          ) : (
            filteredHotels.map((hotel) => (
              <TouchableOpacity 
                key={hotel.id} 
                style={styles.hotelCard} 
                onPress={() => navigation.navigate('HotelDetails', { hotel })}
              >
                <Image source={hotel.image} style={styles.hotelImage} />
                <View style={styles.hotelInfo}>
                  <Text style={styles.hotelName}>{hotel.name}</Text>
                  <Text style={styles.hotelLocation}>📍 {hotel.location}</Text>
                  <View style={styles.ratingContainer}>
                    <Text style={styles.rating}>⭐ {hotel.rating}</Text>
                    <Text style={styles.reviews}>({hotel.reviews})</Text>
                  </View>
                  <View style={styles.priceContainer}>
                    <Text style={styles.price}>${hotel.price}</Text>
                    <Text style={styles.night}>/night</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 10,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 10,
    backgroundColor: '#fff',
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    backgroundColor: '#f8f8f8',
  },
  filterSection: {
    paddingHorizontal: 20,
    paddingBottom: 15,
    backgroundColor: '#fff',
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  filterContainer: {
    flexDirection: 'row',
  },
  filterChip: {
    backgroundColor: '#f8f8f8',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    minWidth: 60, 
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterChipActive: {
    backgroundColor: '#FF5A5F',
    borderColor: '#FF5A5F',
  },
  filterText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  filterTextActive: {
    color: '#fff',
  },
  mainScroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  dealsSection: {
    marginBottom: 25,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  dealsLoading: {
    marginVertical: 20,
  },
  dealsList: {
    paddingRight: 10,
  },
  dealCard: {
    width: width * 0.75,
    backgroundColor: '#fff',
    borderRadius: 16,
    marginRight: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    position: 'relative',
  },
  dealBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: '#FF5A5F',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    zIndex: 1,
  },
  dealBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  dealImage: {
    width: '100%',
    height: 150,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  dealInfo: {
    padding: 15,
  },
  dealName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
    height: 40,
  },
  dealLocation: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  dealPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF5A5F',
  },
  hotelsSection: {
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  resultsCount: {
    fontSize: 14,
    color: '#666',
  },
  hotelCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  hotelImage: {
    width: '100%',
    height: 200,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  hotelInfo: {
    padding: 16,
  },
  hotelName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  hotelLocation: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  rating: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  reviews: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  price: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FF5A5F',
  },
  night: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});

export default ExploreScreen;