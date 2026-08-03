import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../components/ThemeContext';
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from 'expo-linear-gradient';

import { auth } from '../config/firebase';
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from 'firebase/auth';

const ChangePassword = ({ navigation }) => {
  const { theme } = useTheme();
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [loading, setLoading] = useState(false);

  const isFormValid = passwords.current.trim() && passwords.new.trim() && passwords.confirm.trim();

  const handleChangePassword = async () => {
    if (!isFormValid) return;

    if (passwords.new !== passwords.confirm) {
      Alert.alert('Error', 'New passwords do not match.');
      return;
    }

    if (passwords.new.length < 6) {
      Alert.alert('Error', 'Password should be at least 6 characters long.');
      return;
    }

    setLoading(true);
    try {
      const user = auth.currentUser;

      if (!user || !user.email) {
        throw new Error('No active user session found. Please log in again.');
      }

      // Firebase requires re-authentication before updating sensitive credentials like passwords
      const credential = EmailAuthProvider.credential(user.email, passwords.current.trim());
      await reauthenticateWithCredential(user, credential);

      // Update password in Firebase
      await updatePassword(user, passwords.new.trim());

      setLoading(false);
      // Immediately navigate back without an alert popup
      navigation.goBack();
      
    } catch (error) {
      setLoading(false);
      let errorMsg = error.message;
      if (error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
        errorMsg = 'The current password you entered is incorrect.';
      }
      Alert.alert('Update Failed', errorMsg);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={[styles.container, { backgroundColor: theme.background }]}>
      <SafeAreaView>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Icon name="chevron-back-outline" size={28} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: theme.text }]}>Change password</Text>
        </View>

        {/* Form Card */}
        <View style={[styles.card, { backgroundColor: theme.card }]}>
          {['Recent password', 'New password', 'Confirm password'].map((label, index) => (
            <View key={index} style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
              <TextInput
                style={[styles.input, { borderColor: theme.border, color: theme.text }]}
                placeholder={label}
                placeholderTextColor="#999"
                secureTextEntry
                autoCapitalize="none"
                onChangeText={(text) => {
                  const key = Object.keys(passwords)[index];
                  setPasswords({ ...passwords, [key]: text });
                }}
              />
            </View>
          ))}

          <TouchableOpacity
            disabled={!isFormValid || loading}
            onPress={handleChangePassword}
            style={styles.buttonWrapper}
          >
            {isFormValid ? (
              <LinearGradient
                colors={theme.gradientColors}
                start={{ x: 0, y: 1 }}
                end={{ x: 1, y: 0 }}
                style={styles.button}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>Change password</Text>
                )}
              </LinearGradient>
            ) : (
              <View style={[styles.button, { backgroundColor: '#ccc' }]}>
                <Text style={styles.buttonText}>Change password</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 75,
    paddingBottom: 40,
  },
  backButton: {
    marginRight: 10
  },
  title: {
    fontSize: 22,
    fontWeight: '700'
  },
  card: {
    marginHorizontal: 20,
    padding: 25,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 5,
    backgroundColor: '#FFFFFF',
  },
  inputGroup: {
    marginBottom: 20
  },
  label: {
    fontSize: 13,
    marginBottom: 8,
    opacity: 0.7
  },
  input: {
    borderWidth: 1.2,
    borderRadius: 14,
    padding: 16,
    fontSize: 16,
    backgroundColor: '#FAFAFA'
  },
  buttonWrapper: {
    marginTop: 10,
    borderRadius: 18,
    overflow: 'hidden',
  },
  button: {
    padding: 18,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600'
  }
});

export default ChangePassword;