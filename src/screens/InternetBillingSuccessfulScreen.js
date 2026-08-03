import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../components/ThemeContext';

// Adjust this path to wherever "Illustration 2.svg" actually lives in your assets folder
import SuccessIllustration from '../../assets/icons/Illustration 2.svg';

export default function InternetBillingSuccessfulScreen({ navigation }) {
  const { theme } = useTheme();

  const handleConfirm = () => {
    // Goes back to the main tabs (Home) after a successful payment
    navigation.navigate('Tabs');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.illustrationWrapper}>
          <SuccessIllustration width={280} height={220} />
        </View>

        <Text style={styles.successTitle}>Transaction successful!</Text>
        <Text style={styles.successSubtitle}>You've paid your internet bill!</Text>

        <TouchableOpacity activeOpacity={0.85} onPress={handleConfirm} style={styles.confirmWrapper}>
          <LinearGradient
            colors={theme.gradientColors}
            start={{ x: 0, y: 1 }}
            end={{ x: 1, y: 0 }}
            style={styles.confirmButton}
          >
            <Text style={styles.confirmButtonText}>Confirm</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFF',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center', // Centers the content vertically since the header is gone
  },
  illustrationWrapper: {
    marginBottom: 24,
    alignItems: 'center',
  },
  successTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2563EB',
    marginBottom: 8,
    textAlign: 'center',
  },
  successSubtitle: {
    fontSize: 14,
    color: '#1A1A2E',
    marginBottom: 32,
    textAlign: 'center',
  },
  confirmWrapper: {
    width: '100%',
  },
  confirmButton: {
    borderRadius: 30,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});