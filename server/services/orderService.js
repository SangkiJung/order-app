import { getClient, query } from '../config/db.js';
import { getMenuById } from './menuService.js';

// 주문 생성
export const createOrder = async (items, totalAmount) => {
  const client = await getClient();
  
  try {
    await client.query('BEGIN');

    // 주문 생성
    const orderResult = await client.query(
      `INSERT INTO orders ("orderTime", status, "totalAmount") 
       VALUES (CURRENT_TIMESTAMP, 'pending', $1) 
       RETURNING id`,
      [totalAmount]
    );
    const orderId = orderResult.rows[0].id;

    // 주문 항목 생성
    for (const item of items) {
      const { menuId, quantity, optionIds } = item;
      
      // 메뉴 정보 조회
      const menu = await getMenuById(menuId);
      if (!menu) {
        throw new Error(`메뉴 ID ${menuId}를 찾을 수 없습니다.`);
      }

      // 옵션 가격 계산
      let optionPrice = 0;
      if (optionIds && optionIds.length > 0) {
        const optionResult = await client.query(
          'SELECT SUM(price) as total FROM options WHERE id = ANY($1)',
          [optionIds]
        );
        optionPrice = parseInt(optionResult.rows[0].total || 0);
      }

      const unitPrice = menu.price + optionPrice;

      // 주문 항목 삽입
      const orderItemResult = await client.query(
        `INSERT INTO order_items ("orderId", "menuId", quantity, "unitPrice") 
         VALUES ($1, $2, $3, $4) 
         RETURNING id`,
        [orderId, menuId, quantity, unitPrice]
      );
      const orderItemId = orderItemResult.rows[0].id;

      // 주문 항목 옵션 삽입
      if (optionIds && optionIds.length > 0) {
        for (const optionId of optionIds) {
          await client.query(
            'INSERT INTO order_item_options ("orderItemId", "optionId") VALUES ($1, $2)',
            [orderItemId, optionId]
          );
        }
      }
    }

    await client.query('COMMIT');
    return orderId;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

// 주문 ID로 주문 조회
export const getOrderById = async (orderId) => {
  // 주문 정보 조회
  const orderResult = await query(
    'SELECT * FROM orders WHERE id = $1',
    [orderId]
  );

  if (orderResult.rows.length === 0) {
    return null;
  }

  const order = orderResult.rows[0];

  // 주문 항목 조회
  const itemsResult = await query(
    `SELECT oi.*, m.name as "menuName" 
     FROM order_items oi 
     JOIN menus m ON oi."menuId" = m.id 
     WHERE oi."orderId" = $1`,
    [orderId]
  );

  // 각 주문 항목의 옵션 조회
  const items = [];
  for (const item of itemsResult.rows) {
    const optionsResult = await query(
      `SELECT o.id, o.name, o.price 
       FROM order_item_options oio 
       JOIN options o ON oio."optionId" = o.id 
       WHERE oio."orderItemId" = $1`,
      [item.id]
    );

    items.push({
      menuId: item.menuId || item.menuid,
      menuName: item.menuName || item.menuname,
      quantity: item.quantity,
      unitPrice: item.unitPrice || item.unitprice,
      selectedOptions: optionsResult.rows
    });
  }

  return {
    id: order.id,
    orderTime: order.orderTime || order.ordertime,
    status: order.status,
    totalAmount: order.totalAmount || order.totalamount,
    items
  };
};

// 모든 주문 목록 조회
export const getAllOrders = async () => {
  // 주문 목록 조회 (최신순)
  const ordersResult = await query(
    'SELECT * FROM orders ORDER BY "orderTime" DESC'
  );

  const orders = [];
  for (const order of ordersResult.rows) {
    // 주문 항목 조회
    const itemsResult = await query(
      `SELECT oi.*, m.name as "menuName" 
       FROM order_items oi 
       JOIN menus m ON oi."menuId" = m.id 
       WHERE oi."orderId" = $1`,
      [order.id]
    );

    // 각 주문 항목의 옵션 조회
    const items = [];
    for (const item of itemsResult.rows) {
      const optionsResult = await query(
        `SELECT o.name 
         FROM order_item_options oio 
         JOIN options o ON oio."optionId" = o.id 
         WHERE oio."orderItemId" = $1`,
        [item.id]
      );

      items.push({
        menuId: item.menuId || item.menuid,
        menuName: item.menuName || item.menuname,
        quantity: item.quantity,
        unitPrice: item.unitPrice || item.unitprice,
        selectedOptions: optionsResult.rows.map(opt => opt.name)
      });
    }

    orders.push({
      id: order.id,
      orderTime: order.orderTime || order.ordertime,
      status: order.status,
      totalAmount: order.totalAmount || order.totalamount,
      items
    });
  }

  return orders;
};

// 주문 상태 변경
export const updateOrderStatus = async (orderId, newStatus) => {
  const client = await getClient();

  try {
    await client.query('BEGIN');

    // 주문 조회
    const orderResult = await client.query(
      'SELECT * FROM orders WHERE id = $1 FOR UPDATE',
      [orderId]
    );

    if (orderResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return null;
    }

    const order = orderResult.rows[0];

    // 'preparing' 상태로 변경 시 재고 차감
    if (newStatus === 'preparing' && order.status === 'pending') {
      // 주문 항목 조회
      const itemsResult = await client.query(
        'SELECT "menuId", quantity FROM order_items WHERE "orderId" = $1',
        [orderId]
      );

      // 재고 확인 및 차감
      for (const item of itemsResult.rows) {
        const menuId = item.menuId || item.menuid;
        const menuResult = await client.query(
          'SELECT stock FROM menus WHERE id = $1 FOR UPDATE',
          [menuId]
        );

        if (menuResult.rows.length === 0) {
          throw new Error(`메뉴 ID ${menuId}를 찾을 수 없습니다.`);
        }

        const currentStock = menuResult.rows[0].stock;
        const newStock = currentStock - item.quantity;

        if (newStock < 0) {
          await client.query('ROLLBACK');
          throw new Error('재고가 부족합니다.');
        }

        // 재고 차감
        await client.query(
          'UPDATE menus SET stock = $1 WHERE id = $2',
          [newStock, menuId]
        );
      }
    }

    // 주문 상태 업데이트
    await client.query(
      'UPDATE orders SET status = $1, "updatedAt" = CURRENT_TIMESTAMP WHERE id = $2',
      [newStatus, orderId]
    );

    await client.query('COMMIT');

    // 업데이트된 주문 정보 반환
    return await getOrderById(orderId);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

