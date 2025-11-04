import axios from 'axios';

const FAKE_STORE_API = 'https://fakestoreapi.com';
const WEATHER_API_KEY = 'your-weather-api-key'; 

export const apiService = {
  
  async getRecommendedDeals() {
    try {
      const response = await axios.get(`${FAKE_STORE_API}/products?limit=5`);
      return response.data.map(product => ({
        id: product.id.toString(),
        name: product.title,
        location: 'Various Locations',
        price: Math.round(product.price * 10), 
        rating: Math.min(5, (product.rating?.rate || 4) + 0.5),
        image: { uri: product.image },
        description: product.description,
        category: product.category
      }));
    } catch (error) {
      console.error('Error fetching deals:', error);
      return [];
    }
  },

  
  async getWeatherData(city) {
    try {
      
      const mockWeather = {
        temperature: Math.round(Math.random() * 30 + 10), 
        description: ['Sunny', 'Cloudy', 'Rainy'][Math.floor(Math.random() * 3)],
        icon: '01d'
      };
      return mockWeather;
      
     
    } catch (error) {
      console.error('Error fetching weather:', error);
      return null;
    }
  }
};