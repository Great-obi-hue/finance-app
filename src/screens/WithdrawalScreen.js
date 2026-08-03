import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Dimensions, ScrollView, Modal, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { db, auth } from '../config/firebase';
import { collection, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';

// Import SVG using your transformer setup
import WithdrawIllustrationSvg from '../../assets/images/withdrawIllustration.svg';

const { width } = Dimensions.get('window');

const amounts = ['₦5,000', '₦10,000', '₦20,000', '₦50,000', '₦100,000', 'Other'];

const WithdrawalScreen = ({ navigation }) => {
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [selectedAmount, setSelectedAmount] = useState('');
  const [customAmount, setCustomAmount] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [accountOptions, setAccountOptions] = useState([]);
  const [loadingAccounts, setLoadingAccounts] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isOtherSelected = selectedAmount === 'Other';

  // Fetch account options from Firestore on mount
  useEffect(() => {
    const fetchAccounts = async () => {
      const currentUser = auth.currentUser;
      if (!currentUser) return;

      try {
        setLoadingAccounts(true);
        // ==========================================
        // REPLACE COLLECTION & FIELD:
        // Update collection path and field name below if your accounts/cards are stored elsewhere.
        // Currently fetches from: users/{userId}/cards
        // Field extracted: cardNumber (or falls back to account/number/etc.)
        // ==========================================
        const querySnapshot = await getDocs(collection(db, 'users', currentUser.uid, 'cards'));
        const accounts = querySnapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            cardNumber: data.cardNumber || data.accountNumber || data.number || 'Account',
            balance: data.balance || '10,000'
          };
        });
        setAccountOptions(accounts);
      } catch (error) {
        console.error('Error fetching accounts:', error);
      } finally {
        setLoadingAccounts(false);
      }
    };

    fetchAccounts();
  }, []);

  // Validation logic: Verify button active when account, phone, and an amount are filled
  const isFormValid = 
    selectedAccount && 
    phoneNumber.trim().length > 0 && 
    ((selectedAmount.length > 0 && !isOtherSelected) || (isOtherSelected && customAmount.trim().length > 0));

  const handleVerify = async () => {
    if (!isFormValid || isSubmitting) return;

    const currentUser = auth.currentUser;
    if (!currentUser) {
      Alert.alert('Error', 'You must be logged in to withdraw.');
      return;
    }

    try {
      setIsSubmitting(true);
      const finalAmountValue = isOtherSelected ? customAmount : selectedAmount.replace('₦', '');

      // Save directly to the transactions collection since there is no confirm screen
      await addDoc(collection(db, 'transactions'), {
        userId: currentUser.uid,
        type: 'Withdrawal',
        company: selectedAccount.cardNumber,
        amount: Number(finalAmountValue) || 0,
        total: Number(finalAmountValue) || 0,
        phoneNumber: phoneNumber,
        status: 'successful',
        createdAt: serverTimestamp(),
      });

      Alert.alert('Success', 'Withdrawal successful!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      console.error('Error saving transaction:', error);
      Alert.alert('Error', 'Failed to process withdrawal. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.container}>
        {/* Top Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="chevron-back" size={24} color="#1F2937" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Withdraw</Text>
        </View>

        {/* Main Content ScrollView */}
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* Illustration SVG */}
          <View style={styles.illustrationWrapper}>
            <WithdrawIllustrationSvg width={200} height={140} />
          </View>

          {/* Choose Account / Card Dropdown Trigger */}
          <TouchableOpacity 
            style={styles.dropdownSelector} 
            onPress={() => setIsModalVisible(true)}
          >
            <Text style={[styles.dropdownText, !selectedAccount && styles.placeholderText]}>
              {selectedAccount ? selectedAccount.cardNumber : 'Choose account/ card'}
            </Text>
            <Ionicons name="chevron-down" size={20} color="#9CA3AF" />
          </TouchableOpacity>

          {/* Available Balance indicator if account is selected */}
          {selectedAccount ? (
            <Text style={styles.balanceText}>Available balance : ₦{selectedAccount.balance}</Text>
          ) : null}

          {/* Phone Number Input */}
          <TextInput
            style={styles.input}
            placeholder="Phone number"
            placeholderTextColor="#9CA3AF"
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            keyboardType="phone-pad"
          />

          {/* Choose Amount Section */}
          <Text style={styles.sectionLabel}>Choose amount</Text>
          
          {isOtherSelected ? (
            /* Custom Amount Input Field when 'Other' is clicked */
            <View style={styles.customInputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Amount"
                placeholderTextColor="#9CA3AF"
                value={customAmount}
                onChangeText={setCustomAmount}
                keyboardType="numeric"
              />
              <TouchableOpacity 
                onPress={() => {
                  setSelectedAmount('');
                  setCustomAmount('');
                }}
                style={styles.backToGridButton}
              >
                <Text style={styles.backToGridText}>Choose from options</Text>
              </TouchableOpacity>
            </View>
          ) : (
            /* Amounts Grid */
            <View style={styles.amountsGrid}>
              {amounts.map((item) => {
                const isSelected = selectedAmount === item;
                return (
                  <TouchableOpacity
                    key={item}
                    style={styles.amountButtonWrapper}
                    onPress={() => setSelectedAmount(item)}
                  >
                    {isSelected ? (
                      <LinearGradient
                        colors={['#4c669f', '#2563EB']}
                        start={{ x: 0, y: 1 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.amountBoxActive}
                      >
                        <Text style={styles.amountTextActive}>{item}</Text>
                      </LinearGradient>
                    ) : (
                      <View style={styles.amountBoxInactive}>
                        <Text style={styles.amountTextInactive}>{item}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {/* Verify Button with Dynamic Gradient & Activation Logic */}
          <TouchableOpacity
            disabled={!isFormValid || isSubmitting}
            onPress={handleVerify}
            style={styles.buttonWrapper}
          >
            {isFormValid ? (
              <LinearGradient
                colors={['#4c669f', '#2563EB']}
                start={{ x: 0, y: 1 }}
                end={{ x: 1, y: 0 }}
                style={styles.verifyButton}
              >
                {isSubmitting ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.verifyTextActive}>Verify</Text>
                )}
              </LinearGradient>
            ) : (
              <View style={[styles.verifyButton, styles.verifyButtonDisabled]}>
                <Text style={styles.verifyTextDisabled}>Verify</Text>
              </View>
            )}
          </TouchableOpacity>

        </ScrollView>

        {/* Account Selection Modal */}
        <Modal
          visible={isModalVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setIsModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              
              {/* Modal Header */}
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Choose account:</Text>
                <TouchableOpacity onPress={() => setIsModalVisible(false)}>
                  <Ionicons name="close" size={20} color="#6B7280" />
                </TouchableOpacity>
              </View>

              {/* Account Options List */}
              {loadingAccounts ? (
                <ActivityIndicator size="small" color="#4c669f" style={{ marginVertical: 20 }} />
              ) : accountOptions.length === 0 ? (
                <Text style={styles.modalItemText}>No accounts found.</Text>
              ) : (
                accountOptions.map((account) => {
                  const isSelected = selectedAccount?.id === account.id;
                  return (
                    <TouchableOpacity
                      key={account.id}
                      style={styles.modalItem}
                      onPress={() => {
                        setSelectedAccount(account);
                        setIsModalVisible(false);
                      }}
                    >
                      <Text style={[styles.modalItemText, isSelected && styles.modalItemTextSelected]}>
                        {account.cardNumber}
                      </Text>
                      {isSelected && (
                        <Ionicons name="checkmark" size={18} color="#4c669f" />
                      )}
                    </TouchableOpacity>
                  );
                })
              )}

            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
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
    color: '#1F2937',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 10,
    paddingBottom: 40,
  },
  illustrationWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  dropdownSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 6,
  },
  dropdownText: {
    fontSize: 14,
    color: '#1F2937',
  },
  placeholderText: {
    color: '#9CA3AF',
  },
  balanceText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4c669f',
    marginBottom: 12,
    marginLeft: 4,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 14,
    color: '#1F2937',
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 10,
  },
  amountsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  amountButtonWrapper: {
    width: '31%',
    marginBottom: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },
  amountBoxInactive: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  amountBoxActive: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  amountTextInactive: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4B5563',
  },
  amountTextActive: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  customInputContainer: {
    marginBottom: 20,
  },
  backToGridButton: {
    alignSelf: 'flex-end',
    marginTop: -8,
    marginBottom: 8,
  },
  backToGridText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4c669f',
  },
  buttonWrapper: {
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
  },
  verifyButton: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  verifyButtonDisabled: {
    backgroundColor: '#F3F4F6',
  },
  verifyTextActive: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  verifyTextDisabled: {
    color: '#9CA3AF',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  modalContent: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 20,
    paddingHorizontal: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  modalItemText: {
    fontSize: 15,
    color: '#6B7280',
    fontWeight: '500',
  },
  modalItemTextSelected: {
    color: '#4c669f',
    fontWeight: '700',
  },
});

export default WithdrawalScreen;