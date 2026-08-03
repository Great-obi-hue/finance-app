import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Dimensions, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { auth } from '../config/firebase';
import { updatePassword } from 'firebase/auth';

import BottomWavesSvg from '../../assets/images/bottomWaves.svg';

const { width } = Dimensions.get('window');

const ChangePasswordScreen = ({ route, navigation }) => {
  const email = route?.params?.email || '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const isFormValid = newPassword.trim().length > 0 && confirmPassword.trim().length > 0 && newPassword === confirmPassword;

  const handleChangePassword = async () => {
    if (!isFormValid) return;

    setLoading(true);
    try {
      const user = auth.currentUser;

      if (!user) {
        throw new Error('Active user session missing. Please restart the password reset process.');
      }

      await updatePassword(user, newPassword.trim());

      setLoading(false);
      navigation.navigate('ChangePasswordSuccessfulScreen');
    } catch (error) {
      setLoading(false);
      Alert.alert('Update Failed', error.message);
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient 
        colors={['#4c669f', '#2563EB']} 
        start={{ x: 0, y: 1 }} 
        end={{ x: 1, y: 0 }}
        style={StyleSheet.absoluteFillObject}
      />
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Change password</Text>
        </View>

        <View style={styles.cardContainer}>
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <Text style={styles.inputLabel}>Type your new password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="****************"
                placeholderTextColor="#9CA3AF"
                secureTextEntry={!showNewPassword}
                value={newPassword}
                onChangeText={setNewPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity onPress={() => setShowNewPassword(!showNewPassword)}>
                <Ionicons name={showNewPassword ? "eye-outline" : "eye-off-outline"} size={20} color="#9CA3AF" />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Confirm password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="****************"
                placeholderTextColor="#9CA3AF"
                secureTextEntry={!showConfirmPassword}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                <Ionicons name={showConfirmPassword ? "eye-outline" : "eye-off-outline"} size={20} color="#9CA3AF" />
              </TouchableOpacity>
            </View>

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
                    <Text style={styles.actionTextActive}>Change password</Text>
                  )}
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

      <View style={styles.bottomWaveContainer} pointerEvents="none">
        <BottomWavesSvg width={width} height={130} preserveAspectRatio="none" />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#2563EB' },
  bottomWaveContainer: { position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 10 },
  safeArea: { flex: 1, zIndex: 2 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 45, paddingBottom: 25 },
  backButton: { marginRight: 10 },
  headerTitle: { fontSize: 18, fontWeight: '600', color: '#FFFFFF' },
  cardContainer: { flex: 1, backgroundColor: '#FFFFFF', borderTopLeftRadius: 30, borderTopRightRadius: 30, marginTop: 5, overflow: 'hidden' },
  scrollContent: { paddingHorizontal: 24, paddingTop: 28, paddingBottom: 90 },
  inputLabel: { fontSize: 13, color: '#6B7280', marginBottom: 6 },
  passwordContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, marginBottom: 16 },
  passwordInput: { flex: 1, fontSize: 15, color: '#1F2937', padding: 0 },
  buttonWrapper: { width: '100%', borderRadius: 12, overflow: 'hidden', marginTop: 8 },
  actionButton: { paddingVertical: 16, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  actionButtonDisabled: { backgroundColor: '#F3F4F6' },
  actionTextActive: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  actionTextDisabled: { color: '#9CA3AF', fontSize: 16, fontWeight: '600' },
});

export default ChangePasswordScreen;