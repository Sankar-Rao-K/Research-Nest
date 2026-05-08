package com.researchnest.research_nest.controller;

import com.researchnest.research_nest.repository.ProjectRepository;
import com.researchnest.research_nest.repository.UserRepository;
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
import java.net.URLConnection;
import java.nio.file.*;
import java.nio.file.attribute.BasicFileAttributes;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.*;

@RestController
@RequestMapping("/api/files")
@RequiredArgsConstructor
public class FileController {

    @Value("${app.upload.dir:uploads}")
    private String uploadDir;

    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    private static final DateTimeFormatter ISO =
            DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss")
                    .withZone(ZoneId.systemDefault());

    // ── Resolve base dir safely ───────────────────────────────────────
    private Path base(Long projectId) throws IOException {
        Path b = Paths.get(uploadDir).isAbsolute()
                ? Paths.get(uploadDir)
                : Paths.get(System.getProperty("user.home"), "research_nest_uploads");
        Path t = b.resolve(String.valueOf(projectId)).normalize();
        if (!t.startsWith(b.normalize())) throw new SecurityException("Invalid path");
        Files.createDirectories(t);
        return t;
    }

    // ── POST /api/files/upload ────────────────────────────────────────
    @PostMapping("/upload")
    public ResponseEntity<Map<String, Object>> upload(
            @RequestParam("file")          MultipartFile file,
            @RequestParam("projectId")     Long projectId,
            @RequestParam(value = "folder",         defaultValue = "root") String folder,
            @RequestParam(value = "commitMessage",  defaultValue = "")     String commitMessage,
            @AuthenticationPrincipal String email) {

        if (file == null || file.isEmpty())
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Empty file"));

        if (file.getSize() > 50L * 1024 * 1024)
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Exceeds 50 MB limit"));

        // Sanitise folder name — only alphanumeric, dash, underscore, space
        String safeFolder = folder.isBlank() ? "root"
                : folder.replaceAll("[^a-zA-Z0-9_\\- ]", "").trim();
        if (safeFolder.isEmpty()) safeFolder = "root";

        String originalName = Optional.ofNullable(file.getOriginalFilename())
                .map(n -> Paths.get(n).getFileName().toString())
                .filter(n -> !n.isBlank()).orElse("file");

        try {
            Path projectBase = base(projectId);
            Path folderPath  = projectBase.resolve(safeFolder).normalize();
            if (!folderPath.startsWith(projectBase)) throw new SecurityException("Bad folder");
            Files.createDirectories(folderPath);

            String storedName = UUID.randomUUID() + "_" + originalName;
            Path   dest       = folderPath.resolve(storedName);
            Files.copy(file.getInputStream(), dest, StandardCopyOption.REPLACE_EXISTING);

            // Write metadata sidecar: storedName.meta
            String uploadedAt = ISO.format(Instant.now());
            String uploaderName = userRepository.findByEmail(email)
                    .map(u -> {
                        // try to get full name from profile tables – fallback to email
                        return email;
                    }).orElse(email);

            String meta = "displayName=" + originalName + "\n"
                    + "folder=" + safeFolder + "\n"
                    + "commitMessage=" + commitMessage.replace("\n", " ") + "\n"
                    + "uploadedBy=" + uploaderName + "\n"
                    + "uploadedAt=" + uploadedAt + "\n"
                    + "size=" + file.getSize() + "\n";
            Files.writeString(folderPath.resolve(storedName + ".meta"), meta);

            return ResponseEntity.ok(Map.of(
                    "success",       true,
                    "message",       "Uploaded successfully",
                    "fileName",      storedName,
                    "displayName",   originalName,
                    "folder",        safeFolder,
                    "commitMessage", commitMessage,
                    "uploadedBy",    uploaderName,
                    "uploadedAt",    uploadedAt,
                    "size",          file.getSize()
            ));
        } catch (IOException e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("success", false, "message", "Save failed: " + e.getMessage()));
        }
    }

    // ── GET /api/files/{projectId} — list ALL files across all folders ─
    @GetMapping("/{projectId}")
    public ResponseEntity<Map<String, Object>> listFiles(@PathVariable Long projectId) {
        List<Map<String, Object>> files = new ArrayList<>();
        try {
            Path projectBase = base(projectId);
            // Walk all subdirectories (folders) and root
            Files.walkFileTree(projectBase, new SimpleFileVisitor<>() {
                @Override
                public FileVisitResult visitFile(Path p, BasicFileAttributes attrs) {
                    String name = p.getFileName().toString();
                    if (name.endsWith(".meta")) return FileVisitResult.CONTINUE; // skip sidecars
                    // folder = relative path from projectBase to parent
                    String folderName = projectBase.relativize(p.getParent()).toString();
                    if (folderName.isEmpty()) folderName = "root";

                    // Read sidecar .meta if present
                    Path metaPath = p.resolveSibling(name + ".meta");
                    Map<String, String> meta = new HashMap<>();
                    if (Files.exists(metaPath)) {
                        try {
                            Files.readAllLines(metaPath).forEach(line -> {
                                int eq = line.indexOf('=');
                                if (eq > 0) meta.put(line.substring(0, eq), line.substring(eq + 1));
                            });
                        } catch (IOException ignored) {}
                    }

                    String displayName   = meta.getOrDefault("displayName",
                            name.contains("_") ? name.substring(name.indexOf("_") + 1) : name);
                    String commitMessage = meta.getOrDefault("commitMessage", "");
                    String uploadedBy    = meta.getOrDefault("uploadedBy", "Unknown");
                    String uploadedAt    = meta.getOrDefault("uploadedAt", "");
                    long   size;
                    try { size = attrs.size(); } catch (Exception ex) { size = 0; }

                    files.add(Map.of(
                            "fileName",      name,
                            "displayName",   displayName,
                            "folder",        folderName,
                            "commitMessage", commitMessage,
                            "uploadedBy",    uploadedBy,
                            "uploadedAt",    uploadedAt,
                            "size",          size
                    ));
                    return FileVisitResult.CONTINUE;
                }
            });
        } catch (IOException e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("success", false, "message", "List failed: " + e.getMessage()));
        }

        return ResponseEntity.ok(Map.of("success", true, "projectId", projectId, "files", files));
    }

    // ── GET /api/files/download/{projectId}/{fileName} ────────────────
    // Searches all subdirectories for the stored fileName
    @GetMapping("/download/{projectId}/{fileName}")
    public ResponseEntity<Resource> downloadFile(
            @PathVariable Long projectId,
            @PathVariable String fileName) {
        try {
            Path projectBase = base(projectId);
            // Search the file in all folders
            Path[] found = {null};
            Files.walkFileTree(projectBase, new SimpleFileVisitor<>() {
                @Override
                public FileVisitResult visitFile(Path p, BasicFileAttributes a) {
                    if (p.getFileName().toString().equals(fileName)) {
                        found[0] = p;
                        return FileVisitResult.TERMINATE;
                    }
                    return FileVisitResult.CONTINUE;
                }
            });

            if (found[0] == null) return ResponseEntity.notFound().build();

            Path filePath = found[0].normalize();
            if (!filePath.startsWith(projectBase.normalize()))
                return ResponseEntity.badRequest().build();

            Resource resource = new UrlResource(filePath.toUri());
            if (!resource.exists() || !resource.isReadable())
                return ResponseEntity.notFound().build();

            // Read display name from meta
            Path metaPath = filePath.resolveSibling(fileName + ".meta");
            String displayName = fileName.contains("_")
                    ? fileName.substring(fileName.indexOf("_") + 1) : fileName;
            if (Files.exists(metaPath)) {
                try {
                    for (String line : Files.readAllLines(metaPath)) {
                        if (line.startsWith("displayName=")) {
                            displayName = line.substring("displayName=".length());
                            break;
                        }
                    }
                } catch (IOException ignored) {}
            }

            String contentType = URLConnection.guessContentTypeFromName(displayName);
            if (contentType == null) contentType = "application/octet-stream";

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CONTENT_DISPOSITION,
                            "attachment; filename=\"" + displayName + "\"")
                    .body(resource);

        } catch (IOException e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    // ── DELETE /api/files/{projectId}/{fileName} — Staff/Admin only ───
    @DeleteMapping("/{projectId}/{fileName}")
    @PreAuthorize("hasAnyRole('STAFF','ADMIN')")
    public ResponseEntity<Map<String, Object>> deleteFile(
            @PathVariable Long projectId,
            @PathVariable String fileName) {
        try {
            Path projectBase = base(projectId);
            // Search all folders
            Path[] found = {null};
            Files.walkFileTree(projectBase, new SimpleFileVisitor<>() {
                @Override
                public FileVisitResult visitFile(Path p, BasicFileAttributes a) {
                    if (p.getFileName().toString().equals(fileName)) {
                        found[0] = p;
                        return FileVisitResult.TERMINATE;
                    }
                    return FileVisitResult.CONTINUE;
                }
            });

            if (found[0] == null)
                return ResponseEntity.ok(Map.of("success", false, "message", "File not found"));

            Files.deleteIfExists(found[0]);
            Files.deleteIfExists(found[0].resolveSibling(fileName + ".meta")); // delete sidecar too
            return ResponseEntity.ok(Map.of("success", true, "message", "Deleted"));

        } catch (IOException e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("success", false, "message", "Delete failed: " + e.getMessage()));
        }
    }
}