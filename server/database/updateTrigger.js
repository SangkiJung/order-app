import pool from '../config/db.js';

// 트리거 함수 업데이트
const updateTriggerFunction = async () => {
  const client = await pool.connect();
  
  try {
    console.log('트리거 함수 업데이트 중...');
    
    // 트리거 함수 재생성 (따옴표 추가)
    await client.query(`
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
          NEW."updatedAt" = CURRENT_TIMESTAMP;
          RETURN NEW;
      END;
      $$ language 'plpgsql';
    `);
    
    console.log('✓ 트리거 함수 업데이트 완료');
  } catch (error) {
    console.error('트리거 함수 업데이트 오류:', error);
    throw error;
  } finally {
    client.release();
  }
};

// 직접 실행 시
const isMainModule = import.meta.url === `file://${process.argv[1]}` || 
                     process.argv[1]?.includes('updateTrigger.js');

if (isMainModule) {
  updateTriggerFunction()
    .then(() => {
      console.log('트리거 함수 업데이트 완료');
      process.exit(0);
    })
    .catch((error) => {
      console.error('트리거 함수 업데이트 실패:', error);
      process.exit(1);
    });
}

export { updateTriggerFunction };

