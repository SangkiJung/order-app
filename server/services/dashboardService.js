import { query } from '../config/db.js';

// 대시보드 통계 조회
export const getDashboardStats = async () => {
  // 전체 주문 수
  const totalResult = await query('SELECT COUNT(*) as count FROM orders');
  const totalOrders = parseInt(totalResult.rows[0].count);

  // 주문 대기 수
  const pendingResult = await query(
    "SELECT COUNT(*) as count FROM orders WHERE status = 'pending'"
  );
  const pendingOrders = parseInt(pendingResult.rows[0].count);

  // 제조 중 주문 수
  const preparingResult = await query(
    "SELECT COUNT(*) as count FROM orders WHERE status = 'preparing'"
  );
  const preparingOrders = parseInt(preparingResult.rows[0].count);

  // 제조 완료 주문 수
  const completedResult = await query(
    "SELECT COUNT(*) as count FROM orders WHERE status = 'completed'"
  );
  const completedOrders = parseInt(completedResult.rows[0].count);

  return {
    totalOrders,
    pendingOrders,
    preparingOrders,
    completedOrders
  };
};

