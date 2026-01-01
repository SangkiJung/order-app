import pkg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Client } = pkg;

// 데이터베이스 생성 함수
export const createDatabase = async () => {
  // postgres 데이터베이스에 연결 (기본 데이터베이스)
  // Render.com과 같은 클라우드 환경에서는 SSL 연결이 필요합니다
  const adminClient = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: 'postgres', // 기본 데이터베이스
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    // 프로덕션 환경 또는 Render.com 환경에서는 SSL 활성화
    ssl: process.env.NODE_ENV === 'production' || process.env.RENDER 
      ? { rejectUnauthorized: false } 
      : false,
  });

  try {
    await adminClient.connect();
    console.log('PostgreSQL에 연결되었습니다.');

    const dbName = process.env.DB_NAME || 'cozy_coffee';

    // 데이터베이스 존재 여부 확인
    const checkDbResult = await adminClient.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`,
      [dbName]
    );

    if (checkDbResult.rows.length === 0) {
      // 데이터베이스 생성
      await adminClient.query(`CREATE DATABASE ${dbName}`);
      console.log(`✓ 데이터베이스 "${dbName}" 생성 완료`);
    } else {
      console.log(`✓ 데이터베이스 "${dbName}" 이미 존재합니다.`);
    }
  } catch (error) {
    console.error('데이터베이스 생성 오류:', error);
    throw error;
  } finally {
    await adminClient.end();
  }
};

// 직접 실행 시
const isMainModule = import.meta.url === `file://${process.argv[1]}` || 
                     process.argv[1]?.includes('createDb.js');

if (isMainModule) {
  createDatabase()
    .then(() => {
      console.log('데이터베이스 생성 완료');
      process.exit(0);
    })
    .catch((error) => {
      console.error('데이터베이스 생성 실패:', error);
      process.exit(1);
    });
}

