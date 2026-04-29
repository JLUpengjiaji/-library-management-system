package com.library.config;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.library.entity.Admin;
import com.library.mapper.AdminMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private AdminMapper adminMapper;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        LambdaQueryWrapper<Admin> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Admin::getUsername, "admin");
        Admin existingAdmin = adminMapper.selectOne(wrapper);

        if (existingAdmin == null) {
            Admin admin = new Admin();
            admin.setUsername("admin");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setName("系统管理员");
            adminMapper.insert(admin);
            System.out.println("========================================");
            System.out.println("  初始化管理员账户成功！");
            System.out.println("  用户名: admin");
            System.out.println("  密码: admin123");
            System.out.println("========================================");
        } else {
            System.out.println("管理员账户已存在，跳过初始化");
        }
    }
}
