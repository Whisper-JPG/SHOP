package com.mall.util;

import org.springframework.util.DigestUtils;

public class MD5Test {
    public static void main(String[] args) {
        System.out.println("admin123 的 MD5: " + DigestUtils.md5DigestAsHex("admin123".getBytes()));
        System.out.println("123456 的 MD5: " + DigestUtils.md5DigestAsHex("123456".getBytes()));
    }
}
