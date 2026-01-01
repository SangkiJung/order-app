import express from 'express';
import { createOrder, getOrderById, getAllOrders, updateOrderStatus } from '../services/orderService.js';

const router = express.Router();

// POST /api/orders - 주문 생성
router.post('/', async (req, res) => {
  try {
    const { items, totalAmount } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: '주문 항목이 필요합니다.' });
    }

    if (typeof totalAmount !== 'number' || totalAmount < 0) {
      return res.status(400).json({ error: '올바른 총 금액이 필요합니다.' });
    }

    const orderId = await createOrder(items, totalAmount);
    res.status(201).json({ 
      orderId, 
      message: '주문이 생성되었습니다.' 
    });
  } catch (error) {
    console.error('주문 생성 오류:', error);
    console.error('오류 스택:', error.stack);
    
    // 특정 에러 메시지 처리
    if (error.message && error.message.includes('메뉴 ID')) {
      return res.status(404).json({ error: error.message });
    }
    
    res.status(500).json({ 
      error: error.message || '주문 생성 중 오류가 발생했습니다.',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// GET /api/orders/:orderId - 주문 조회
router.get('/:orderId', async (req, res) => {
  try {
    const orderId = parseInt(req.params.orderId);
    
    if (isNaN(orderId)) {
      return res.status(400).json({ error: '올바른 주문 ID가 필요합니다.' });
    }

    const order = await getOrderById(orderId);
    
    if (!order) {
      return res.status(404).json({ error: '주문을 찾을 수 없습니다.' });
    }

    res.json({ order });
  } catch (error) {
    console.error('주문 조회 오류:', error);
    res.status(500).json({ 
      error: error.message || '주문 조회 중 오류가 발생했습니다.',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

export default router;

