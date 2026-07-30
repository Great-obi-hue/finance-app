import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

// Import SVGs using your transformer setup
// TODO: Replace with your actual success illustration asset path
import SuccessIllustrationSvg from '../../assets/images/successIllustration.svg';
import BottomWavesSvg from '../../assets/images/bottomWaves.svg';

const { width } = Dimensions.get('window');

const ChangePasswordSuccessfulScreen = ({ navigation }) => {
  const handleOk = () => {
    // Navigate back to Login screen
    navigation.navigate('Login');
  };

  return (
    <View style={styles.container}>
      {/* Background Gradient */}
      <LinearGradient 
        colors={['#4c669f', '#2563EB']} 
        start={{ x: 0, y: 1 }} 
        end={{ x: 1, y: 0 }}
        style={StyleSheet.absoluteFillObject}
      />

      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        {/* Top Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* White Card Container Layer */}
        <View style={styles.cardContainer}>
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            
            {/* Success Illustration SVG Placeholder */}
            <View style={styles.illustrationWrapper}>
              <SuccessIllustrationSvg width={220} height={180} />
            </View>

            {/* Success Title */}
            <Text style={styles.successTitle}>Change password successfully!</Text>

            {/* Success Subtext */}
            <Text style={styles.successSubtitle}>
              You have successfully change password. Please use the new password when Sign in.
            </Text>

            {/* OK Button with Dynamic Gradient */}
            <TouchableOpacity
              onPress={handleOk}
              style={styles.buttonWrapper}
            >
              <LinearGradient
                colors={['#4c669f', '#2563EB']}
                start={{ x: 0, y: 1 }}
                end={{ x: 1, y: 0 }}
                style={styles.actionButton}
              >
                <Text style={styles.actionTextActive}>Ok</Text>
              </LinearGradient>
            </TouchableOpacity>

          </ScrollView>
        </View>
      </SafeAreaView>

      {/* Bottom Wave SVG Layer pinned to the absolute bottom of the screen */}
      <View style={styles.bottomWaveContainer} pointerEvents="none">
        <BottomWavesSvg 
          width={width} 
          height={130} 
          preserveAspectRatio="none"
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2563EB',
  },
  bottomWaveContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  safeArea: {
    flex: 1,
    zIndex: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 15,
  },
  backButton: {
    marginRight: 10,
  },
  cardContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: 5,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 90,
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
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 12,
  },
  successSubtitle: {
    fontSize: 14,
    color: '#4B5563',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 35,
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

export default ChangePasswordSuccessfulScreen;