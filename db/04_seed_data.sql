SET search_path TO shop, public;

INSERT INTO accounts (id, email, password_hash, full_name, phone, role, email_confirmed)
VALUES
('11111111-1111-4111-8111-111111111101',
 'admin@shop.example',
 '$2b$10$REPLACE_WITH_REAL_BCRYPT_HASH',
 'Администратор Системы',
 '+375290000001',
 'ADMIN', TRUE),
('22222222-2222-4222-8222-222222222201',
 'operator@shop.example',
 '$2b$10$REPLACE_WITH_REAL_BCRYPT_HASH',
 'Петров Пётр Петрович',
 '+375290000002',
 'OPERATOR', TRUE),
('44444444-4444-4444-8444-444444444401',
 'ivanov@shop.example',
 '$2b$10$REPLACE_WITH_REAL_BCRYPT_HASH',
 'Иванов Иван Иванович',
 '+375293334455',
 'USER', TRUE);

INSERT INTO categories (id, name, description, sort_order) VALUES
('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa01','Молочная продукция','Молоко, кефир, сметана, творог и сыры',1),
('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa02','Хлебобулочные изделия','Хлеб, булочки, батоны',2),
('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa03','Мясная продукция','Колбасы, сосиски, мясо',3);

INSERT INTO products (id, category_id, name, description, price, stock_quantity, expiration_date) VALUES
('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb01','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa01','Молоко 3,2%','Молоко пастеризованное, 1 л',2.50,100,CURRENT_DATE + 5),
('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb02','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa01','Кефир 2,5%','Кефир, 500 мл',1.80,80,CURRENT_DATE + 2),
('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb03','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa02','Хлеб белый','Хлеб пшеничный, 700 г',1.60,50,CURRENT_DATE + 1);