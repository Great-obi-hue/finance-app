import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Dimensions, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import emailjs from '@emailjs/react-native';

// Import SVGs using your transformer setup
import BottomWavesSvg from '../../assets/images/bottomWaves.svg';

const { width } = Dimensions.get('window');

const ForgotPasswordScreen2 = ({ route, navigation }) => {
  // Extract parameters passed from the previous screen
  const email = route?.params?.email || 'your email';
  const initialServerOtp = route?.params?.serverOtp;

  const [code, setCode] = useState('');
  const [serverOtp, setServerOtp] = useState(initialServerOtp);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  // Validation logic: Change password button only active when code field is filled
  const isFormValid = code.trim().length > 0;

  // Step 1: Verify the typed code matches the server/email OTP code
  const handleChangePassword = async () => {
    if (!isFormValid) return;

    if (code.trim() !== serverOtp) {
      Alert.alert('Invalid Code', 'The verification code you entered is incorrect. Please try again.');
      return;
    }

    setLoading(true);
    try {
      // Code is verified successfully! Proceed to your actual change password screen
      setLoading(false);
      navigation.navigate('ChangePasswordScreen', { email: email });
    } catch (error) {
      setLoading(false);
      Alert.alert('Error', error.message || 'Something went wrong.');
    }
  };

  // Step 2: Handle Resend OTP Code request via EmailJS
  const handleResend = async () => {
    setResending(true);
    try {
      // Generate a new 6-digit code
      const newOtp = Math.floor(100000 + Math.random() * 900000).toString();

      const currentTime = new Date().toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit' 
      });

      const serviceID = 'service_iee1rri';
      const templateID = 'template_d8y81ow';
      const publicKey = 'H_T8Ov8MJd8KNU1uK';

      const templateParams = {
        email: email,
        passcode: newOtp,
        time: currentTime,
      };

      await emailjs.send(serviceID, templateID, templateParams, {
        publicKey: publicKey,
      });

      setServerOtp(newOtp);
      setResending(false);
      Alert.alert('Code Resent', 'Please check your email inbox for the new verification code.');
    } catch (error) {
      setResending(false);
      Alert.alert('Error', error.text || error.message || 'Failed to resend verification code.');
    }
  };

  const handleChangeEmail = () => {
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
                placeholder="Enter 6-digit code"
                placeholderTextColor="#9CA3AF"
                value={code}
                onChangeText={setCode}
                keyboardType="number-pad"
                autoCapitalize="none"
              />
              <TouchableOpacity onPress={handleResend} style={styles.resendWrapper} disabled={resending}>
                <LinearGradient
                  colors={['#4c669f', '#2563EB']}
                  start={{ x: 0, y: 1 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.resendButton}
                >
                  {resending ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <Text style={styles.resendText}>Resend</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </View>

            {/* Subtext descriptions with dynamic email injection */}
            <Text style={styles.infoText}>
              We emailed you a code to verify your account <Text style={styles.emailHighlight}>({email})</Text>
            </Text>

            <Text style={styles.expiryText}>
              This code will expire 15 minutes after this message. If you don't get a message, check your spam folder.
            </Text>

            {/* Change Email Link */}
            <TouchableOpacity onPress={handleChangeEmail} style={styles.changeEmailContainer}>
              <Text style={styles.changeEmailText}>Change your email address</Text>
            </TouchableOpacity>

            {/* Change Password Button with Dynamic Gradient & Activation Logic */}
            <TouchableOpacity
              disabled={!isFormValid || loading}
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
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.actionTextActive}>Change Password</Text>
                  )}
                </LinearGradient>
              ) : (
                <View style={[styles.actionButton, styles.actionButtonDisabled]}>
                  <Text style={styles.actionTextDisabled}>Change Password</Text>
                </View>
              )}
            </TouchableOpacity>

          </ScrollView>
        </View>
      </SafeAreaView>

      {/* Bottom Wave SVG Layer pinned to the absolute bottom */}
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
    minWidth: 85,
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
  emailHighlight: {
    color: '#2563EB',
    fontWeight: '600',
  },
  expiryText: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 16,
    lineHeight: 18,
  },
  changeEmailContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  changeEmailText: {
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