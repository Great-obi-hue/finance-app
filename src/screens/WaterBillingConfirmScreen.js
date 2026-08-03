import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  FlatList,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import dayjs from 'dayjs';
import { useTheme } from '../components/ThemeContext';
import { db, auth } from '../config/firebase';
import { collection, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';

const TAX_RATE = 0.1; // 10%

export default function WaterBillingConfirmScreen({ route, navigation }) {
  const { theme } = useTheme();
  const { waterBoard, billNumber, amount } = route.params || {};

  const [cards, setCards] = useState([]);
  const [selectedCard, setSelectedCard] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const numericAmount = Number(amount) || 0;
  const tax = numericAmount * TAX_RATE;
  const total = numericAmount + tax;
  const paymentDate = dayjs().format('DD/MM/YYYY');

  useEffect(() => {
    const fetchCards = async () => {
      const currentUser = auth.currentUser;
      if (!currentUser) return;

      try {
        const querySnapshot = await getDocs(collection(db, 'users', currentUser.uid, 'cards'));
        const fetchedCards = [];
        querySnapshot.forEach((doc) => {
          fetchedCards.push({ id: doc.id, ...doc.data() });
        });

        if (fetchedCards.length > 0) {
          setCards(fetchedCards);
          setSelectedCard(fetchedCards[0]);
        }
      } catch (error) {
        console.error('Error fetching saved cards:', error);
      }
    };

    fetchCards();
  }, []);

  const handlePay = async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    setLoading(true);
    try {
      await addDoc(collection(db, 'transactions'), {
        userId: currentUser.uid,
        waterBoard: waterBoard || '',
        billNumber: billNumber || '',
        amount: numericAmount,
        tax: tax,
        total: total,
        accountUsed: selectedCard ? selectedCard.label || selectedCard.last4 : 'Default Card',
        type: 'water',
        status: 'successful',
        createdAt: serverTimestamp(),
      });

      navigation.navigate('WaterBillingSuccessful', {
        waterBoard,
        billNumber,
        amount: numericAmount,
        tax,
        total,
      });
    } catch (error) {
      console.error('Error saving water billing transaction:', error);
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
          activeOpacity={0.7}
          onPress={() => setDropdownOpen(true)}
        >
          <Text style={styles.dropdownText}>
            {selectedCard ? selectedCard.label || selectedCard.last4 : 'Select payment card'}
          </Text>
          <Feather name="chevron-down" size={20} color="#9A9AA5" />
        </TouchableOpacity>

        {/* Pay the bill button */}
        <TouchableOpacity 
          activeOpacity={0.85} 
          onPress={handlePay}
          disabled={loading}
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
                  <Text style={styles.modalItemText}>{item.label || item.last4}</Text>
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