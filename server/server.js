import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pool from './config/db.js';
import menusRouter from './routes/menus.js';
import ordersRouter from './routes/orders.js';
import adminRouter from './routes/admin.js';
import { updateTriggerFunction } from './database/updateTrigger.js';

// 환경 변수 로드
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// 미들웨어 설정
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 기본 라우트
app.get('/', (req, res) => {
  res.json({ message: 'COZY 커피 주문 앱 API 서버' });
});

// 헬스 체크 엔드포인트
app.get('/api/health', async (req, res) => {
  try {
    // 데이터베이스 연결 테스트
    await pool.query('SELECT NOW()');
    res.json({ 
      status: 'ok', 
      message: '서버가 정상적으로 동작 중입니다.',
      database: 'connected'
    });
  } catch (error) {
    res.status(500).json({ 
      status: 'error', 
      message: '데이터베이스 연결 실패',
      error: error.message 
    });
  }
});

// API 라우트
app.use('/api/menus', menusRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/admin', adminRouter);

// 서버 시작
const startServer = async () => {
  try {
    // 트리거 함수 업데이트 (서버 시작 시 자동으로 수정)
    try {
      await updateTriggerFunction();
    } catch (triggerError) {
      console.warn('트리거 함수 업데이트 실패 (계속 진행):', triggerError.message);
    }
    
    app.listen(PORT, () => {
      console.log(`서버가 포트 ${PORT}에서 실행 중입니다.`);
      console.log(`http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('서버 시작 실패:', error);
    process.exit(1);
  }
};

startServer();

