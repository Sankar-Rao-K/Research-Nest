package com.researchnest.research_nest.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Component
public class JwtService {

    // This reads jwt.secret from application.properties
    @Value("${jwt.secret}")
    private String secretKey;

    // This reads jwt.expiration from application.properties (86400000 = 24 hours in ms)
    @Value("${jwt.expiration}")
    private long expiration;

    // Converts the secret string into a cryptographic key
    private SecretKey getSigningKey() {
        return Keys.hmacShaKeyFor(secretKey.getBytes(StandardCharsets.UTF_8));
    }

    // Generates a JWT token for a given email and role
    public String generateToken(String email, String role) {
        return Jwts.builder()
                .subject(email)               // who this token belongs to
                .claim("role", role)          // their role (ADMIN/STAFF/STUDENT)
                .issuedAt(new Date())         // when it was created
                .expiration(new Date(System.currentTimeMillis() + expiration)) // when it expires
                .signWith(getSigningKey())    // sign it with our secret
                .compact();
    }

    // Extracts the email from a token
    public String extractEmail(String token) {
        return extractClaims(token).getSubject();
    }

    // Extracts the role from a token
    public String extractRole(String token) {
        return extractClaims(token).get("role", String.class);
    }

    // Checks if token is expired
    public boolean isTokenValid(String token) {
        try {
            return !extractClaims(token).getExpiration().before(new Date());
        } catch (Exception e) {
            return false;
        }
    }

    // Parses and returns all claims from a token
    private Claims extractClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}