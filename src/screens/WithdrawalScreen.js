import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Dimensions, ScrollView, Modal, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { db, auth } from '../config/firebase';
import {
  collection,
  addDoc,
  serverTimestamp,
  doc,
  getDoc,
  getDocs,
  updateDoc
} from 'firebase/firestore';

// Import SVG using your transformer setup
import WithdrawIllustrationSvg from '../../assets/images/withdrawIllustration.svg';

const { width } = Dimensions.get('window');

const amounts = ['₦5,000', '₦10,000', '₦20,000', '₦50,000', '₦100,000', 'Other'];

const WithdrawalScreen = ({ navigation }) => {
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [accountNumber, setAccountNumber] = useState('');
  const [selectedAmount, setSelectedAmount] = useState('');
  const [customAmount, setCustomAmount] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [accountOptions, setAccountOptions] = useState([]);
  const [loadingAccounts, setLoadingAccounts] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isOtherSelected = selectedAmount === 'Other';

  useEffect(() => {
    const fetchAccounts = async () => {
      const currentUser = auth.currentUser;

      if (!currentUser) {
        setLoadingAccounts(false);
        return;
      }

      try {
        setLoadingAccounts(true);

        const accountRef = doc(
          db,
          "accounts",
          currentUser.uid
        );

        const accountSnap = await getDoc(accountRef);

        const fetchedAccounts = [];

        if (accountSnap.exists()) {

          const accountData = accountSnap.data();

          if (accountData.visa?.cardNumber) {
            fetchedAccounts.push({
              id: "visa",
              cardType: "visa",
              cardNumber: accountData.visa.cardNumber,
              label: `VISA •••• ${accountData.visa.cardNumber.slice(-4)}`,
              balance: accountData.visa.balance || 0,
            });
          }
          if (accountData.master?.cardNumber) {
            fetchedAccounts.push({
              id: "master",
              cardType: "master",
              cardNumber: accountData.master.cardNumber,
              label: `MASTER •••• ${accountData.master.cardNumber.slice(-4)}`,
              balance: accountData.master.balance || 0,
            });
          }
        }
        setAccountOptions(fetchedAccounts);
      } catch (error) {
        console.log("Error fetching accounts:", error);
      } finally {
        setLoadingAccounts(false);
      }
    };

    fetchAccounts();

  }, []);

  const isFormValid =
    selectedAccount &&
    phoneNumber.trim().length > 0 &&
    ((selectedAmount.length > 0 && !isOtherSelected) || (isOtherSelected && customAmount.trim().length > 0));


    
const handleVerify = async () => {
  if (!isFormValid || isSubmitting) return;

  const currentUser = auth.currentUser;

  if (!currentUser) {
    Alert.alert("Error", "You must be logged in.");
    return;
  }
  if (!accountNumber.trim()) {
    Alert.alert("Error", "Enter receiver account number.");
    return;
  }
  try {
    setIsSubmitting(true);

    const withdrawAmount = isOtherSelected
      ? Number(customAmount)
      : Number(selectedAmount.replace('₦', '').replace(',', ''));

    // Sender account
    const senderRef = doc(
      db,
      "accounts",
      currentUser.uid
    );

    const senderSnap = await getDoc(senderRef);

    if (!senderSnap.exists()) {
      Alert.alert("Error", "Sender account not found.");
      return;
    }

    const senderData = senderSnap.data();

    const senderCardType = selectedAccount.cardType;

    const senderBalance =
      Number(senderData[senderCardType]?.balance || 0);


    if (senderBalance < withdrawAmount) {
      Alert.alert(
        "Insufficient Balance",
        "Not enough money."
      );
      return;
    }
    // Find receiver account
    const accountsSnapshot = await getDocs(
      collection(db, "accounts")
    );
    let receiverId = null;
    let receiverCardType = null;

    accountsSnapshot.forEach((docSnap) => {

      const data = docSnap.data();

      if (
        data.visa?.cardNumber === accountNumber
      ) {
        receiverId = docSnap.id;
        receiverCardType = "visa";
      }

      if (
        data.master?.cardNumber === accountNumber
      ) {
        receiverId = docSnap.id;
        receiverCardType = "master";
      }

    });

    if (!receiverId) {
      Alert.alert(
        "Error",
        "Receiver account not found."
      );
      return;
    }
    // Same account protection
    if (receiverId === currentUser.uid) {
      Alert.alert(
        "Error",
        "Cannot transfer to same account."
      );
      return;
    }
    // Receiver update
    const receiverRef = doc(
      db,
      "accounts",
      receiverId
    );

    const receiverSnap = await getDoc(receiverRef);

    const receiverData = receiverSnap.data();
    const receiverBalance =
      Number(receiverData[receiverCardType]?.balance || 0);

    // Deduct sender
    await updateDoc(senderRef, {

      [`${senderCardType}.balance`]:
        senderBalance - withdrawAmount

    });

    // Credit receiver
    await updateDoc(receiverRef, {

      [`${receiverCardType}.balance`]:
        receiverBalance + withdrawAmount
    });

    // Save transaction
    await addDoc(
      collection(db, "transactions"),
      {
        userId: currentUser.uid,
        type: "withdrawal",
        fromCard: selectedAccount.cardNumber,
        toAccount: accountNumber,
        amount: withdrawAmount,
        status: "successful",
        createdAt: serverTimestamp(),
      }
    );
    Alert.alert(
      "Success",
      "Transfer completed successfully."
    );

    navigation.goBack();

  } catch (error) {

    console.log(error);

    Alert.alert(
      "Error",
      "Transfer failed."
    );

  } finally {
    setIsSubmitting(false);

  }
};

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="chevron-back" size={24} color="#1F2937" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Withdraw</Text>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

          <View style={styles.illustrationWrapper}>
            <WithdrawIllustrationSvg width={200} height={140} />
          </View>

          <TouchableOpacity
            style={styles.dropdownSelector}
            onPress={() => setIsModalVisible(true)}
          >
            <Text style={[styles.dropdownText, !selectedAccount && styles.placeholderText]}>
              {selectedAccount ? selectedAccount.label : 'Choose account/ card'}
            </Text>
            <Ionicons name="chevron-down" size={20} color="#9CA3AF" />
          </TouchableOpacity>

          {selectedAccount ? (
            <Text style={styles.balanceText}>Available balance : ₦{selectedAccount.balance}</Text>
          ) : null}

          <TextInput
            style={styles.input}
            placeholder="Account number"
            placeholderTextColor="#9CA3AF"
            value={accountNumber}
            onChangeText={setAccountNumber}
            keyboardType="numeric"
          />

          <Text style={styles.sectionLabel}>Choose amount</Text>

          {isOtherSelected ? (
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

        <Modal
          visible={isModalVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setIsModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>

              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Choose account:</Text>
                <TouchableOpacity onPress={() => setIsModalVisible(false)}>
                  <Ionicons name="close" size={20} color="#6B7280" />
                </TouchableOpacity>
              </View>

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
                        {account.label}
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