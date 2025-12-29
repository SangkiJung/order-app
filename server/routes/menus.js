import express from 'express';
import { getMenus } from '../services/menuService.js';

const router = express.Router();

// GET /api/menus - 메뉴 목록 조회
router.get('/', async (req, res) => {
  try {
    const menus = await getMenus();
    res.json({ menus });
  } catch (error) {
    console.error('메뉴 조회 오류:', error);
    res.status(500).json({ error: '메뉴 조회 중 오류가 발생했습니다.' });
  }
});

export default router;

