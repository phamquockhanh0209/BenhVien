package com.health.backend.controller;

import com.health.backend.model.Appointment;
import com.health.backend.model.Patient;
import com.health.backend.model.Doctor;
import com.health.backend.repository.AppointmentRepository;
import com.health.backend.repository.PatientRepository;
import com.health.backend.repository.DoctorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Optional;

@RestController
@RequestMapping("/api/appointments")
@CrossOrigin(origins = "*")
public class AppointmentController {

    @Autowired
    private AppointmentRepository appointmentRepository;
    
    @Autowired
    private PatientRepository patientRepository;
    
    @Autowired
    private DoctorRepository doctorRepository;

    // GET all appointments với pagination & sorting
    // /api/appointments?page=0&size=10&sort=dateTime,desc&status=PENDING
    @GetMapping
    public ResponseEntity<?> getAllAppointments(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "dateTime") String sort,
            @RequestParam(defaultValue = "desc") String direction,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long patientId,
            @RequestParam(required = false) Long doctorId) {
        
        try {
            Sort.Direction sortDir = Sort.Direction.fromString(direction.toUpperCase());
            Pageable pageable = PageRequest.of(page, size, Sort.by(sortDir, sort));
            
            Page<Appointment> appointments = appointmentRepository.findAll(pageable);
            
            // Filter by status, patientId, doctorId nếu có
            var filtered = appointments.getContent().stream()
                .filter(a -> status == null || a.getStatus().equalsIgnoreCase(status))
                .filter(a -> patientId == null || a.getPatient().getId().equals(patientId))
                .filter(a -> doctorId == null || a.getDoctor().getId().equals(doctorId))
                .toList();
            
            return ResponseEntity.ok(filtered);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi: " + e.getMessage());
        }
    }

    // GET appointment by ID
    @GetMapping("/{id}")
    public ResponseEntity<?> getAppointmentById(@PathVariable Long id) {
        Optional<Appointment> appointment = appointmentRepository.findById(id);
        if (appointment.isPresent()) {
            return ResponseEntity.ok(appointment.get());
        }
        return ResponseEntity.notFound().build();
    }

    // POST - Create new appointment
    // Request body: { "patientId": 1, "doctorId": 2, "dateTime": "2024-12-25T10:00:00", "status": "PENDING" }
    @PostMapping
    public ResponseEntity<?> createAppointment(@RequestBody CreateAppointmentRequest request) {
        try {
            // Validation
            if (request.getPatientId() == null || request.getDoctorId() == null) {
                return ResponseEntity.badRequest().body("Patient ID và Doctor ID không được để trống!");
            }
            
            Optional<Patient> patient = patientRepository.findById(request.getPatientId());
            Optional<Doctor> doctor = doctorRepository.findById(request.getDoctorId());
            
            if (patient.isEmpty() || doctor.isEmpty()) {
                return ResponseEntity.badRequest().body("Bệnh nhân hoặc bác sĩ không tồn tại!");
            }
            
            Appointment appointment = new Appointment();
            appointment.setPatient(patient.get());
            appointment.setDoctor(doctor.get());
            appointment.setDateTime(request.getDateTime());
            appointment.setStatus(request.getStatus() != null ? request.getStatus() : "PENDING");
            
            Appointment saved = appointmentRepository.save(appointment);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi tạo cuộc hẹn: " + e.getMessage());
        }
    }

    // PUT - Update appointment
    @PutMapping("/{id}")
    public ResponseEntity<?> updateAppointment(@PathVariable Long id, @RequestBody UpdateAppointmentRequest request) {
        try {
            Optional<Appointment> existing = appointmentRepository.findById(id);
            if (existing.isPresent()) {
                Appointment appointment = existing.get();
                
                if (request.getDateTime() != null) {
                    appointment.setDateTime(request.getDateTime());
                }
                if (request.getStatus() != null) {
                    appointment.setStatus(request.getStatus());
                }
                
                Appointment updated = appointmentRepository.save(appointment);
                return ResponseEntity.ok(updated);
            }
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi cập nhật: " + e.getMessage());
        }
    }

    // DELETE appointment
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteAppointment(@PathVariable Long id) {
        try {
            if (appointmentRepository.existsById(id)) {
                appointmentRepository.deleteById(id);
                return ResponseEntity.ok("Xóa cuộc hẹn thành công!");
            }
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi xóa: " + e.getMessage());
        }
    }

    // Inner classes for request bodies
    public static class CreateAppointmentRequest {
        private Long patientId;
        private Long doctorId;
        private LocalDateTime dateTime;
        private String status;

        // Getters & Setters
        public Long getPatientId() { return patientId; }
        public void setPatientId(Long patientId) { this.patientId = patientId; }

        public Long getDoctorId() { return doctorId; }
        public void setDoctorId(Long doctorId) { this.doctorId = doctorId; }

        public LocalDateTime getDateTime() { return dateTime; }
        public void setDateTime(LocalDateTime dateTime) { this.dateTime = dateTime; }

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }

    public static class UpdateAppointmentRequest {
        private LocalDateTime dateTime;
        private String status;

        // Getters & Setters
        public LocalDateTime getDateTime() { return dateTime; }
        public void setDateTime(LocalDateTime dateTime) { this.dateTime = dateTime; }

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }
}
