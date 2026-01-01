import express from 'express';
import { getAllOrders, updateOrderStatus } from '../services/orderService.js';
import { getInventory, updateInventory } from '../services/inventoryService.js';
import { getDashboardStats } from '../services/dashboardService.js';

const router = express.Router();

// GET /api/admin/orders - 주문 목록 조회
router.get('/orders', async (req, res) => {
  try {
    const orders = await getAllOrders();
    res.json({ orders });
  } catch (error) {
    console.error('주문 목록 조회 오류:', error);
    res.status(500).json({ error: '주문 목록 조회 중 오류가 발생했습니다.' });
  }
});

// PUT /api/admin/orders/:orderId/status - 주문 상태 변경
router.put('/orders/:orderId/status', async (req, res) => {
  try {
    const orderId = parseInt(req.params.orderId);
    const { status } = req.body;

    if (isNaN(orderId)) {
      return res.status(400).json({ error: '올바른 주문 ID가 필요합니다.' });
    }

    if (!['preparing', 'completed'].includes(status)) {
      return res.status(400).json({ error: '잘못된 상태 값입니다.' });
    }

    const order = await updateOrderStatus(orderId, status);
    
    if (!order) {
      return res.status(404).json({ error: '주문을 찾을 수 없습니다.' });
    }

    res.json({ 
      message: '주문 상태가 변경되었습니다.',
      order 
    });
  } catch (error) {
    console.error('=== 라우터에서 주문 상태 변경 오류 처리 ===');
    console.error('오류 메시지:', error.message);
    console.error('오류 이름:', error.name);
    console.error('오류 스택:', error.stack);
    if (error.originalError) {
      console.error('원본 오류:', error.originalError);
    }
    
    // 특정 에러 메시지 처리
    if (error.message === '재고가 부족합니다.') {
      return res.status(400).json({ error: error.message });
    }
    
    if (error.message && error.message.includes('메뉴 ID')) {
      return res.status(404).json({ error: error.message });
    }
    
    if (error.message && error.message.includes('주문 항목')) {
      return res.status(400).json({ error: error.message });
    }
    
    if (error.message && error.message.includes('주문을 찾을 수 없습니다')) {
      return res.status(404).json({ error: error.message });
    }
    
    // 기타 오류는 상세 메시지 포함
    const errorMessage = error.message || '주문 상태 변경 중 오류가 발생했습니다.';
    res.status(500).json({ 
      error: errorMessage,
      details: process.env.NODE_ENV === 'development' ? {
        message: error.message,
        name: error.name,
        stack: error.stack,
        orderId: error.orderId,
        newStatus: error.newStatus
      } : undefined
    });
  }
});

// GET /api/admin/inventory - 재고 현황 조회
router.get('/inventory', async (req, res) => {
  try {
    const inventory = await getInventory();
    res.json({ inventory });
  } catch (error) {
    console.error('재고 현황 조회 오류:', error);
    res.status(500).json({ error: '재고 현황 조회 중 오류가 발생했습니다.' });
  }
});

// PUT /api/admin/inventory/:menuId - 재고 수정
router.put('/inventory/:menuId', async (req, res) => {
  try {
    const menuId = parseInt(req.params.menuId);
    const { stock } = req.body;

    if (isNaN(menuId)) {
      return res.status(400).json({ error: '올바른 메뉴 ID가 필요합니다.' });
    }

    if (typeof stock !== 'number' || stock < 0) {
      return res.status(400).json({ error: '재고는 0 이상이어야 합니다.' });
    }

    const inventory = await updateInventory(menuId, stock);
    
    if (!inventory) {
      return res.status(404).json({ error: '메뉴를 찾을 수 없습니다.' });
    }

    res.json({ 
      message: '재고가 수정되었습니다.',
      inventory 
    });
  } catch (error) {
    console.error('재고 수정 오류:', error);
    res.status(500).json({ error: '재고 수정 중 오류가 발생했습니다.' });
  }
});

// GET /api/admin/dashboard - 대시보드 통계 조회
router.get('/dashboard', async (req, res) => {
  try {
    const stats = await getDashboardStats();
    res.json(stats);
  } catch (error) {
    console.error('대시보드 통계 조회 오류:', error);
    res.status(500).json({ error: '대시보드 통계 조회 중 오류가 발생했습니다.' });
  }
});

export default router;

