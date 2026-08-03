import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Dimensions, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import {TermsAndConditionsScreen} from './TermsAndConditionsScreen';

// Firebase imports for Email/Password Auth
import { auth, db } from '../config/firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

// Import SVGs using your transformer setup
import SignUpIllustrationSvg from '../../assets/images/signUpIllustration.svg';
import BottomWavesSvg from '../../assets/images/bottomWaves.svg';

const { width } = Dimensions.get('window');

const SignupScreen = ({ navigation }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [loading, setLoading] = useState(false);

  // Validation logic: Button active when inputs are filled and terms are checked
  const isFormValid = name.trim().length > 0 && email.trim().length > 0 && password.trim().length > 0 && isChecked;

  // Handle Account Creation with Email & Password
  const handleSignUp = async () => {
    if (!isFormValid) return;

    setLoading(true);
    try {
      // 1. Create user in Firebase Authentication
      const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const user = userCredential.user;

      // 2. Save user profile data into the 'users' collection using their uid as document ID
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        userName: name.trim(),
        email: email.trim(),
        createdAt: serverTimestamp(),
      }, { merge: true });

      setLoading(false);
      navigation.replace('Tabs');
    } catch (error) {
      setLoading(false);
      Alert.alert('Sign Up Failed', error.message);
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
          <Text style={styles.headerTitle}>Sign up</Text>
        </View>

        {/* White Card Container Layer */}
        <View style={styles.cardContainer}>
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            
            {/* Welcome Text */}
            <Text style={styles.welcomeTitle}>Welcome to us,</Text>
            <Text style={styles.welcomeSubtitle}>Hello there, create New account</Text>

            {/* Central Illustration SVG */}
            <View style={styles.illustrationWrapper}>
              <SignUpIllustrationSvg width={140} height={120} />
            </View>

            {/* Form Inputs */}
            <View style={styles.formContainer}>
              <TextInput
                style={styles.input}
                placeholder="UserName"
                placeholderTextColor="#9CA3AF"
                value={name}
                onChangeText={setName}
              />

              <TextInput
                style={styles.input}
                placeholder="Email Address"
                placeholderTextColor="#9CA3AF"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />

              <View style={styles.passwordContainer}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Password"
                  placeholderTextColor="#9CA3AF"
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <Ionicons 
                    name={showPassword ? "eye-outline" : "eye-off-outline"} 
                    size={20} 
                    color="#9CA3AF" 
                  />
                </TouchableOpacity>
              </View>

              {/* Terms and Conditions Checkbox */}
              <View style={styles.termsRow}>
                <TouchableOpacity 
                  style={[styles.checkbox, isChecked && styles.checkboxChecked]} 
                  onPress={() => setIsChecked(!isChecked)}
                >
                  {isChecked && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
                </TouchableOpacity>
                <Text style={styles.termsText}>
                  By creating an account you agree to our{' '}
                  <Text 
                    style={styles.termsLink}
                    onPress={() => navigation.navigate('TermsAndConditions')}
                  >
                    Term and Conditions
                  </Text>
                </Text>
              </View>
            </View>

            {/* Action Button */}
            <TouchableOpacity
              disabled={!isFormValid || loading}
              onPress={handleSignUp}
              style={styles.buttonWrapper}
            >
              {isFormValid ? (
                <LinearGradient
                  colors={['#4c669f', '#2563EB']}
                  start={{ x: 0, y: 1 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.signInButton}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.signInTextActive}>Sign up</Text>
                  )}
                </LinearGradient>
              ) : (
                <View style={[styles.signInButton, styles.signInButtonDisabled]}>
                  <Text style={styles.signInTextDisabled}>Sign up</Text>
                </View>
              )}
            </TouchableOpacity>

            {/* Footer Navigation */}
            <View style={styles.footerContainer}>
              <Text style={styles.footerText}>Have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={styles.signUpText}>Sign In</Text>
              </TouchableOpacity>
            </View>

          </ScrollView>
        </View>
      </SafeAreaView>

      {/* Bottom Wave SVG Layer */}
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
    paddingTop: 24,
    paddingBottom: 90,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 10,
  },
  illustrationWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
  formContainer: {
    marginBottom: 10,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: '#1F2937',
    marginBottom: 12,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 10,
  },
  passwordInput: {
    flex: 1,
    fontSize: 14,
    color: '#1F2937',
    padding: 0,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    borderRadius: 4,
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F9FAFB',
  },
  checkboxChecked: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  termsText: {
    flex: 1,
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 18,
  },
  termsLink: {
    fontWeight: '600',
    color: '#2563EB',
  },
  buttonWrapper: {
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 4,
  },
  signInButton: {
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  signInButtonDisabled: {
    backgroundColor: '#F3F4F6',
  },
  signInTextActive: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  signInTextDisabled: {
    color: '#9CA3AF',
    fontSize: 16,
    fontWeight: '600',
  },
  footerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 15,
  },
  footerText: {
    fontSize: 13,
    color: '#6B7280',
  },
  signUpText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2563EB',
  },
});

export default SignupScreen;