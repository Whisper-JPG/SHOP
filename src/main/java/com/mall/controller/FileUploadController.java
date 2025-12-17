package com.mall.controller;

import com.mall.common.Result;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/upload")
@CrossOrigin
public class FileUploadController {

    @Value("${file.upload.path:uploads/}")
    private String uploadPath;

    @PostMapping("/avatar")
    public Result<Map<String, String>> uploadAvatar(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            return Result.error("请选择要上传的文件");
        }

        String originalFilename = file.getOriginalFilename();
        if (originalFilename == null) {
            return Result.error("文件名无效");
        }

        String extension = originalFilename.substring(originalFilename.lastIndexOf("."));
        String[] allowedExtensions = {".jpg", ".jpeg", ".png", ".gif", ".bmp", ".webp"};
        
        boolean isAllowed = false;
        for (String ext : allowedExtensions) {
            if (extension.equalsIgnoreCase(ext)) {
                isAllowed = true;
                break;
            }
        }
        
        if (!isAllowed) {
            return Result.error("只支持上传图片文件（jpg, jpeg, png, gif, bmp, webp）");
        }

        if (file.getSize() > 5 * 1024 * 1024) {
            return Result.error("文件大小不能超过5MB");
        }

        try {
            String filename = UUID.randomUUID().toString() + extension;
            
            File uploadDir = new File(uploadPath);
            if (!uploadDir.exists()) {
                uploadDir.mkdirs();
            }

            Path filePath = Paths.get(uploadPath, filename);
            Files.copy(file.getInputStream(), filePath);

            Map<String, String> result = new HashMap<>();
            result.put("filename", filename);
            result.put("url", "/uploads/" + filename);
            result.put("originalName", originalFilename);
            result.put("size", String.valueOf(file.getSize()));

            return Result.success(result);
        } catch (IOException e) {
            e.printStackTrace();
            return Result.error("文件上传失败：" + e.getMessage());
        }
    }

    @DeleteMapping("/avatar/{filename}")
    public Result<Void> deleteAvatar(@PathVariable String filename) {
        try {
            Path filePath = Paths.get(uploadPath, filename);
            Files.deleteIfExists(filePath);
            return Result.success(null);
        } catch (IOException e) {
            return Result.error("文件删除失败：" + e.getMessage());
        }
    }
}
