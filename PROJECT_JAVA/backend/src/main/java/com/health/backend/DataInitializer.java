package com.health.backend;

import com.health.backend.model.*;
import com.health.backend.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Component
public class DataInitializer {

    @Bean
    CommandLineRunner initDatabase(
            PatientRepository patientRepo,
            DoctorRepository doctorRepo,
            UserRepository userRepo,
            AppointmentRepository appointmentRepo) {
        return args -> {
            // Initialize Patients
            if (patientRepo.count() == 0) {
                patientRepo.save(new Patient(null, "Nguyễn Văn A", LocalDate.of(1990, 5, 20), 34, "Nam", "0912345678", "Hà Nội", "Viêm họng"));
                patientRepo.save(new Patient(null, "Trần Thị B", LocalDate.of(1985, 10, 15), 39, "Nữ", "0987654321", "TP HCM", "Đau dạ dày"));
                patientRepo.save(new Patient(null, "Lê Văn C", LocalDate.of(1995, 3, 10), 29, "Nam", "0901234567", "Đà Nẵng", "Cảm cúm"));
                System.out.println("✅ Đã khởi tạo dữ liệu Patients!");
            }

            // Initialize Doctors
            if (doctorRepo.count() == 0) {
                doctorRepo.save(new Doctor(null, "BS. Nguyễn Thái Sơn", "Tim mạch", "0931111111", "Trực"));
                doctorRepo.save(new Doctor(null, "BS. Trần Minh Huyền", "Nhi khoa", "0932222222", "Nghỉ"));
                doctorRepo.save(new Doctor(null, "BS. Phạm Văn Đức", "Ngoại khoa", "0933333333", "Trực"));
                doctorRepo.save(new Doctor(null, "BS. Hoàng Thị Hương", "Sản phụ khoa", "0934444444", "Trực"));
                System.out.println("✅ Đã khởi tạo dữ liệu Doctors!");
            }

            // Initialize Users
            if (userRepo.count() == 0) {
                userRepo.save(new User(null, "admin", "123456", "ADMIN"));
                userRepo.save(new User(null, "doctor1", "123456", "DOCTOR"));
                userRepo.save(new User(null, "patient1", "123456", "PATIENT"));
                System.out.println("✅ Đã khởi tạo dữ liệu Users!");
            }

            // Initialize Appointments
            if (appointmentRepo.count() == 0) {
                Patient p1 = patientRepo.findById(1L).orElse(null);
                Doctor d1 = doctorRepo.findById(1L).orElse(null);
                Doctor d2 = doctorRepo.findById(2L).orElse(null);
                
                if (p1 != null && d1 != null) {
                    appointmentRepo.save(new Appointment(null, p1, d1, LocalDateTime.of(2024, 12, 25, 10, 30), "PENDING"));
                    appointmentRepo.save(new Appointment(null, p1, d2, LocalDateTime.of(2024, 12, 26, 14, 0), "CONFIRMED"));
                }
                System.out.println("✅ Đã khởi tạo dữ liệu Appointments!");
            }

            System.out.println("═══════════════════════════════════════════");
            System.out.println("🚀 Backend sẵn sàng! API endpoints:");
            System.out.println("   GET  /api/patients");
            System.out.println("   GET  /api/doctors");
            System.out.println("   GET  /api/appointments");
            System.out.println("   GET  /api/users");
            System.out.println("═══════════════════════════════════════════");
        };
    }
}