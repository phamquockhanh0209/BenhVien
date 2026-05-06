package com.health.backend.controller;

import com.health.backend.model.Patient;
import com.health.backend.repository.PatientRepository;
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
@RequestMapping("/api/patients")
@CrossOrigin(origins = "*")
public class PatientController {

    @Autowired
    private PatientRepository patientRepository;

    // GET all patients với pagination & sorting
    // /api/patients?page=0&size=10&sort=name,asc&gender=Nam
    @GetMapping
    public ResponseEntity<?> getAllPatients(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sort,
            @RequestParam(defaultValue = "asc") String direction,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String gender) {
        
        try {
            Sort.Direction sortDir = Sort.Direction.fromString(direction.toUpperCase());
            Pageable pageable = PageRequest.of(page, size, Sort.by(sortDir, sort));
            
            Page<Patient> patients = patientRepository.findAll(pageable);
            
            // Filter by name and/or gender nếu có
            List<Patient> filtered = patients.getContent().stream()
                .filter(p -> name == null || p.getName().toLowerCase().contains(name.toLowerCase()))
                .filter(p -> gender == null || p.getGender().equalsIgnoreCase(gender))
                .toList();
            
            return ResponseEntity.ok(filtered);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi: " + e.getMessage());
        }
    }

    // GET patient by ID
    @GetMapping("/{id}")
    public ResponseEntity<?> getPatientById(@PathVariable Long id) {
        Optional<Patient> patient = patientRepository.findById(id);
        if (patient.isPresent()) {
            return ResponseEntity.ok(patient.get());
        }
        return ResponseEntity.notFound().build();
    }

    // POST - Create new patient
    @PostMapping
    public ResponseEntity<?> createPatient(@RequestBody Patient patient) {
        try {
            if (patient.getName() == null || patient.getName().isEmpty()) {
                return ResponseEntity.badRequest().body("Tên bệnh nhân không được để trống!");
            }
            Patient savedPatient = patientRepository.save(patient);
            return ResponseEntity.ok(savedPatient);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi tạo bệnh nhân: " + e.getMessage());
        }
    }

    // PUT - Update patient
    @PutMapping("/{id}")
    public ResponseEntity<?> updatePatient(@PathVariable Long id, @RequestBody Patient patientDetails) {
        try {
            Optional<Patient> existingPatient = patientRepository.findById(id);
            if (existingPatient.isPresent()) {
                Patient patient = existingPatient.get();
                if (patientDetails.getName() != null) patient.setName(patientDetails.getName());
                if (patientDetails.getDob() != null) patient.setDob(patientDetails.getDob());
                if (patientDetails.getAge() != null) patient.setAge(patientDetails.getAge());
                if (patientDetails.getGender() != null) patient.setGender(patientDetails.getGender());
                if (patientDetails.getPhone() != null) patient.setPhone(patientDetails.getPhone());
                if (patientDetails.getAddress() != null) patient.setAddress(patientDetails.getAddress());
                if (patientDetails.getDiagnosis() != null) patient.setDiagnosis(patientDetails.getDiagnosis());
                
                Patient updated = patientRepository.save(patient);
                return ResponseEntity.ok(updated);
            }
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi cập nhật: " + e.getMessage());
        }
    }

    // DELETE patient
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePatient(@PathVariable Long id) {
        try {
            if (patientRepository.existsById(id)) {
                patientRepository.deleteById(id);
                return ResponseEntity.ok("Xóa bệnh nhân thành công!");
            }
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi xóa: " + e.getMessage());
        }
    }
}
