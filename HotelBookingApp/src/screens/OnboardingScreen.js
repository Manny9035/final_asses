import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Dimensions, StatusBar } from 'react-native';
import { Images } from '../utils/images';

const { width, height } = Dimensions.get('window');

const OnboardingScreen = ({ onComplete }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      id: 1,
      title: 'Discover Amazing Hotels',
      description: 'Find the perfect hotel for your next adventure.',
      image: Images.onboarding.screen1
    },
    {
      id: 2,
      title: 'Easy Booking Process',
      description: 'Book your dream stay in just a few taps.',
      image: Images.onboarding.screen2
    },
    {
      id: 3,
      title: 'Read Genuine Reviews',
      description: 'Make informed decisions with real guest reviews.',
      image: Images.onboarding.screen3
    }
  ];

  const handleNext = () => {
    if (currentSlide === slides.length - 1) {
      onComplete();
    } else {
      setCurrentSlide(currentSlide + 1);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      <TouchableOpacity style={styles.skipButton} onPress={onComplete}>
        <Text style={styles.skipText}>Skip</Text>
      </TouchableOpacity>

      <View style={styles.imageContainer}>
        <Image source={slides[currentSlide].image} style={styles.image} resizeMode="cover" />
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>{slides[currentSlide].title}</Text>
        <Text style={styles.description}>{slides[currentSlide].description}</Text>
        
        <View style={styles.indicatorContainer}>
          {slides.map((_, index) => (
            <View key={index} style={[styles.indicator, currentSlide === index && styles.activeIndicator]} />
          ))}
        </View>

        <TouchableOpacity style={styles.button} onPress={handleNext}>
          <Text style={styles.buttonText}>
            {currentSlide === slides.length - 1 ? 'Get Started' : 'Next'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  skipButton: { position: 'absolute', top: 60, right: 20, zIndex: 10, padding: 10 },
  skipText: { color: '#666', fontSize: 16, fontWeight: '500' },
  imageContainer: { width: width, height: height * 0.5, marginTop: 80 },
  image: { width: '100%', height: '100%' },
  content: { flex: 1, padding: 40, justifyContent: 'flex-end', paddingBottom: 60 },
  title: { fontSize: 32, fontWeight: 'bold', textAlign: 'center', marginBottom: 20, color: '#333', lineHeight: 38 },
  description: { fontSize: 16, textAlign: 'center', marginBottom: 40, color: '#666', lineHeight: 24 },
  indicatorContainer: { flexDirection: 'row', justifyContent: 'center', marginBottom: 30 },
  indicator: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#E0E0E0', marginHorizontal: 4 },
  activeIndicator: { backgroundColor: '#FF5A5F', width: 24 },
  button: { backgroundColor: '#FF5A5F', paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});

export default OnboardingScreen;