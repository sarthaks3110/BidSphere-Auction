-- Initialize admin user
-- This will create an admin user with username: admin, password: admin123, email: admin@bidsphere.com
-- You can change these credentials as needed

INSERT INTO app_user (username, password, email, first_name, last_name, mobile, role) 
VALUES ('admin', 'admin123', 'admin@bidsphere.com', 'Admin', 'User', '1234567890', 'ADMIN')
ON DUPLICATE KEY UPDATE role = 'ADMIN';

-- You can also add more admin users here if needed
-- INSERT INTO app_user (username, password, email, first_name, last_name, mobile, role) 
-- VALUES ('admin2', 'admin123', 'admin2@bidsphere.com', 'Admin', 'Two', '0987654321', 'ADMIN')
-- ON DUPLICATE KEY UPDATE role = 'ADMIN';