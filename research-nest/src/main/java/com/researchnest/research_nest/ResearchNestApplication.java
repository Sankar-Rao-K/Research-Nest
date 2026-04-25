package com.researchnest.research_nest;

import com.researchnest.research_nest.model.User;
import com.researchnest.research_nest.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@RequiredArgsConstructor
public class ResearchNestApplication {

	public static void main(String[] args) {
		SpringApplication.run(ResearchNestApplication.class, args);
	}

	// This runs once on startup — creates admin if not already exists
	@Bean
	CommandLineRunner seedAdmin(UserRepository userRepository, PasswordEncoder passwordEncoder) {
		return args -> {
			if (!userRepository.existsByEmail("admin@researchnest.com")) {
				User admin = User.builder()
						.email("admin@researchnest.com")
						.passwordHash(passwordEncoder.encode("Admin@123"))
						.role(User.Role.ADMIN)
						.isActive(true)
						.build();
				userRepository.save(admin);
				System.out.println("✅ Admin seeded: admin@researchnest.com / Admin@123");
			}
		};
	}
}