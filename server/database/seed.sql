-- 초기 데이터 삽입 스크립트

-- 기존 데이터 삭제 (주의: 프로덕션 환경에서는 사용하지 마세요)
TRUNCATE TABLE order_item_options CASCADE;
TRUNCATE TABLE order_items CASCADE;
TRUNCATE TABLE orders CASCADE;
TRUNCATE TABLE options CASCADE;
TRUNCATE TABLE menus CASCADE;

-- Menus 데이터 삽입
INSERT INTO menus (name, description, price, "imageUrl", stock) VALUES
('아메리카노(ICE)', '시원한 아이스 아메리카노', 4000, 'https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?w=400', 10),
('아메리카노(HOT)', '따뜻한 핫 아메리카노', 4000, 'https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?w=400', 10),
('카페라떼', '부드러운 카페라떼', 4500, 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400', 8),
('카푸치노', '진한 에스프레소와 부드러운 우유 거품', 4500, 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=400', 8),
('바닐라라떼', '달콤한 바닐라 시럽이 들어간 라떼', 5000, 'https://images.unsplash.com/photo-1570968914863-9a1d52baf6b1?w=400', 6),
('카라멜마키아토', '카라멜 시럽과 에스프레소의 조화', 5000, 'https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?w=400', 6);

-- Options 데이터 삽입
-- 아메리카노(ICE) 옵션
INSERT INTO options (name, price, "menuId") VALUES
('샷 추가', 500, (SELECT id FROM menus WHERE name = '아메리카노(ICE)')),
('시럽 추가', 300, (SELECT id FROM menus WHERE name = '아메리카노(ICE)'));

-- 아메리카노(HOT) 옵션
INSERT INTO options (name, price, "menuId") VALUES
('샷 추가', 500, (SELECT id FROM menus WHERE name = '아메리카노(HOT)')),
('시럽 추가', 300, (SELECT id FROM menus WHERE name = '아메리카노(HOT)'));

-- 카페라떼 옵션
INSERT INTO options (name, price, "menuId") VALUES
('샷 추가', 500, (SELECT id FROM menus WHERE name = '카페라떼')),
('시럽 추가', 300, (SELECT id FROM menus WHERE name = '카페라떼'));

-- 카푸치노 옵션
INSERT INTO options (name, price, "menuId") VALUES
('샷 추가', 500, (SELECT id FROM menus WHERE name = '카푸치노')),
('시럽 추가', 300, (SELECT id FROM menus WHERE name = '카푸치노'));

-- 바닐라라떼 옵션
INSERT INTO options (name, price, "menuId") VALUES
('샷 추가', 500, (SELECT id FROM menus WHERE name = '바닐라라떼')),
('시럽 추가', 300, (SELECT id FROM menus WHERE name = '바닐라라떼'));

-- 카라멜마키아토 옵션
INSERT INTO options (name, price, "menuId") VALUES
('샷 추가', 500, (SELECT id FROM menus WHERE name = '카라멜마키아토')),
('시럽 추가', 300, (SELECT id FROM menus WHERE name = '카라멜마키아토'));

