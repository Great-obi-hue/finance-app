import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Dimensions, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

// Import SVGs using your transformer setup
import BottomWavesSvg from '../../assets/images/bottomWaves.svg';

const { width } = Dimensions.get('window');

const ForgotPasswordScreen2 = ({ navigation }) => {
  const [code, setCode] = useState('');

  // Validation logic: Change password button only active when code field is filled
  const isFormValid = code.trim().length > 0;

  const handleChangePassword = () => {
    if (isFormValid) {
      // Navigate to the next screen or success state
      navigation.navigate('NewPassword');
    }
  };

  const handleResend = () => {
    // Resend code logic here
  };

  const handleChangePhoneNumber = () => {
    navigation.goBack();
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
          <Text style={styles.headerTitle}>Forgot password</Text>
        </View>

        {/* White Card Container Layer */}
        <View style={styles.cardContainer}>
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            
            {/* Input Label */}
            <Text style={styles.inputLabel}>Type a code</Text>

            {/* Code Input Row with Resend Button */}
            <View style={styles.inputRow}>
              <TextInput
                style={styles.codeInput}
                placeholder="8422"
                placeholderTextColor="#9CA3AF"
                value={code}
                onChangeText={setCode}
                keyboardType="number-pad"
              />
              <TouchableOpacity onPress={handleResend} style={styles.resendWrapper}>
                <LinearGradient
                  colors={['#4c669f', '#2563EB']}
                  start={{ x: 0, y: 1 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.resendButton}
                >
                  <Text style={styles.resendText}>Resend</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            {/* Subtext descriptions */}
            <Text style={styles.infoText}>
              We texted you a code to verify your phone number <Text style={styles.phoneHighlight}>(+84) 0398829xxx</Text>
            </Text>

            <Text style={styles.expiryText}>
              This code will expired 10 minutes after this message. If you don't get a message.
            </Text>

            {/* Change Phone Number Link */}
            <TouchableOpacity onPress={handleChangePhoneNumber} style={styles.changePhoneContainer}>
              <Text style={styles.changePhoneText}>Change your phone number</Text>
            </TouchableOpacity>

            {/* Change Password Button with Dynamic Gradient & Activation Logic */}
            <TouchableOpacity
              disabled={!isFormValid}
              onPress={handleChangePassword}
              style={styles.buttonWrapper}
            >
              {isFormValid ? (
                <LinearGradient
                  colors={['#4c669f', '#2563EB']}
                  start={{ x: 0, y: 1 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.actionButton}
                >
                  <Text style={styles.actionTextActive}>Change password</Text>
                </LinearGradient>
              ) : (
                <View style={[styles.actionButton, styles.actionButtonDisabled]}>
                  <Text style={styles.actionTextDisabled}>Change password</Text>
                </View>
              )}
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
    paddingTop: 45,
    paddingBottom: 25,
  },
  backButton: {
    marginRight: 10,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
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
    paddingTop: 28,
    paddingBottom: 90,
  },
  inputLabel: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 6,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  codeInput: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: '#1F2937',
    marginRight: 12,
  },
  resendWrapper: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  resendButton: {
    paddingVertical: 13,
    paddingHorizontal: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  resendText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  infoText: {
    fontSize: 13,
    color: '#4B5563',
    marginBottom: 8,
    lineHeight: 18,
  },
  phoneHighlight: {
    color: '#2563EB',
    fontWeight: '600',
  },
  expiryText: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 16,
    lineHeight: 18,
  },
  changePhoneContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  changePhoneText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2563EB',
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
  actionButtonDisabled: {
    backgroundColor: '#F3F4F6',
  },
  actionTextActive: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  actionTextDisabled: {
    color: '#9CA3AF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ForgotPasswordScreen2;