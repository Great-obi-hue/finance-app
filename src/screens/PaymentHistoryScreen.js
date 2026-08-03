import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { db, auth } from '../config/firebase';
import { collection, query, where, orderBy, getDocs } from 'firebase/firestore';

const TABS = ['Electric', 'Water', 'Internet'];

export default function PaymentHistoryScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('Internet');
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTransactions = useCallback(async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      setTransactions([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const q = query(
        collection(db, 'transactions'),
        where('userId', '==', currentUser.uid),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      const fetched = snapshot.docs.map((doc) => {
        const data = doc.data();
        
        // Map database fields to the UI expectations
        // Handles variations across electric, water, and internet documents
        const billTypeField = data.type ? data.type.toLowerCase() : 'internet';
        let mappedType = 'Internet';
        if (billTypeField.includes('electric') || billTypeField.includes('electricity')) {
          mappedType = 'Electric';
        } else if (billTypeField.includes('water')) {
          mappedType = 'Water';
        }

        // Determine company/provider name based on available fields
        const companyName = data.company || data.electricityCompany || data.waterBoard || data.network || 'Provider';

        // Format month or fallback from timestamp/date
        const transactionDate = data.createdAt?.toDate ? data.createdAt.toDate() : new Date();
        const monthName = data.month || transactionDate.toLocaleString('default', { month: 'long' });
        const dateString = data.date || `${String(transactionDate.getDate()).padStart(2, '0')}/${String(transactionDate.getMonth() + 1).padStart(2, '0')}/${transactionDate.getFullYear()}`;

        return {
          id: doc.id,
          billType: mappedType,
          month: monthName,
          date: dateString,
          status: data.status === 'successful' ? 'Successfully' : 'Unsuccessfully',
          company: companyName,
          amount: data.total || data.amount || 0,
        };
      });

      setTransactions(fetched);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchTransactions();
    }, [fetchTransactions])
  );

  const filteredTransactions = transactions.filter((t) => t.billType === activeTab);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Feather name="chevron-left" size={28} color="#1A1A2E" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Payment history</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, isActive && styles.tabActive]}
              activeOpacity={0.8}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, isActive && styles.tabTextActive]}>{tab}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Transaction list */}
      <FlatList
        data={filteredTransactions}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>
              {loading ? 'Loading history...' : `No ${activeTab.toLowerCase()} payments yet.`}
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const isSuccessful = item.status === 'Successfully';
          return (
            <View style={styles.card}>
              <View style={styles.cardTopRow}>
                <Text style={styles.cardMonth}>{item.month}</Text>
                <Text style={styles.cardDate}>{item.date}</Text>
              </View>

              <View style={styles.cardBottomRow}>
                <View style={styles.cardColumn}>
                  <Text style={styles.cardLabel}>Status</Text>
                  <Text
                    style={[
                      styles.cardStatus,
                      isSuccessful ? styles.statusSuccess : styles.statusFailed,
                    ]}
                  >
                    {item.status}
                  </Text>
                </View>

                <View style={styles.cardColumn}>
                  <Text style={styles.cardLabel}>Amount</Text>
                  <Text style={styles.cardAmount}>₦{item.amount.toLocaleString()}</Text>
                </View>
              </View>

              <View style={styles.companyRow}>
                <Text style={styles.cardLabel}>Company</Text>
                <Text style={styles.cardCompany}>{item.company}</Text>
              </View>
            </View>
          );
        }}
      />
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
  tabRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    backgroundColor: '#EDEDF3',
    borderRadius: 16,
    paddingVertical: 12,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: '#2563EB',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B6B76',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  cardMonth: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A2E',
  },
  cardDate: {
    fontSize: 12,
    color: '#9A9AA5',
  },
  cardBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  cardColumn: {
    flex: 1,
  },
  cardLabel: {
    fontSize: 12,
    color: '#9A9AA5',
    marginBottom: 4,
  },
  cardStatus: {
    fontSize: 14,
    fontWeight: '700',
  },
  statusSuccess: {
    color: '#2563EB',
  },
  statusFailed: {
    color: '#EF4444',
  },
  cardAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2563EB',
  },
  companyRow: {
    marginTop: 2,
  },
  cardCompany: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2563EB',
    marginTop: 2,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 60,
  },
  emptyText: {
    fontSize: 14,
    color: '#9A9AA5',
  },
});