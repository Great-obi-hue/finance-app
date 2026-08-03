import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HomeScreen from "../screens/HomeScreen";
import TransferScreen from "../screens/TransferScreen";
import TransferDetailsScreen from "../screens/TransferDetailsScreen";
import TransferSuccessScreen from "../screens/TransferSuccessScreen";
import TransactionReceiptScreen from "../screens/TransactionReceiptScreen";
import TransactionReportScreen from "../screens/TransactionReportScreen";
import PaymentHistoryScreen from "../screens/PaymentHistoryScreen";
import PayBillScreen from "../screens/PayBillScreen";
import WithdrawalScreen from "../screens/WithdrawalScreen";
import WithdrawalSuccessfulScreen from "../screens/WithdrawalSuccessfulScreen";
import ElectricityBillingScreen from "../screens/ElectricityBillingScreen";
import ElectricityBillingConfirmScreen from "../screens/ElectricityBillingConfirmScreen";
import ElectricityBillingSuccessfulScreen from "../screens/ElectricityBillingSuccessfulScreen";
import InternetBillingScreen from "../screens/InternetBillingScreen";
import InternetBillingConfirmScreen from "../screens/InternetBillingConfirmScreen";
import InternetBillingSuccessfulScreen from "../screens/InternetBillingSuccessfulScreen";
import WaterBillingScreen from "../screens/WaterBillingScreen";
import WaterBillingConfirmScreen from "../screens/WaterBillingConfirmScreen";
import WaterBillingSuccessfulScreen from "../screens/WaterBillingSuccessfulScreen";
import CreateCardScreen from "../screens/CreateCardScreen";
import CardsScreen from "../screens/CardsScreen";
import AccountScreen from "../screens/AccountScreen";

const Stack = createNativeStackNavigator();

const HomeStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="HomeMain" component={HomeScreen} />
    <Stack.Screen name="Transfer" component={TransferScreen} />
    <Stack.Screen name="TransferDetails" component={TransferDetailsScreen} />
    <Stack.Screen name="TransferSuccess" component={TransferSuccessScreen} />
    <Stack.Screen name="TransactionReceipt" component={TransactionReceiptScreen} />
    <Stack.Screen name="TransactionReport" component={TransactionReportScreen} />
    <Stack.Screen name="PaymentHistory" component={PaymentHistoryScreen} />
    <Stack.Screen name="PayBill" component={PayBillScreen} />
    <Stack.Screen name="Withdrawal" component={WithdrawalScreen} />
    <Stack.Screen name="WithdrawalSuccess" component={WithdrawalSuccessfulScreen} />
    <Stack.Screen name="ElectricityBilling" component={ElectricityBillingScreen} />
    <Stack.Screen name="ElectricityBillingConfirm" component={ElectricityBillingConfirmScreen} />
    <Stack.Screen name="ElectricityBillingSuccess" component={ElectricityBillingSuccessfulScreen} />
    <Stack.Screen name="InternetBilling" component={InternetBillingScreen} />
    <Stack.Screen name="InternetBillingConfirm" component={InternetBillingConfirmScreen} />
    <Stack.Screen name="InternetBillingSuccess" component={InternetBillingSuccessfulScreen} />
    <Stack.Screen name="WaterBilling" component={WaterBillingScreen} />
    <Stack.Screen name="WaterBillingConfirm" component={WaterBillingConfirmScreen} />
    <Stack.Screen name="WaterBillingSuccess" component={WaterBillingSuccessfulScreen} />
    <Stack.Screen name="CreateCard" component={CreateCardScreen} />
    <Stack.Screen name="Cards" component={CardsScreen} />
    <Stack.Screen name="Account" component={AccountScreen} />
  </Stack.Navigator>
);
 

export default HomeStack;