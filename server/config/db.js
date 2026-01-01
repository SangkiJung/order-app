import pkg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pkg;

// 데이터베이스 연결 풀 생성
// Render.com과 같은 클라우드 환경에서는 SSL 연결이 필요합니다
// localhost가 아닌 경우 SSL 활성화 (Render.com 등 원격 데이터베이스)
const isRemoteDatabase = process.env.DB_HOST && 
  process.env.DB_HOST !== 'localhost' && 
  process.env.DB_HOST !== '127.0.0.1';

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'cozy_coffee',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  // 원격 데이터베이스(예: Render.com)는 SSL 필수
  ssl: isRemoteDatabase || process.env.NODE_ENV === 'production' || process.env.RENDER
    ? { rejectUnauthorized: false }
    : false,
});

// 연결 테스트
pool.on('connect', () => {
  console.log('데이터베이스에 연결되었습니다.');
});

pool.on('error', (err) => {
  console.error('데이터베이스 연결 오류:', err);
  process.exit(-1);
});

// 쿼리 실행 헬퍼 함수
export const query = async (text, params) => {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    // 개발 환경에서만 쿼리 로그 출력
    if (process.env.NODE_ENV === 'development') {
      console.log('쿼리 실행:', { text, duration, rows: res.rowCount });
    }
    return res;
  } catch (error) {
    console.error('쿼리 실행 오류:', error);
    throw error;
  }
};

// 트랜잭션 헬퍼 함수
export const getClient = async () => {
  try {
    const client = await pool.connect();
    const originalRelease = client.release.bind(client);
    
    // 타임아웃 설정
    const timeout = setTimeout(() => {
      console.error('클라이언트가 10초 이상 유지되었습니다.');
    }, 10000);
    
    // release를 오버라이드하여 타임아웃도 해제
    client.release = () => {
      clearTimeout(timeout);
      return originalRelease();
    };
    
    if (process.env.NODE_ENV === 'development') {
      console.log('데이터베이스 클라이언트 연결 성공');
    }
    return client;
  } catch (error) {
    console.error('데이터베이스 클라이언트 연결 실패:', error);
    throw error;
  }
};

export default pool;

