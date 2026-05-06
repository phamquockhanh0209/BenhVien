package com.health.backend.controller;

import com.health.backend.model.Doctor;
import com.health.backend.repository.DoctorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/doctors")
@CrossOrigin(origins = "*")
public class DoctorController {

    @Autowired
    private DoctorRepository doctorRepository;

    // GET all doctors với pagination & sorting
    // /api/doctors?page=0&size=10&sort=name,asc
    @GetMapping
    public ResponseEntity<?> getAllDoctors(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sort,
            @RequestParam(defaultValue = "asc") String direction,
            @RequestParam(required = false) String specialty) {
        
        try {
            Sort.Direction sortDir = Sort.Direction.fromString(direction.toUpperCase());
            Pageable pageable = PageRequest.of(page, size, Sort.by(sortDir, sort));
            
            Page<Doctor> doctors = doctorRepository.findAll(pageable);
            
            // Filter by specialty nếu có
            if (specialty != null && !specialty.isEmpty()) {
                List<Doctor> filtered = doctors.getContent().stream()
                    .filter(d -> d.getSpecialty().toLowerCase().contains(specialty.toLowerCase()))
                    .toList();
                return ResponseEntity.ok(filtered);
            }
            
            return ResponseEntity.ok(doctors);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi: " + e.getMessage());
        }
    }

    // GET doctor by ID
    @GetMapping("/{id}")
    public ResponseEntity<?> getDoctorById(@PathVariable Long id) {
        Optional<Doctor> doctor = doctorRepository.findById(id);
        if (doctor.isPresent()) {
            return ResponseEntity.ok(doctor.get());
        }
        return ResponseEntity.notFound().build();
    }

    // POST - Create new doctor
    @PostMapping
    public ResponseEntity<?> createDoctor(@RequestBody Doctor doctor) {
        try {
            if (doctor.getName() == null || doctor.getName().isEmpty()) {
                return ResponseEntity.badRequest().body("Tên bác sĩ không được để trống!");
            }
            Doctor savedDoctor = doctorRepository.save(doctor);
            return ResponseEntity.ok(savedDoctor);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi tạo bác sĩ: " + e.getMessage());
        }
    }

    // PUT - Update doctor
    @PutMapping("/{id}")
    public ResponseEntity<?> updateDoctor(@PathVariable Long id, @RequestBody Doctor doctorDetails) {
        try {
            Optional<Doctor> existingDoctor = doctorRepository.findById(id);
            if (existingDoctor.isPresent()) {
                Doctor doctor = existingDoctor.get();
                if (doctorDetails.getName() != null) doctor.setName(doctorDetails.getName());
                if (doctorDetails.getSpecialty() != null) doctor.setSpecialty(doctorDetails.getSpecialty());
                if (doctorDetails.getPhone() != null) doctor.setPhone(doctorDetails.getPhone());
                
                Doctor updated = doctorRepository.save(doctor);
                return ResponseEntity.ok(updated);
            }
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi cập nhật: " + e.getMessage());
        }
    }

    // DELETE doctor
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteDoctor(@PathVariable Long id) {
        try {
            if (doctorRepository.existsById(id)) {
                doctorRepository.deleteById(id);
                return ResponseEntity.ok("Xóa bác sĩ thành công!");
            }
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi xóa: " + e.getMessage());
        }
    }
}
