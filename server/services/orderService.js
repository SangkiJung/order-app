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
    client.release();
    return orderId;
  } catch (error) {
    try {
      await client.query('ROLLBACK');
    } catch (rollbackError) {
      console.error('롤백 오류:', rollbackError);
    }
    client.release();
    throw error;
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
      selectedOptions: optionsResult.rows.map(opt => opt.name || opt)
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
  let client = null;
  
  try {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[주문 상태 변경 시작] 주문 ID: ${orderId}, 새 상태: ${newStatus}`);
    }
    client = await getClient();
    if (process.env.NODE_ENV === 'development') {
      console.log('클라이언트 연결 완료');
    }

    await client.query('BEGIN');
    if (process.env.NODE_ENV === 'development') {
      console.log('트랜잭션 시작');
    }

    // 주문 조회
    const orderResult = await client.query(
      'SELECT * FROM orders WHERE id = $1 FOR UPDATE',
      [orderId]
    );

    if (orderResult.rows.length === 0) {
      await client.query('ROLLBACK');
      client.release();
      console.error(`주문 ID ${orderId}를 찾을 수 없습니다.`);
      return null;
    }

    const order = orderResult.rows[0];
    if (process.env.NODE_ENV === 'development') {
      console.log(`주문 상태 변경 시도: 주문 ID ${orderId}, 현재 상태: ${order.status}, 새 상태: ${newStatus}`);
    }

    // 'preparing' 상태로 변경 시 재고 차감
    if (newStatus === 'preparing' && order.status === 'pending') {
      // 주문 항목 조회
      const itemsResult = await client.query(
        'SELECT "menuId", quantity FROM order_items WHERE "orderId" = $1',
        [orderId]
      );

      if (process.env.NODE_ENV === 'development') {
        if (process.env.NODE_ENV === 'development') {
          console.log(`주문 항목 조회 결과: ${itemsResult.rows.length}개 항목`);
        }
      }

      // 재고 확인 및 차감
      for (const item of itemsResult.rows) {
        if (process.env.NODE_ENV === 'development') {
          console.log(`주문 항목 처리:`, item);
        }
        // PostgreSQL에서 따옴표로 감싼 컬럼명은 대소문자를 구분하므로 정확히 매칭
        const menuId = item.menuId !== undefined ? item.menuId : (item.menuid !== undefined ? item.menuid : null);
        
        if (!menuId) {
          await client.query('ROLLBACK');
          client.release();
          throw new Error('주문 항목의 메뉴 ID를 찾을 수 없습니다.');
        }

        const menuResult = await client.query(
          'SELECT stock FROM menus WHERE id = $1 FOR UPDATE',
          [menuId]
        );

        if (menuResult.rows.length === 0) {
          await client.query('ROLLBACK');
          client.release();
          throw new Error(`메뉴 ID ${menuId}를 찾을 수 없습니다.`);
        }

        const currentStock = parseInt(menuResult.rows[0].stock) || 0;
        const quantity = parseInt(item.quantity) || 0;
        const newStock = currentStock - quantity;

        if (process.env.NODE_ENV === 'development') {
          if (process.env.NODE_ENV === 'development') {
          console.log(`재고 확인: 메뉴 ID ${menuId}, 현재 재고: ${currentStock}, 주문 수량: ${quantity}, 새 재고: ${newStock}`);
        }
        }

        if (newStock < 0) {
          await client.query('ROLLBACK');
          client.release();
          throw new Error('재고가 부족합니다.');
        }

        // 재고 차감
        await client.query(
          'UPDATE menus SET stock = $1, "updatedAt" = CURRENT_TIMESTAMP WHERE id = $2',
          [newStock, menuId]
        );
        if (process.env.NODE_ENV === 'development') {
          console.log(`재고 차감 완료: 메뉴 ID ${menuId}, 새 재고: ${newStock}`);
        }
      }
    }

    // 주문 상태 업데이트
    await client.query(
      'UPDATE orders SET status = $1, "updatedAt" = CURRENT_TIMESTAMP WHERE id = $2',
      [newStatus, orderId]
    );

    // 트랜잭션 내에서 주문 정보 조회 (커밋 전)
    let orderData = null;
    try {
      // 주문 항목 조회
      const itemsResult = await client.query(
        `SELECT oi.*, m.name as "menuName" 
         FROM order_items oi 
         JOIN menus m ON oi."menuId" = m.id 
         WHERE oi."orderId" = $1`,
        [orderId]
      );

      // 각 주문 항목의 옵션 조회
      const items = [];
      for (const item of itemsResult.rows) {
        const optionsResult = await client.query(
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

      orderData = {
        id: order.id,
        orderTime: order.orderTime || order.ordertime,
        status: newStatus,
        totalAmount: order.totalAmount || order.totalamount,
        items
      };
    } catch (orderDataError) {
      if (process.env.NODE_ENV === 'development') {
        console.error('주문 데이터 조회 오류 (트랜잭션 내):', orderDataError);
      }
      // 기본 정보라도 반환
      orderData = {
        id: order.id,
        orderTime: order.orderTime || order.ordertime,
        status: newStatus,
        totalAmount: order.totalAmount || order.totalamount,
        items: []
      };
    }

    await client.query('COMMIT');
    client.release();

    if (process.env.NODE_ENV === 'development') {
      if (process.env.NODE_ENV === 'development') {
      console.log(`주문 상태 변경 성공: 주문 ID ${orderId}, 새 상태: ${newStatus}`);
    }
    }
    return orderData;
  } catch (error) {
    console.error('=== 주문 상태 변경 중 오류 발생 ===');
    console.error('오류 메시지:', error.message);
    console.error('오류 이름:', error.name);
    console.error('오류 스택:', error.stack);
    console.error('주문 ID:', orderId);
    console.error('새 상태:', newStatus);
    
    if (client) {
      try {
        // 트랜잭션이 시작되었는지 확인
        await client.query('ROLLBACK');
        if (process.env.NODE_ENV === 'development') {
          if (process.env.NODE_ENV === 'development') {
          console.log('트랜잭션 롤백 완료');
        }
        }
      } catch (rollbackError) {
        console.error('롤백 오류:', rollbackError);
        console.error('롤백 오류 메시지:', rollbackError.message);
      }
      
      try {
        client.release();
        if (process.env.NODE_ENV === 'development') {
          if (process.env.NODE_ENV === 'development') {
          console.log('클라이언트 해제 완료');
        }
        }
      } catch (releaseError) {
        console.error('클라이언트 해제 오류:', releaseError);
      }
    }
    
    // 더 자세한 에러 정보를 포함하여 throw
    const enhancedError = new Error(error.message || '주문 상태 변경 중 오류가 발생했습니다.');
    enhancedError.originalError = error;
    enhancedError.orderId = orderId;
    enhancedError.newStatus = newStatus;
    throw enhancedError;
  }
};

