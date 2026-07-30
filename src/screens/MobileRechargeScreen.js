import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Modal, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../components/ThemeContext';

const accountOptions = [
  '1900 8988 5456',
  '1900 8112 5222',
  '4411 0000 1234',
];

const initialBeneficiaries = [
  { id: '1', name: 'Emma', image: "https://picsum.photos/200" },
  { id: '2', name: 'Justin', image: "https://picsum.photos/200" },
  { id: '3', name: 'Sophia', image: "https://picsum.photos/200" },
  { id: '4', name: 'Liam', image: "https://picsum.photos/200" },
];

const MobileRechargeScreen = ({ navigation }) => {
  const { theme } = useTheme();

  const [selectedAccount, setSelectedAccount] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [amount, setAmount] = useState('');
  
  const [isAccountModalVisible, setIsAccountModalVisible] = useState(false);
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [isFindModalVisible, setIsFindModalVisible] = useState(false);

  const [beneficiaries, setBeneficiaries] = useState(initialBeneficiaries);
  const [selectedBeneficiary, setSelectedBeneficiary] = useState(null);

  const [newName, setNewName] = useState('');

  const isFormValid = selectedAccount.trim().length > 0 && phoneNumber.trim().length > 0 && amount.trim().length > 0;

  const handleAddBeneficiary = () => {
    if (newName.trim()) {
      const newEntry = {
        id: Date.now().toString(),
        name: newName.trim(),
        image: "https://picsum.photos/200", // Fallback placeholder
      };
      setBeneficiaries([newEntry, ...beneficiaries]);
      setNewName('');
      setIsAddModalVisible(false);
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

            {/* Render up to 2 Beneficiaries */}
            {displayedBeneficiaries.map((item) => {
              const isSelected = selectedBeneficiary?.id === item.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.8}
                  onPress={() => {
                    setSelectedBeneficiary(item);
                    setPhoneNumber('1900-' + item.id + '000'); // Sample autofill behavior on selection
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
                      <Image source={{ uri: item.image }} style={styles.avatar} />
                      <Text style={[styles.avatarName, styles.avatarNameActive]} numberOfLines={1}>{item.name}</Text>
                    </LinearGradient>
                  ) : (
                    <View style={[styles.directoryCardInactive, { backgroundColor: theme.card }]}>
                      <Image source={{ uri: item.image }} style={styles.avatar} />
                      <Text style={[styles.avatarName, { color: theme.text }]} numberOfLines={1}>{item.name}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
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
            disabled={!isFormValid}
            onPress={() => navigation.navigate('MobileConfirm', { account: selectedAccount, recipient: phoneNumber, initialAmount: amount })}
            style={styles.buttonWrapper}
          >
            {isFormValid ? (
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
                <Text style={styles.confirmTextDisabled}>Send</Text>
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

              {accountOptions.map((account, index) => {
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
              })}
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
                {beneficiaries.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={[styles.findModalItem, { borderBottomColor: theme.border }]}
                    onPress={() => {
                      setSelectedBeneficiary(item);
                      setPhoneNumber('1900-' + item.id + '000');
                      setIsFindModalVisible(false);
                    }}
                  >
                    <Image source={{ uri: item.image }} style={styles.findModalAvatar} />
                    <Text style={[styles.findModalName, { color: theme.text }]}>{item.name}</Text>
                  </TouchableOpacity>
                ))}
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
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginBottom: 6,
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
  },
  findModalName: {
    fontSize: 15,
    fontWeight: '500',
  },
});

export default MobileRechargeScreen;