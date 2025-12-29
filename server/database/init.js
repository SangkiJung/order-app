import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pool from '../config/db.js';
import { createDatabase } from './createDb.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// SQL 파일 읽기 함수
const readSQLFile = (filename) => {
  const filePath = path.join(__dirname, filename);
  return fs.readFileSync(filePath, 'utf8');
};

// 데이터베이스 초기화 함수
export const initDatabase = async () => {
  try {
    // 먼저 데이터베이스가 존재하는지 확인하고 없으면 생성
    console.log('데이터베이스 확인 중...');
    await createDatabase();
    
    // 잠시 대기 (데이터베이스 생성 후 연결 안정화)
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const client = await pool.connect();
    
    try {
      console.log('기존 테이블 삭제 중...');
      // 기존 테이블 삭제 (CASCADE로 외래키 제약조건도 함께 삭제)
      await client.query('DROP TABLE IF EXISTS order_item_options CASCADE');
      await client.query('DROP TABLE IF EXISTS order_items CASCADE');
      await client.query('DROP TABLE IF EXISTS orders CASCADE');
      await client.query('DROP TABLE IF EXISTS options CASCADE');
      await client.query('DROP TABLE IF EXISTS menus CASCADE');
      await client.query('DROP FUNCTION IF EXISTS update_updated_at_column CASCADE');
      console.log('✓ 기존 테이블 삭제 완료');
      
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
  } catch (error) {
    console.error('데이터베이스 초기화 실패:', error);
    throw error;
  }
};

// 직접 실행 시
const isMainModule = import.meta.url === `file://${process.argv[1]}` || 
                     process.argv[1]?.includes('init.js');

if (isMainModule) {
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

