package com.priyanshu.hospitalmanagement.entity;

import com.priyanshu.hospitalmanagement.entity.Appointment;
import com.priyanshu.hospitalmanagement.entity.Doctor;
import com.priyanshu.hospitalmanagement.entity.Patient;
import com.priyanshu.hospitalmanagement.entity.Prescription;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@Table(name = "medical_records")
public class MedicalRecord {

   @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // ✅ Doctor writes this
    private String diagnosis;
    private String notes;

    private String symptoms;
    private String testsRecommended;
    private String treatmentPlan;

    // Vitals (Objective)
    private String bloodPressure;
    private Integer heartRate;
    private Double temperature;
    private Integer spo2;
    private Double weight;

    private LocalDateTime visitDate;
    private java.time.LocalDate followUpDate;

    // ✅ Auto-filled
    @ManyToOne
    private Patient patient;

    @ManyToOne
    private Doctor doctor;

    @OneToOne
    @JoinColumn(name = "appointment_id")
    private Appointment appointment;

 @OneToOne
 @JoinColumn(name = "prescription_id", nullable = true)
 private Prescription prescription;
}