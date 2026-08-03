import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../components/ThemeContext';
import SuccessIllustration from '../../assets/images/successIllustration.svg';

const MobileSuccessfulScreen = ({ navigation }) => {
  const { theme } = useTheme();

  const handleConfirm = () => {
    navigation.navigate('Tabs');
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]} edges={['top', 'left', 'right']}>
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* Success Illustration SVG */}
          <View style={styles.illustrationWrapper}>
            <SuccessIllustration width={220} height={180} />
          </View>

          {/* Success Title */}
          <Text style={[styles.successTitle, { color: theme.text }]}>Recharge successful!</Text>

          {/* Success Subtext */}
          <Text style={[styles.successSubtitle, { color: '#9CA3AF' }]}>
            You have successfully paid mobile recharge!
          </Text>

          {/* Confirm Button with Dynamic Gradient */}
          <TouchableOpacity
            onPress={handleConfirm}
            style={styles.buttonWrapper}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={theme.gradientColors}
              start={{ x: 0, y: 1 }}
              end={{ x: 1, y: 0 }}
              style={styles.actionButton}
            >
              <Text style={styles.actionTextActive}>Confirm</Text>
            </LinearGradient>
          </TouchableOpacity>

        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingTop: 70,
    paddingBottom: 30,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 40,
    alignItems: 'center',
  },
  illustrationWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
  },
  successTitle: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
  },
  successSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 40,
    paddingHorizontal: 10,
  },
  buttonWrapper: {
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
  },
  actionButton: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  actionTextActive: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default MobileSuccessfulScreen;