import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  FlatList,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import dayjs from 'dayjs';
import { useTheme } from '../components/ThemeContext';
import { db, auth } from '../config/firebase';
import {
  collection,
  getDocs,
  getDoc,
  doc,
  addDoc,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";

const TAX_RATE = 0.1; // 10%

export default function WaterBillingConfirmScreen({ route, navigation }) {
  const { theme } = useTheme();
  const { waterBoard, billNumber, amount } = route.params || {};

  const [cards, setCards] = useState([]);
  const [selectedCard, setSelectedCard] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetchingCards, setFetchingCards] = useState(true);

  const numericAmount = Number(amount) || 0;
  const tax = numericAmount * TAX_RATE;
  const total = numericAmount + tax;
  const paymentDate = dayjs().format('DD/MM/YYYY');
  const canSelectCard = cards.length > 0;

  useEffect(() => {
    const fetchUserCards = async () => {
      const currentUser = auth.currentUser;

      if (!currentUser) {
        setFetchingCards(false);
        return;
      }

      try {
        const accountRef = doc(db, "accounts", currentUser.uid);

        const accountSnap = await getDoc(accountRef);
        console.log("Document exists:", accountSnap.exists());

        if (accountSnap.exists()) {
          console.log(accountSnap.data());
        }

        const fetchedCards = [];

        if (accountSnap.exists()) {
          const accountData = accountSnap.data();

          if (accountData.master) {
            fetchedCards.push({
              id: "master",
              ...accountData.master,
              label: `Mastercard •••• ${accountData.master.cardNumber.slice(-4)}`,
            });
          }

          if (accountData.visa) {
            fetchedCards.push({
              id: "visa",
              ...accountData.visa,
              label: `Visa •••• ${accountData.visa.cardNumber.slice(-4)}`,
            });
          }
        }

        setCards(fetchedCards);

        if (fetchedCards.length > 0) {
          setSelectedCard(fetchedCards[0]);
        }

      } catch (error) {
        console.log(error);
      } finally {
        setFetchingCards(false);
      }
    };
    fetchUserCards();
  }, []);

  const handlePay = async () => {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      Alert.alert("Error", "No authenticated user found. Please log in again.");
      return;
    }

    if (!selectedCard) {
      Alert.alert("Error", "Please select a payment card or account.");
      return;
    }

    setLoading(true);

    try {
      const accountRef = doc(db, "accounts", currentUser.uid);
      const accountSnap = await getDoc(accountRef);

      if (!accountSnap.exists()) {
        Alert.alert("Error", "Account not found.");
        return;
      }

      const accountData = accountSnap.data();

      const selectedType = selectedCard.cardType; // "master" or "visa"

      if (!accountData[selectedType]) {
        Alert.alert("Error", "Selected card not found.");
        return;
      }

      const currentBalance = Number(accountData[selectedType].balance);

      if (currentBalance < total) {
        Alert.alert("Insufficient Balance", "You don't have enough balance.");
        return;
      }

      const newBalance = currentBalance - total;

      // Update card balance
      await updateDoc(accountRef, {
        [`${selectedType}.balance`]: newBalance,
      });

      // Save transaction
      await addDoc(collection(db, "transactions"), {
        userId: currentUser.uid,
        waterBoard: waterBoard || "",
        billNumber: billNumber || "",
        amount: numericAmount,
        tax,
        total,
        accountUsed: selectedCard.label,
        cardNumber: selectedCard.cardNumber,
        cardType: selectedCard.cardType,
        type: "waterBill",
        status: "successful",
        createdAt: serverTimestamp(),
      });

      navigation.navigate("WaterBillingSuccessful", {
        waterBoard,
        billNumber,
        amount: numericAmount,
        tax,
        total,
      });

    } catch (error) {
      console.error("Error:", error);
      Alert.alert("Error", "Payment failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Feather name="chevron-left" size={28} color="#1A1A2E" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Water bill</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Card */}
        <View style={styles.card}>
          <View style={styles.cardHeadingRow}>
            <Text style={styles.cardHeading}>All the Bill</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Water board</Text>
            <Text style={styles.rowValue}>{waterBoard}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Bill number</Text>
            <Text style={styles.rowValue}>{billNumber}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Amount</Text>
            <Text style={styles.rowValueBlue}>₦{numericAmount.toLocaleString()}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Date</Text>
            <Text style={styles.rowValue}>{paymentDate}</Text>
          </View>

          <View style={styles.dashedLine} />

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Tax</Text>
            <Text style={styles.rowValueBlue}>₦{tax.toLocaleString()}</Text>
          </View>

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>TOTAL</Text>
            <Text style={styles.totalValue}>₦{total.toLocaleString()}</Text>
          </View>
        </View>

        {/* Card number dropdown */}
        <TouchableOpacity
          style={styles.dropdown}
          activeOpacity={canSelectCard ? 0.7 : 1}
          onPress={() => {
            if (canSelectCard) {
              setDropdownOpen(true);
            }
          }}
        >
          {fetchingCards ? (
            <ActivityIndicator size="small" color="#1A1A2E" />
          ) : (
            <Text style={styles.dropdownText}>
              {selectedCard ? selectedCard.label : 'No cards available'}
            </Text>
          )}
          {canSelectCard && <Feather name="chevron-down" size={20} color="#9A9AA5" />}
        </TouchableOpacity>

        {/* Pay the bill button */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handlePay}
          disabled={loading || fetchingCards || !selectedCard}
        >
          <LinearGradient
            colors={theme.gradientColors}
            start={{ x: 0, y: 1 }}
            end={{ x: 1, y: 0 }}
            style={styles.payButton}
          >
            <Text style={styles.payButtonText}>
              {loading ? 'Processing...' : 'Pay the bill'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>

      {/* Card selection modal */}
      <Modal
        visible={dropdownOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setDropdownOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setDropdownOpen(false)}
        >
          <View style={styles.modalContent}>
            <FlatList
              data={cards}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => {
                    setSelectedCard(item);
                    setDropdownOpen(false);
                  }}
                >
                  <Text style={styles.modalItemText}>{item.label}</Text>
                </TouchableOpacity>
              )}
              ItemSeparatorComponent={() => <View style={styles.modalSeparator} />}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A2E',
    marginLeft: 12,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  cardHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardHeading: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1A2E',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  rowLabel: {
    fontSize: 13,
    color: '#9A9AA5',
  },
  rowValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1A1A2E',
  },
  rowValueBlue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2563EB',
  },
  dashedLine: {
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: '#E4E4EC',
    marginBottom: 14,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1A1A2E',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#EF4444',
  },
  dropdown: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E4E4EC',
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    paddingHorizontal: 20,
    paddingVertical: 16,
    marginTop: 20,
  },
  dropdownText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A2E',
  },
  payButton: {
    borderRadius: 30,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  payButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 8,
    maxHeight: 260,
  },
  modalItem: {
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  modalItemText: {
    fontSize: 15,
    color: '#1A1A2E',
  },
  modalSeparator: {
    height: 1,
    backgroundColor: '#F0F0F5',
    marginHorizontal: 20,
  },
});