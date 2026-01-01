import { query } from '../config/db.js';

// 재고 현황 조회
export const getInventory = async () => {
  const result = await query(
    'SELECT id as menuId, name as menuName, stock FROM menus ORDER BY id'
  );
  return result.rows;
};

// 재고 수정
export const updateInventory = async (menuId, stock) => {
  const result = await query(
    'UPDATE menus SET stock = $1, "updatedAt" = CURRENT_TIMESTAMP WHERE id = $2 RETURNING id, name, stock',
    [stock, menuId]
  );

  if (result.rows.length === 0) {
    return null;
  }

  return {
    menuId: result.rows[0].id,
    menuName: result.rows[0].name,
    stock: result.rows[0].stock
  };
};

