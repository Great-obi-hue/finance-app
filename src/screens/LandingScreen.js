import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

// Import SVGs as components using the transformer
import BubblesSvg from '../../assets/images/bubbles.svg';
import CardSvg from '../../assets/images/card.svg';
import BottomWavesSvg from '../../assets/images/bottomWaves.svg';

const { width, height } = Dimensions.get('window');

const LandingScreen = ({ navigation }) => {
  return (
    <LinearGradient
      colors={['#4c669f', '#2563EB']}
      start={{ x: 0, y: 1 }}
      end={{ x: 1, y: 0 }}
      style={styles.container}
    >
      {/* 1. Bubbles Background SVG */}
      <BubblesSvg
        width={width * 0.7}
        height={height * 0.4}
        style={styles.bubblesImage}
      />

      {/* 2. Floating Card Graphic SVG */}
      <CardSvg
        width={width * 0.85}
        height={220}
        style={styles.cardImage}
      />

      {/* 3. Bottom Wave SVG */}
      <BottomWavesSvg
        width={width}
        height={130}
        preserveAspectRatio="none"
        style={styles.bottomWaveImage}
      />

      {/* Foreground UI Content */}
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.contentContainer}>

          {/* Text Section */}
          <View style={styles.textSection}>
            <Text style={styles.title}>FynZo</Text>
            <Text style={styles.subtitle}>
              Empower your smart financial management, offering seamless tracking, secure transactions, and effortless budgeting for your daily needs.            </Text>
          </View>

          {/* Action Button */}
          <TouchableOpacity
            style={styles.nextButton}
            onPress={() => navigation.navigate('Login')}
          >
            <Ionicons name="arrow-forward" size={24} color="#111827" />
          </TouchableOpacity>

        </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  bubblesImage: {
    position: 'absolute',
    top: -20,
    left: -30,
    zIndex: 1,
  },
  cardImage: {
    position: 'absolute',
    top: '12%',
    right: '-10%',
    transform: [{ rotate: '15deg' }],
    zIndex: 2,
  },
  bottomWaveImage: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 1,
  },
  safeArea: {
    flex: 1,
    zIndex: 3,
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 28,
    paddingBottom: 45,
  },
  textSection: {
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.85)',
    lineHeight: 22,
  },
  nextButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'flex-end',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
});

export default LandingScreen;