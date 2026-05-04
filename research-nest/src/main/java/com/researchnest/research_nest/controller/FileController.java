package com.researchnest.research_nest.controller;

import com.researchnest.research_nest.model.Project;
import com.researchnest.research_nest.repository.ProjectRepository;
import com.researchnest.research_nest.repository.UserRepository;
import com.researchnest.research_nest.model.User;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.*;
import java.util.*;

@RestController
@RequestMapping("/api/files")
@RequiredArgsConstructor
public class FileController {

    @Value("${app.upload.dir}")
    private String uploadDir;

    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    // POST /api/files/upload
    @PostMapping("/upload")
    public ResponseEntity<Map<String, Object>> upload(
            @RequestParam("file") MultipartFile file,
            @RequestParam("projectId") Long projectId,
            @AuthenticationPrincipal String email) throws IOException {

        // Validate file type (SRS FR-FILE-01)
        String originalName = file.getOriginalFilename();
        String ext = originalName != null
                ? originalName.substring(
                originalName.lastIndexOf(".") + 1).toLowerCase()
                : "";

        List<String> allowed = List.of(
                "pdf","docx","xlsx","jpg","jpeg","png","zip");

        if (!allowed.contains(ext)) {
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", "File type not allowed. Allowed: " +
                            String.join(", ", allowed)
            ));
        }

        // Validate file size (SRS FR-FILE-02: max 50MB)
        if (file.getSize() > 50 * 1024 * 1024) {
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", "File size exceeds 50MB limit"
            ));
        }

        // Create upload directory if not exists
        Path uploadPath = Paths.get(uploadDir, String.valueOf(projectId));
        Files.createDirectories(uploadPath);

        // Generate unique filename
        String uniqueName = UUID.randomUUID() + "_" + originalName;
        Path filePath = uploadPath.resolve(uniqueName);
        Files.copy(file.getInputStream(), filePath,
                StandardCopyOption.REPLACE_EXISTING);

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "File uploaded successfully",
                "fileName", originalName,
                "storedName", uniqueName,
                "size", file.getSize(),
                "projectId", projectId
        ));
    }

    // GET /api/files/{projectId} — list files for a project
    @GetMapping("/{projectId}")
    public ResponseEntity<Map<String, Object>> listFiles(
            @PathVariable Long projectId) {

        Path uploadPath = Paths.get(uploadDir, String.valueOf(projectId));
        List<Map<String, Object>> files = new ArrayList<>();

        if (Files.exists(uploadPath)) {
            try {
                Files.list(uploadPath).forEach(p -> {
                    try {
                        files.add(Map.of(
                                "fileName", p.getFileName().toString(),
                                "size", Files.size(p),
                                "path", p.toString()
                        ));
                    } catch (IOException ignored) {}
                });
            } catch (IOException ignored) {}
        }

        return ResponseEntity.ok(Map.of(
                "success", true,
                "projectId", projectId,
                "files", files
        ));
    }

    // GET /api/files/download/{projectId}/{fileName}
    @GetMapping("/download/{projectId}/{fileName}")
    public ResponseEntity<Resource> downloadFile(
            @PathVariable Long projectId,
            @PathVariable String fileName) {

        try {
            Path filePath = Paths.get(uploadDir,
                    String.valueOf(projectId), fileName);
            Resource resource = new UrlResource(
                    filePath.toUri());

            if (!resource.exists()) {
                return ResponseEntity.notFound().build();
            }

            String contentType = "application/octet-stream";
            String originalName = fileName.contains("_")
                    ? fileName.substring(fileName.indexOf("_") + 1)
                    : fileName;

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CONTENT_DISPOSITION,
                            "attachment; filename=\"" + originalName + "\"")
                    .body(resource);

        } catch (MalformedURLException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // DELETE /api/files/{projectId}/{fileName} — Staff only
    @DeleteMapping("/{projectId}/{fileName}")
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<Map<String, Object>> deleteFile(
            @PathVariable Long projectId,
            @PathVariable String fileName) {

        try {
            Path filePath = Paths.get(uploadDir,
                    String.valueOf(projectId), fileName);
            Files.deleteIfExists(filePath);
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "File deleted successfully"
            ));
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body(Map.of(
                    "success", false,
                    "message", "Failed to delete file"
            ));
        }
    }
}