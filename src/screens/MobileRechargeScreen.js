import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Modal, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../components/ThemeContext';

// Firebase / Firestore imports
import { auth, db } from '../config/firebase';
import { collection, getDocs, query, where, addDoc, serverTimestamp } from 'firebase/firestore';

const MobileRechargeScreen = ({ navigation }) => {
  const { theme } = useTheme();

  // Database Collection States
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

  // Fetch card numbers (Visa, Master, and general accounts) filtered by the authenticated user
  useEffect(() => {
    const fetchDatabaseData = async () => {
      const currentUser = auth.currentUser;

      if (!currentUser) {
        setLoadingAccounts(false);
        setLoadingBeneficiaries(false);
        return;
      }

      try {
        let cardList = [];

        // 1. Check main 'accounts' collection for card/account numbers
        const accountsQuery = query(
          collection(db, 'accounts'),
          where('userId', '==', currentUser.uid)
        );
        const accountsSnapshot = await getDocs(accountsQuery);
        
        accountsSnapshot.forEach(doc => {
          const data = doc.data();
          const cardNum = data.cardNumber || data.number || data.accountNumber;
          if (cardNum && !cardList.includes(cardNum)) {
            cardList.push(cardNum);
          }
        });

        // 2. Check specific card subcollections (e.g., visa, master) for card numbers
        const cardTypes = ['visa', 'master', 'mastercard'];
        for (const type of cardTypes) {
          try {
            const cardQuery = query(
              collection(db, 'accounts', currentUser.uid, type)
            );
            const cardSnapshot = await getDocs(cardQuery);
            cardSnapshot.forEach(doc => {
              const data = doc.data();
              const cardNum = data.cardNumber || data.number || data.accountNumber;
              if (cardNum && !cardList.includes(cardNum)) {
                cardList.push(cardNum);
              }
            });
          } catch (subError) {
            // Subcollection might not exist, proceed safely
          }
        }

        setAccountOptions(cardList);
      } catch (error) {
        console.error("Error fetching card numbers:", error);
      } finally {
        setLoadingAccounts(false);
      }

      try {
        // Fetch user-specific beneficiaries
        const beneficiariesQuery = query(
          collection(db, 'beneficiaries'),
          where('userId', '==', currentUser.uid)
        );
        const beneficiariesSnapshot = await getDocs(beneficiariesQuery);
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

  const handleAddBeneficiary = async () => {
    if (newName.trim()) {
      const currentUser = auth.currentUser;
      if (!currentUser) return;

      try {
        const beneficiaryDoc = {
          userId: currentUser.uid,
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

  const handleConfirmTransaction = async () => {
    if (!isFormValid || isSubmitting) return;

    const currentUser = auth.currentUser;
    if (!currentUser) {
      Alert.alert("Error", "User not authenticated.");
      return;
    }

    setIsSubmitting(true);

    const transactionData = {
      userId: currentUser.uid,
      cardNumber: selectedAccount, // Selected card number for payment
      phoneNumber: phoneNumber,
      amount: Number(amount) || amount,
      type: 'mobileRecharge',
      beneficiaryName: selectedBeneficiary ? selectedBeneficiary.name : 'Direct Entry',
      createdAt: serverTimestamp(),
    };

    try {
      await addDoc(collection(db, 'transactions'), transactionData);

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
          
          {/* Card/Account Dropdown Trigger */}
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

        {/* Card Selection Modal */}
        <Modal
          visible={isAccountModalVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setIsAccountModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: theme.text }]}>Choose card / account:</Text>
                <TouchableOpacity onPress={() => setIsAccountModalVisible(false)}>
                  <Ionicons name="close" size={20} color={theme.text} />
                </TouchableOpacity>
              </View>

              {loadingAccounts ? (
                <ActivityIndicator size="small" color="#4c669f" style={{ marginVertical: 20 }} />
              ) : accountOptions.length === 0 ? (
                <Text style={[styles.emptyText, { color: '#9CA3AF', textAlign: 'center', marginVertical: 20 }]}>
                  No cards found.
                </Text>
              ) : (
                accountOptions.map((cardNum, index) => {
                  const isSelected = selectedAccount === cardNum;
                  return (
                    <TouchableOpacity
                      key={index}
                      style={styles.modalItem}
                      onPress={() => {
                        setSelectedAccount(cardNum);
                        setIsAccountModalVisible(false);
                      }}
                    >
                      <Text style={[styles.modalItemText, { color: theme.text }, isSelected && styles.modalItemTextSelected]}>
                        {cardNum}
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
    shadowOffset: {
      width: 0,
      height: 4,
    },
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