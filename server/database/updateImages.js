import pool from '../config/db.js';

// 이미지 경로 업데이트
const updateImages = async () => {
  const client = await pool.connect();
  
  try {
    console.log('이미지 경로 업데이트 시작...');
    
    // 아메리카노(ICE) 이미지 업데이트
    await client.query(
      'UPDATE menus SET "imageUrl" = $1, "updatedAt" = CURRENT_TIMESTAMP WHERE name = $2',
      ['/images/americano-ice.jpg', '아메리카노(ICE)']
    );
    console.log('✓ 아메리카노(ICE) 이미지 경로 업데이트 완료');
    
    // 아메리카노(HOT) 이미지 업데이트
    await client.query(
      'UPDATE menus SET "imageUrl" = $1, "updatedAt" = CURRENT_TIMESTAMP WHERE name = $2',
      ['/images/americano-hot.jpg', '아메리카노(HOT)']
    );
    console.log('✓ 아메리카노(HOT) 이미지 경로 업데이트 완료');
    
    // 카페라떼 이미지 업데이트
    await client.query(
      'UPDATE menus SET "imageUrl" = $1, "updatedAt" = CURRENT_TIMESTAMP WHERE name = $2',
      ['/images/caffe-latte.jpg', '카페라떼']
    );
    console.log('✓ 카페라떼 이미지 경로 업데이트 완료');
    
    // 바닐라라떼 이미지 업데이트
    await client.query(
      'UPDATE menus SET "imageUrl" = $1, "updatedAt" = CURRENT_TIMESTAMP WHERE name = $2',
      ['/images/vanilla-latte.jpg', '바닐라라떼']
    );
    console.log('✓ 바닐라라떼 이미지 경로 업데이트 완료');
    
    console.log('모든 이미지 경로 업데이트 완료!');
  } catch (error) {
    console.error('이미지 경로 업데이트 오류:', error);
    throw error;
  } finally {
    client.release();
  }
};

// 직접 실행 시
updateImages()
  .then(() => {
    console.log('이미지 경로 업데이트 성공');
    process.exit(0);
  })
  .catch((error) => {
    console.error('이미지 경로 업데이트 실패:', error);
    process.exit(1);
  });

