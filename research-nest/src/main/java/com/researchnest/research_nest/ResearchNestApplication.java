package com.researchnest.research_nest;

import com.researchnest.research_nest.model.Admin;
import com.researchnest.research_nest.model.User;
import com.researchnest.research_nest.repository.AdminRepository;
import com.researchnest.research_nest.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootApplication
@RequiredArgsConstructor
public class ResearchNestApplication {

	public static void main(String[] args) {
		SpringApplication.run(ResearchNestApplication.class, args);
	}

	@Bean
	CommandLineRunner seedAdmin(UserRepository userRepository,
								AdminRepository adminRepository,
								PasswordEncoder passwordEncoder) {
		return args -> {
			if (!userRepository.existsByEmail(
					"admin@researchnest.com")) {
				User admin = User.builder()
						.email("admin@researchnest.com")
						.passwordHash(passwordEncoder.encode(
								"Admin@123"))
						.role(User.Role.ADMIN)
						.isActive(true)
						.build();
				userRepository.save(admin);

				Admin adminProfile = Admin.builder()
						.user(admin)
						.fullName("System Administrator")
						.phone("0000000000")
						.build();
				adminRepository.save(adminProfile);

				System.out.println(
						"✅ Admin seeded: " +
								"admin@researchnest.com / Admin@123");
			}
		};
	}
}