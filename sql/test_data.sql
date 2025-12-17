-- 测试数据脚本 - 为购物车和地址添加测试数据

USE mall_db;

-- 为用户2添加购物车数据
INSERT INTO cart (user_id, product_id, product_name, product_image, price, quantity, selected) VALUES
(2, 1, 'iPhone 15 Pro', '', 7999.00, 1, 1),
(2, 3, 'AirPods Pro', '', 1999.00, 2, 1),
(2, 5, '优衣库T恤', '', 99.00, 3, 0);

-- 为用户3添加购物车数据
INSERT INTO cart (user_id, product_id, product_name, product_image, price, quantity, selected) VALUES
(3, 2, 'MacBook Pro', '', 12999.00, 1, 1),
(3, 4, 'Nike运动鞋', '', 599.00, 2, 1);

-- 为用户2添加收货地址
INSERT INTO address (user_id, receiver_name, receiver_phone, province, city, district, detail_address, is_default) VALUES
(2, '张三', '13800138000', '北京市', '朝阳区', '建国门', '建国门外大街1号', 1),
(2, '张三', '13800138000', '上海市', '浦东新区', '陆家嘴', '世纪大道88号', 0);

-- 为用户3添加收货地址
INSERT INTO address (user_id, receiver_name, receiver_phone, province, city, district, detail_address, is_default) VALUES
(3, '李四', '13900139000', '广东省', '深圳市', '南山区', '科技园南路15号', 1),
(3, '李四', '13900139000', '广东省', '广州市', '天河区', '天河路123号', 0);

-- 查看结果
SELECT '购物车数据' as '表名';
SELECT * FROM cart;

SELECT '收货地址数据' as '表名';
SELECT * FROM address;

SELECT '用户数据' as '表名';
SELECT id, username, nickname, phone, email, status FROM users;

SELECT '商品数据' as '表名';
SELECT id, name, price, stock, sales_count, status FROM product;

SELECT '订单数据' as '表名';
SELECT id, order_no, user_id, total_amount, status, receiver_name, create_time FROM orders;
