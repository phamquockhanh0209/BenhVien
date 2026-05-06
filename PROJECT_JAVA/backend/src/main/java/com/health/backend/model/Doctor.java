package com.health.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Entity
@Table(name = "doctors")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Doctor {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(columnDefinition = "NVARCHAR(200)")
    private String name;
    @Column(columnDefinition = "NVARCHAR(150)")
    private String specialty;
    @Column(length = 30)
    private String phone;
    @Column(length = 50)
    private String status;
}
