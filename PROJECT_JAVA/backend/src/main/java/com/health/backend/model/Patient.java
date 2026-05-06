package com.health.backend.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "patients")
@Data // Tạo Getter, Setter, toString
@NoArgsConstructor 
@AllArgsConstructor 
public class Patient {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(columnDefinition = "NVARCHAR(200)")
    private String name;
    private LocalDate dob;
    private Integer age;
    @Column(length = 20)
    private String gender;
    @Column(length = 30)
    private String phone;
    @Column(columnDefinition = "NVARCHAR(500)")
    private String address;
    @Column(columnDefinition = "NVARCHAR(500)")
    private String diagnosis;
}