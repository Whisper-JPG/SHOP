-- 更新用户密码为正确的MD5值
-- admin 密码: admin123 (MD5: 0192023a7bbd73250516f069df18b500)
-- user1, user2 密码: 123456 (MD5: e10adc3949ba59abbe56e057f20f883e)

USE mall_db;

UPDATE users SET password = '0192023a7bbd73250516f069df18b500' WHERE username = 'admin';
UPDATE users SET password = 'e10adc3949ba59abbe56e057f20f883e' WHERE username = 'user1';
UPDATE users SET password = 'e10adc3949ba59abbe56e057f20f883e' WHERE username = 'user2';

SELECT username, nickname, status FROM users;
