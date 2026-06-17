import { Routes, Route, Navigate } from 'react-router-dom';
import RoleSelect from '@/pages/RoleSelect';
import Analytics from '@/pages/Analytics';
import GroupBuyHome from '@/pages/user/GroupBuyHome';
import Cart from '@/pages/user/Cart';
import UserOrders from '@/pages/user/Orders';
import RefundApply from '@/pages/user/RefundApply';
import SupplierDashboard from '@/pages/supplier/Dashboard';
import SupplierProducts from '@/pages/supplier/Products';
import SupplierOrders from '@/pages/supplier/Orders';
import SupplierRefunds from '@/pages/supplier/Refunds';
import LeaderDashboard from '@/pages/leader/Dashboard';
import LeaderGroupBuyList from '@/pages/leader/GroupBuyList';
import LeaderSorting from '@/pages/leader/Sorting';
import LeaderVerify from '@/pages/leader/Verify';
import LeaderFinance from '@/pages/leader/Finance';
import LeaderRefunds from '@/pages/leader/Refunds';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RoleSelect />} />

      <Route path="/supplier/dashboard" element={<SupplierDashboard />} />
      <Route path="/supplier/products" element={<SupplierProducts />} />
      <Route path="/supplier/orders" element={<SupplierOrders />} />
      <Route path="/supplier/refunds" element={<SupplierRefunds />} />

      <Route path="/leader/dashboard" element={<LeaderDashboard />} />
      <Route path="/leader/group-buy" element={<LeaderGroupBuyList />} />
      <Route path="/leader/sorting/:groupId" element={<LeaderSorting />} />
      <Route path="/leader/sorting" element={<LeaderSorting />} />
      <Route path="/leader/verify" element={<LeaderVerify />} />
      <Route path="/leader/finance" element={<LeaderFinance />} />
      <Route path="/leader/refunds" element={<LeaderRefunds />} />

      <Route path="/u/:groupId" element={<GroupBuyHome />} />
      <Route path="/u/cart" element={<Cart />} />
      <Route path="/u/orders" element={<UserOrders />} />
      <Route path="/u/refund/:orderId" element={<RefundApply />} />
      <Route path="/u/refund" element={<RefundApply />} />

      <Route path="/analytics" element={<Analytics />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
