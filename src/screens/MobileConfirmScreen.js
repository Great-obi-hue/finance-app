import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../components/ThemeContext';

const MobileConfirmScreen = ({ route, navigation }) => {
  const { theme } = useTheme();

  // Retrieve params passed from MobileRechargeScreen (with fallback defaults)
  const { account = '**** **** 6789', recipient = '+8564757899', initialAmount = '$1000' } = route?.params || {};

  const [toValue, setToValue] = useState(recipient);
  const [amountValue, setAmountValue] = useState(initialAmount);

  const handleConfirm = () => {
navigation.navigate('MobileSuccessful');
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]} edges={['top', 'left', 'right']}>
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="chevron-back" size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.text }]}>Confirm</Text>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Text style={[styles.subtitleText, { color: '#9CA3AF' }]}>Confirm transaction information</Text>

          {/* From Field (Read-only / Selected Account Number) */}
          <Text style={[styles.sectionLabel, { color: theme.text, marginTop: 10 }]}>From</Text>
          <TextInput
            style={[styles.input, styles.readOnlyInput, { backgroundColor: theme.card, borderColor: theme.border, color: theme.text }]}
            value={account}
            editable={false}
          />

          {/* To Field (Editable) */}
          <Text style={[styles.sectionLabel, { color: theme.text }]}>To</Text>
          <TextInput
            style={[styles.input, { backgroundColor: theme.card, borderColor: theme.border, color: theme.text }]}
            value={toValue}
            onChangeText={setToValue}
            keyboardType="phone-pad"
            placeholder="Recipient number"
            placeholderTextColor="#9CA3AF"
          />

          {/* Amount Field (Editable) */}
          <Text style={[styles.sectionLabel, { color: theme.text }]}>Amount</Text>
          <TextInput
            style={[styles.input, { backgroundColor: theme.card, borderColor: theme.border, color: theme.text }]}
            value={amountValue}
            onChangeText={setAmountValue}
            keyboardType="numeric"
            placeholder="Enter amount"
            placeholderTextColor="#9CA3AF"
          />

          {/* Confirm Button */}
          <TouchableOpacity onPress={handleConfirm} style={styles.buttonWrapper}>
            <LinearGradient
              colors={theme.gradientColors}
              start={{ x: 0, y: 1 }}
              end={{ x: 1, y: 0 }}
              style={styles.confirmButton}
            >
              <Text style={styles.confirmTextActive}>Confirm</Text>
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
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 70,
    paddingBottom: 30,
  },
  backButton: {
    marginRight: 10,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  subtitleText: {
    fontSize: 13,
    marginBottom: 10,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 10,
    paddingBottom: 40,
  },
  sectionLabel: {
    fontSize: 13,
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 14,
    marginBottom: 20,
  },
  readOnlyInput: {
    opacity: 0.8,
  },
  buttonWrapper: {
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 20,
  },
  confirmButton: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  confirmTextActive: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default MobileConfirmScreen;