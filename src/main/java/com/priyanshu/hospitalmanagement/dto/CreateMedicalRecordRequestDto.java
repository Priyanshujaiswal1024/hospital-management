package com.priyanshu.hospitalmanagement.dto;

import lombok.Data;

import java.time.LocalDate;


@Data
public class CreateMedicalRecordRequestDto {
    private Long appointmentId;      // required
    private Long prescriptionId;


    private String symptoms;      // optional
    private String diagnosis;     // ✅ main
    private String treatmentPlan; // ✅ renamed (better)

    private String testsRecommended; // optional
    private String notes;            // ✅ main

    // Vitals (Objective)
    private String bloodPressure;
    private Integer heartRate;
    private Double temperature;
    private Integer spo2;
    private Double weight;

    private LocalDate followUpDate;  // optional
}