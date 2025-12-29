import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pool from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// SQL 파일 읽기 함수
const readSQLFile = (filename) => {
  const filePath = path.join(__dirname, filename);
  return fs.readFileSync(filePath, 'utf8');
};

// 데이터베이스 초기화 함수
export const initDatabase = async () => {
  const client = await pool.connect();
  
  try {
    console.log('데이터베이스 스키마 생성 중...');
    
    // 스키마 생성
    const schemaSQL = readSQLFile('schema.sql');
    await client.query(schemaSQL);
    console.log('✓ 스키마 생성 완료');
    
    // 초기 데이터 삽입
    console.log('초기 데이터 삽입 중...');
    const seedSQL = readSQLFile('seed.sql');
    await client.query(seedSQL);
    console.log('✓ 초기 데이터 삽입 완료');
    
    console.log('데이터베이스 초기화가 완료되었습니다.');
  } catch (error) {
    console.error('데이터베이스 초기화 오류:', error);
    throw error;
  } finally {
    client.release();
  }
};

// 직접 실행 시
if (process.argv[1] && import.meta.url === `file://${process.argv[1]}`) {
  initDatabase()
    .then(() => {
      console.log('초기화 완료');
      process.exit(0);
    })
    .catch((error) => {
      console.error('초기화 실패:', error);
      process.exit(1);
    });
}

