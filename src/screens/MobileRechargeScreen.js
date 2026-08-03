import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Modal, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../components/ThemeContext';

// Firebase / Firestore imports
import { db } from '../config/firebase';
import { collection, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';

const MobileRechargeScreen = ({ navigation }) => {
  const { theme } = useTheme();

  // Database Collection States (No mock data)
  const [accountOptions, setAccountOptions] = useState([]);
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [loadingBeneficiaries, setLoadingBeneficiaries] = useState(true);

  const [selectedAccount, setSelectedAccount] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [amount, setAmount] = useState('');
  
  const [isAccountModalVisible, setIsAccountModalVisible] = useState(false);
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [isFindModalVisible, setIsFindModalVisible] = useState(false);

  const [selectedBeneficiary, setSelectedBeneficiary] = useState(null);
  const [newName, setNewName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch real data from Firestore collections on mount
  useEffect(() => {
    const fetchDatabaseData = async () => {
      try {
        // Fetch accounts collection
        const accountsSnapshot = await getDocs(collection(db, 'accounts'));
        const accountsList = accountsSnapshot.docs.map(doc => doc.data().accountNumber || doc.data().number);
        setAccountOptions(accountsList);
      } catch (error) {
        console.error("Error fetching accounts:", error);
      } finally {
        setLoadingAccounts(false);
      }

      try {
        // Fetch beneficiaries collection
        const beneficiariesSnapshot = await getDocs(collection(db, 'beneficiaries'));
        const beneficiariesList = beneficiariesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setBeneficiaries(beneficiariesList);
      } catch (error) {
        console.error("Error fetching beneficiaries:", error);
      } finally {
        setLoadingBeneficiaries(false);
      }
    };

    fetchDatabaseData();
  }, []);

  const isFormValid = selectedAccount.trim().length > 0 && phoneNumber.trim().length > 0 && amount.trim().length > 0;

  // Save new name to the beneficiaries collection and update local state
  const handleAddBeneficiary = async () => {
    if (newName.trim()) {
      try {
        const beneficiaryDoc = {
          name: newName.trim(),
          phone: phoneNumber.trim(),
          createdAt: serverTimestamp(),
        };

        const docRef = await addDoc(collection(db, 'beneficiaries'), beneficiaryDoc);
        
        const newEntry = {
          id: docRef.id,
          name: newName.trim(),
          phone: phoneNumber.trim(),
        };

        setBeneficiaries([newEntry, ...beneficiaries]);
        setSelectedBeneficiary(newEntry);
        setNewName('');
        setIsAddModalVisible(false);
      } catch (error) {
        Alert.alert("Error", "Could not save beneficiary to database.");
      }
    }
  };

  // Save full transaction details to the transactions collection and navigate to confirmation screen
  const handleConfirmTransaction = async () => {
    if (!isFormValid || isSubmitting) return;

    setIsSubmitting(true);

    const transactionData = {
      accountNumber: selectedAccount,
      phoneNumber: phoneNumber,
      amount: amount,
      type: 'mobileRecharge',
      beneficiaryName: selectedBeneficiary ? selectedBeneficiary.name : 'Direct Entry',
      createdAt: serverTimestamp(),
    };

    try {
      // Save record to the 'transactions' collection
      await addDoc(collection(db, 'transactions'), transactionData);

      // Navigate to confirmation screen with complete details
      navigation.navigate('MobileConfirm', { 
        account: selectedAccount, 
        recipient: phoneNumber, 
        initialAmount: amount,
        beneficiaryName: transactionData.beneficiaryName 
      });
    } catch (error) {
      Alert.alert("Error", "Failed to save transaction record.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayedBeneficiaries = beneficiaries.slice(0, 2);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]} edges={['top', 'left', 'right']}>
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="chevron-back" size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.text }]}>Mobile prepaid</Text>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* Account/Card Dropdown Trigger */}
          <TouchableOpacity 
            style={[styles.dropdownSelector, { backgroundColor: theme.card, borderColor: theme.border }]} 
            onPress={() => setIsAccountModalVisible(true)}
          >
            <Text style={[styles.dropdownText, !selectedAccount && styles.placeholderText, { color: selectedAccount ? theme.text : '#9CA3AF' }]}>
              {selectedAccount ? selectedAccount : 'Choose account / card'}
            </Text>
            <Ionicons name="chevron-down" size={20} color="#9CA3AF" />
          </TouchableOpacity>

          {/* Directory Section */}
          <View style={styles.directoryHeader}>
            <Text style={[styles.sectionLabel, { color: theme.text }]}>Directory</Text>
            <TouchableOpacity onPress={() => setIsFindModalVisible(true)}>
              <Text style={styles.findBeneficiaryText}>Find beneficiary</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.directoryRow}>
            {/* Add Button Card */}
            <TouchableOpacity 
              style={[styles.directoryAddCard, { backgroundColor: theme.card, borderColor: theme.border }]}
              onPress={() => setIsAddModalVisible(true)}
            >
              <View style={styles.plusIconContainer}>
                <Ionicons name="add" size={24} color="#9CA3AF" />
              </View>
            </TouchableOpacity>

            {/* Render up to 2 Beneficiaries from DB with Initials */}
            {loadingBeneficiaries ? (
              <View style={[styles.directoryCardWrapper, { borderColor: theme.border, justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="small" color="#4c669f" />
              </View>
            ) : (
              displayedBeneficiaries.map((item) => {
                const isSelected = selectedBeneficiary?.id === item.id;
                const initial = item.name ? item.name.charAt(0).toUpperCase() : '?';

                return (
                  <TouchableOpacity
                    key={item.id}
                    activeOpacity={0.8}
                    onPress={() => {
                      setSelectedBeneficiary(item);
                      if (item.phone) setPhoneNumber(item.phone);
                    }}
                    style={[styles.directoryCardWrapper, { borderColor: theme.border }]}
                  >
                    {isSelected ? (
                      <LinearGradient
                        colors={theme.gradientColors}
                        start={{ x: 0, y: 1 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.directoryCardActive}
                      >
                        <View style={styles.initialsAvatar}>
                          <Text style={styles.initialsTextActive}>{initial}</Text>
                        </View>
                        <Text style={[styles.avatarName, styles.avatarNameActive]} numberOfLines={1}>{item.name}</Text>
                      </LinearGradient>
                    ) : (
                      <View style={[styles.directoryCardInactive, { backgroundColor: theme.card }]}>
                        <View style={[styles.initialsAvatar, { backgroundColor: theme.border }]}>
                          <Text style={[styles.initialsTextInactive, { color: theme.text }]}>{initial}</Text>
                        </View>
                        <Text style={[styles.avatarName, { color: theme.text }]} numberOfLines={1}>{item.name}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })
            )}
          </View>

          {/* Phone Number Input */}
          <Text style={[styles.sectionLabel, { color: theme.text, marginTop: 10 }]}>Phone number</Text>
          <TextInput
            style={[styles.input, { backgroundColor: theme.card, borderColor: theme.border, color: theme.text }]}
            placeholder="Phone number"
            placeholderTextColor="#9CA3AF"
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            keyboardType="phone-pad"
          />

          {/* Choose Amount Input Field */}
          <Text style={[styles.sectionLabel, { color: theme.text }]}>Choose amount</Text>
          <TextInput
            style={[styles.input, { backgroundColor: theme.card, borderColor: theme.border, color: theme.text }]}
            placeholder="Enter amount"
            placeholderTextColor="#9CA3AF"
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
          />

          {/* Confirm Button */}
          <TouchableOpacity
            disabled={!isFormValid || isSubmitting}
            onPress={handleConfirmTransaction}
            style={styles.buttonWrapper}
          >
            {isFormValid && !isSubmitting ? (
              <LinearGradient
                colors={theme.gradientColors}
                start={{ x: 0, y: 1 }}
                end={{ x: 1, y: 0 }}
                style={styles.confirmButton}
              >
                <Text style={styles.confirmTextActive}>Send</Text>
              </LinearGradient>
            ) : (
              <View style={[styles.confirmButton, styles.confirmButtonDisabled]}>
                {isSubmitting ? (
                  <ActivityIndicator size="small" color="#9CA3AF" />
                ) : (
                  <Text style={styles.confirmTextDisabled}>Send</Text>
                )}
              </View>
            )}
          </TouchableOpacity>

        </ScrollView>

        {/* Account Selection Modal */}
        <Modal
          visible={isAccountModalVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setIsAccountModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: theme.text }]}>Choose account:</Text>
                <TouchableOpacity onPress={() => setIsAccountModalVisible(false)}>
                  <Ionicons name="close" size={20} color={theme.text} />
                </TouchableOpacity>
              </View>

              {loadingAccounts ? (
                <ActivityIndicator size="small" color="#4c669f" style={{ marginVertical: 20 }} />
              ) : (
                accountOptions.map((account, index) => {
                  const isSelected = selectedAccount === account;
                  return (
                    <TouchableOpacity
                      key={index}
                      style={styles.modalItem}
                      onPress={() => {
                        setSelectedAccount(account);
                        setIsAccountModalVisible(false);
                      }}
                    >
                      <Text style={[styles.modalItemText, { color: theme.text }, isSelected && styles.modalItemTextSelected]}>
                        {account}
                      </Text>
                      {isSelected && <Ionicons name="checkmark" size={18} color="#4c669f" />}
                    </TouchableOpacity>
                  );
                })
              )}
            </View>
          </View>
        </Modal>

        {/* Add Person Modal */}
        <Modal
          visible={isAddModalVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setIsAddModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: theme.text }]}>Add Beneficiary</Text>
                <TouchableOpacity onPress={() => setIsAddModalVisible(false)}>
                  <Ionicons name="close" size={20} color={theme.text} />
                </TouchableOpacity>
              </View>

              <TextInput
                style={[styles.input, { backgroundColor: theme.background, borderColor: theme.border, color: theme.text, marginTop: 10 }]}
                placeholder="Enter name"
                placeholderTextColor="#9CA3AF"
                value={newName}
                onChangeText={setNewName}
              />

              <TouchableOpacity style={styles.modalAddButtonWrapper} onPress={handleAddBeneficiary}>
                <LinearGradient
                  colors={theme.gradientColors}
                  start={{ x: 0, y: 1 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.modalAddButton}
                >
                  <Text style={styles.modalAddButtonText}>Add</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Find Beneficiary Modal */}
        <Modal
          visible={isFindModalVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setIsFindModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: theme.text }]}>Select Beneficiary</Text>
                <TouchableOpacity onPress={() => setIsFindModalVisible(false)}>
                  <Ionicons name="close" size={20} color={theme.text} />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.beneficiaryListScroll} showsVerticalScrollIndicator={false}>
                {beneficiaries.map((item) => {
                  const initial = item.name ? item.name.charAt(0).toUpperCase() : '?';
                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={[styles.findModalItem, { borderBottomColor: theme.border }]}
                      onPress={() => {
                        setSelectedBeneficiary(item);
                        if (item.phone) setPhoneNumber(item.phone);
                        setIsFindModalVisible(false);
                      }}
                    >
                      <View style={[styles.findModalAvatar, { backgroundColor: theme.border }]}>
                        <Text style={[styles.initialsTextInactive, { color: theme.text }]}>{initial}</Text>
                      </View>
                      <Text style={[styles.findModalName, { color: theme.text }]}>{item.name}</Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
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
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 10,
    paddingBottom: 40,
  },
  dropdownSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 20,
  },
  dropdownText: {
    fontSize: 14,
  },
  placeholderText: {
    color: '#9CA3AF',
  },
  directoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionLabel: {
    fontSize: 13,
    marginBottom: 8,
    fontWeight: '500',
  },
  findBeneficiaryText: {
    fontSize: 13,
    color: '#4c669f',
    fontWeight: '600',
  },
  directoryRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  directoryAddCard: {
    width: '31%',
    height: 90,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: '3.5%',
  },
  plusIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  directoryCardWrapper: {
    width: '31%',
    height: 90,
    borderRadius: 16,
    borderWidth: 1,
    marginRight: '3.5%',
    overflow: 'hidden',
  },
  directoryCardInactive: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  directoryCardActive: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  initialsAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginBottom: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  initialsTextActive: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  initialsTextInactive: {
    fontSize: 16,
    fontWeight: '700',
  },
  avatarName: {
    fontSize: 12,
    fontWeight: '600',
  },
  avatarNameActive: {
    color: '#FFFFFF',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 14,
    marginBottom: 20,
  },
  buttonWrapper: {
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 10,
  },
  confirmButton: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  confirmButtonDisabled: {
    backgroundColor: '#F3F4F6',
  },
  confirmTextActive: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  confirmTextDisabled: {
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
    borderRadius: 20,
    paddingVertical: 20,
    paddingHorizontal: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    maxHeight: '70%',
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
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  modalItemText: {
    fontSize: 15,
    fontWeight: '500',
  },
  modalItemTextSelected: {
    color: '#4c669f',
    fontWeight: '700',
  },
  modalAddButtonWrapper: {
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 10,
  },
  modalAddButton: {
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  modalAddButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  beneficiaryListScroll: {
    maxHeight: 250,
  },
  findModalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 0.5,
  },
  findModalAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  findModalName: {
    fontSize: 15,
    fontWeight: '500',
  },
});

export default MobileRechargeScreen;