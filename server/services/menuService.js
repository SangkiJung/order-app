import { query } from '../config/db.js';

// 메뉴 목록 조회 (옵션 포함)
export const getMenus = async () => {
  // 메뉴 조회 (camelCase 컬럼명 명시)
  const menusResult = await query(`
    SELECT 
      id,
      name,
      description,
      price,
      "imageUrl",
      stock,
      "createdAt",
      "updatedAt"
    FROM menus 
    ORDER BY id
  `);
  const menus = menusResult.rows.map(menu => ({
    id: menu.id,
    name: menu.name,
    description: menu.description,
    price: menu.price,
    imageUrl: menu.imageUrl,
    stock: menu.stock,
    createdAt: menu.createdAt,
    updatedAt: menu.updatedAt,
    options: []
  }));

  // 각 메뉴의 옵션 조회
  for (const menu of menus) {
    const optionsResult = await query(
      'SELECT id, name, price FROM options WHERE "menuId" = $1 ORDER BY id',
      [menu.id]
    );
    menu.options = optionsResult.rows;
  }

  return menus;
};

// 메뉴 ID로 메뉴 조회
export const getMenuById = async (menuId) => {
  const result = await query('SELECT * FROM menus WHERE id = $1', [menuId]);
  return result.rows[0] || null;
};

