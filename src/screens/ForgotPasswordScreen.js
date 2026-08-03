import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Dimensions, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import emailjs from '@emailjs/react-native'; // Or your respective email package

// Import SVGs using your transformer setup
import BottomWavesSvg from '../../assets/images/bottomWaves.svg';

const { width } = Dimensions.get('window');

const ForgotPasswordScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  // Validation logic: Button only active when email field is filled
  const isFormValid = email.trim().length > 0;

  const handleSend = async () => {
    if (!isFormValid) return;

    setLoading(true);
    try {
      // 1. Generate a secure 6-digit OTP code
      const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();

      // 2. Generate current real-time date/time string
      const currentTime = new Date().toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit' 
      }); 
      // Or if you want date + time: new Date().toLocaleString()

      // 3. Configure parameters matching your EmailJS template variables
      const serviceID = 'service_iee1rri';
      const templateID = 'template_d8y81ow';
      const publicKey = 'H_T8Ov8MJd8KNU1uK';

      const templateParams = {
        email: email.trim(),       
        passcode: generatedOtp,   
        time: currentTime,         
      };

      await emailjs.send(serviceID, templateID, templateParams, {
        publicKey: publicKey,
      });

      setLoading(false);

      // 4. Navigate forward
      navigation.navigate('ForgotPassword2', { 
        email: email.trim(), 
        serverOtp: generatedOtp 
      });

    } catch (error) {
      setLoading(false);
      Alert.alert('Error', error.text || error.message || 'Failed to send verification code.');
    }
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
            <Text style={styles.inputLabel}>Type your email address</Text>

            {/* Email Input */}
            <TextInput
              style={styles.input}
              placeholder="name@example.com"
              placeholderTextColor="#9CA3AF"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            {/* Subtext description */}
            <Text style={styles.infoText}>
              We will email you a 6-digit verification code to reset your password.
            </Text>

            {/* Send Button with Dynamic Gradient & Activation Logic */}
            <TouchableOpacity
              disabled={!isFormValid || loading}
              onPress={handleSend}
              style={styles.buttonWrapper}
            >
              {isFormValid ? (
                <LinearGradient
                  colors={['#4c669f', '#2563EB']}
                  start={{ x: 0, y: 1 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.sendButton}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.sendTextActive}>Send Code</Text>
                  )}
                </LinearGradient>
              ) : (
                <View style={[styles.sendButton, styles.sendButtonDisabled]}>
                  <Text style={styles.sendTextDisabled}>Send Code</Text>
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
    paddingTop: 32,
    paddingBottom: 90,
  },
  inputLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: '#1F2937',
    marginBottom: 16,
  },
  infoText: {
    fontSize: 13,
    color: '#4B5563',
    marginBottom: 24,
    lineHeight: 18,
  },
  buttonWrapper: {
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
  },
  sendButton: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  sendButtonDisabled: {
    backgroundColor: '#F3F4F6',
  },
  sendTextActive: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  sendTextDisabled: {
    color: '#9CA3AF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ForgotPasswordScreen;