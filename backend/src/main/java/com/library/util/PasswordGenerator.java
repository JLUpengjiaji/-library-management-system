package com.library.util;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class PasswordGenerator {
    
    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        
        String rawPassword = "admin123";
        String encodedPassword = encoder.encode(rawPassword);
        
        System.out.println("原始密码: " + rawPassword);
        System.out.println("BCrypt 哈希: " + encodedPassword);
        System.out.println("哈希长度: " + encodedPassword.length() + " (标准为 60 字符)");
        
        boolean matches = encoder.matches(rawPassword, encodedPassword);
        System.out.println("验证结果: " + (matches ? "匹配成功 ✓" : "匹配失败 ✗"));
        
        System.out.println("\n=== 数据库插入语句 ===");
        System.out.println("INSERT INTO admin (username, password, name) VALUES ");
        System.out.println("('admin', '" + encodedPassword + "', '系统管理员');");
    }
}
