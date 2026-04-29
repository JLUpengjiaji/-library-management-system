-- 创建数据库
CREATE DATABASE IF NOT EXISTS library_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE library_db;

-- 管理员表
CREATE TABLE IF NOT EXISTS admin (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '管理员ID',
    username VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
    password VARCHAR(255) NOT NULL COMMENT '密码',
    name VARCHAR(50) COMMENT '姓名',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='管理员表';

-- 图书表
CREATE TABLE IF NOT EXISTS book (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '图书ID',
    title VARCHAR(255) NOT NULL COMMENT '书名',
    author VARCHAR(100) COMMENT '作者',
    isbn VARCHAR(20) UNIQUE COMMENT 'ISBN',
    category VARCHAR(50) COMMENT '分类',
    stock INT DEFAULT 0 COMMENT '库存数量',
    available INT DEFAULT 0 COMMENT '可借数量',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='图书表';

-- 读者表
CREATE TABLE IF NOT EXISTS reader (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '读者ID',
    name VARCHAR(50) NOT NULL COMMENT '姓名',
    phone VARCHAR(20) UNIQUE COMMENT '手机号',
    email VARCHAR(100) COMMENT '邮箱',
    address VARCHAR(255) COMMENT '地址',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='读者表';

-- 借阅记录表
CREATE TABLE IF NOT EXISTS borrow_record (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '记录ID',
    reader_id BIGINT NOT NULL COMMENT '读者ID',
    book_id BIGINT NOT NULL COMMENT '图书ID',
    borrow_date DATE NOT NULL COMMENT '借阅日期',
    due_date DATE NOT NULL COMMENT '应还日期',
    return_date DATE COMMENT '实际归还日期',
    status TINYINT DEFAULT 0 COMMENT '状态：0-借阅中，1-已归还',
    created_time DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    FOREIGN KEY (reader_id) REFERENCES reader(id),
    FOREIGN KEY (book_id) REFERENCES book(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='借阅记录表';

-- 插入初始管理员账户（密码：admin123）
-- 重要：后端启动时会通过 DataInitializer 自动创建/验证管理员账户
-- 建议使用 DataInitializer 方式，因为它会生成正确的 BCrypt 密码哈希
-- 如果需要手动执行此 SQL，请先运行 PasswordGenerator 工具类生成有效哈希
INSERT INTO admin (username, password, name) VALUES 
('admin', '$2a$10$rBV2JDeWW3.vKyeQcM8fFO4777l4bOJTn.6rghPJhqAqxIuUxQa', '系统管理员');

-- 插入示例图书
INSERT INTO book (title, author, isbn, category, stock, available) VALUES 
('红楼梦', '曹雪芹', '9787020002207', '文学', 10, 10),
('三国演义', '罗贯中', '9787020002214', '文学', 8, 8),
('Java编程思想', 'Bruce Eckel', '9787111213826', '计算机', 5, 5),
('Spring Boot实战', '丁雪丰', '9787111547525', '计算机', 6, 6);

-- 插入示例读者
INSERT INTO reader (name, phone, email, address) VALUES 
('张三', '13800138001', 'zhangsan@example.com', '北京市朝阳区'),
('李四', '13800138002', 'lisi@example.com', '上海市浦东新区');
