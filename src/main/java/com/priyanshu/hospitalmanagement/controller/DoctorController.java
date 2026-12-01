package com.priyanshu.hospitalmanagement.controller;

import com.priyanshu.hospitalmanagement.dto.*;
import com.priyanshu.hospitalmanagement.entity.UserPrincipal;
import com.priyanshu.hospitalmanagement.service.AppointmentService;
import com.priyanshu.hospitalmanagement.service.DoctorService;
import com.priyanshu.hospitalmanagement.service.MedicalRecordService;
import com.priyanshu.hospitalmanagement.service.PrescriptionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/doctors")
@RequiredArgsConstructor
public class DoctorController {

    private final AppointmentService appointmentService;
    private  final DoctorService doctorService;
    private final MedicalRecordService medicalRecordService;
    private final PrescriptionService prescriptionService;

    @GetMapping("/appointments")
    public ResponseEntity<List<AppointmentResponseDto>> getAllAppointmentsOfDoctor() {
        UserPrincipal userPrincipal = (UserPrincipal) SecurityContextHolder
                .getContext().getAuthentication().getPrincipal();
        return ResponseEntity.ok(
                appointmentService.getAllAppointmentsOfDoctor(userPrincipal.getId()));
    }

    @PatchMapping("/appointments/{appointmentId}/reassign")
    public ResponseEntity<AppointmentResponseDto> reAssignAppointment(
            @PathVariable Long appointmentId,
            @RequestParam Long doctorId) {
        return ResponseEntity.ok(
                appointmentService.reAssignAppointmentToAnotherDoctor(
                        appointmentId, doctorId));
    }
    @PostMapping("/availability")
    public ResponseEntity<String> addDoctorAvailability(
            @RequestBody DoctorAvailabilityRequestDto dto) {
        UserPrincipal userPrincipal =
                (UserPrincipal) SecurityContextHolder
                        .getContext()
                        .getAuthentication()
                        .getPrincipal();
        doctorService.addDoctorAvailability(userPrincipal.getId(), dto);

        return ResponseEntity.ok("Doctor availability added successfully");
    }

    @DeleteMapping("/availability")
    public ResponseEntity<String> removeDoctorAvailability(
            @RequestParam java.time.LocalDate date) {
        UserPrincipal userPrincipal =
                (UserPrincipal) SecurityContextHolder
                        .getContext()
                        .getAuthentication()
                        .getPrincipal();
        doctorService.removeDoctorAvailability(userPrincipal.getId(), date);
        return ResponseEntity.ok("Doctor availability removed for " + date);
    }
    /*
 -----------------------------------------
 Get Upcoming Appointments — DOCTOR
 -----------------------------------------
 */
    @GetMapping("/appointments/upcoming")
    public ResponseEntity<List<AppointmentResponseDto>> getUpcomingAppointments() {

        UserPrincipal userPrincipal =
                (UserPrincipal) SecurityContextHolder
                        .getContext()
                        .getAuthentication()
                        .getPrincipal();

        return ResponseEntity.ok(
                appointmentService.getUpcomingAppointmentsForDoctor(
                        userPrincipal.getId()
                )
        );
    }
    // ✅ Doctor confirms appointment (same-day only) & sends confirmation email
    @PatchMapping("/appointments/{appointmentId}/confirm")
    public ResponseEntity<AppointmentResponseDto> confirmAppointment(
            @PathVariable Long appointmentId) {
        UserPrincipal userPrincipal =
                (UserPrincipal) SecurityContextHolder
                        .getContext()
                        .getAuthentication()
                        .getPrincipal();
        return ResponseEntity.ok(
                appointmentService.confirmAppointment(appointmentId, userPrincipal.getId()));
    }

    // ✅ Doctor manually mark appointment as completed
    @PatchMapping("/appointments/{appointmentId}/complete")
    public ResponseEntity<AppointmentResponseDto> markCompleted(
            @PathVariable Long appointmentId) {
        return ResponseEntity.ok(
                appointmentService.markAppointmentCompleted(appointmentId));
    }

    // ✅ Get all prescriptions doctor ne di hain
    @GetMapping("/prescriptions")
    public ResponseEntity<List<PrescriptionResponseDto>> getMyPrescriptions() {
        UserPrincipal userPrincipal =
                (UserPrincipal) SecurityContextHolder
                        .getContext().getAuthentication().getPrincipal();
        return ResponseEntity.ok(
                prescriptionService.getPrescriptionsForDoctor(userPrincipal.getId()));
    }

    // ✅ Get all medical records doctor ne add kiye hain
    @GetMapping("/medical-records")
    public ResponseEntity<List<MedicalRecordResponseDto>> getMyMedicalRecords() {
        UserPrincipal userPrincipal =
                (UserPrincipal) SecurityContextHolder
                        .getContext().getAuthentication().getPrincipal();
        return ResponseEntity.ok(
                medicalRecordService.getMedicalRecordsForDoctor(userPrincipal.getId()));
    }
    @PostMapping("/appointments/{appointmentId}/prescription")
    public void addPrescription(
            @PathVariable Long appointmentId,
            @RequestBody CreatePrescriptionRequestDto dto) {

        appointmentService.addPrescription(appointmentId, dto);
    }
    // GET — apna profile dekho
    @GetMapping("/profile")
    public ResponseEntity<DoctorResponseDto> getMyProfile() {
        UserPrincipal userPrincipal =
                (UserPrincipal) SecurityContextHolder
                        .getContext()
                        .getAuthentication()
                        .getPrincipal();
        return ResponseEntity.ok(
                doctorService.getDoctorById(userPrincipal.getId()));
    }

    // PATCH — sirf phoneNumber aur bio edit kar sakte hain
    @PatchMapping("/profile")
    public ResponseEntity<DoctorResponseDto> updateMyProfile(
            @RequestBody UpdateDoctorProfileRequestDto dto) {
        UserPrincipal userPrincipal =
                (UserPrincipal) SecurityContextHolder
                        .getContext()
                        .getAuthentication()
                        .getPrincipal();
        return ResponseEntity.ok(
                doctorService.updateDoctorProfile(userPrincipal.getId(), dto));
    }
}
//```
//
//        ---
//
//        ## Postman Test Order:
//        ```
//        1. POST /api/v1/auth/signup       → create patient
//2. POST /api/v1/auth/login        → get JWT token
//3. POST /api/v1/patients/appointments  → book appointment (with Bearer token)
//4. GET  /api/v1/patients/appointments  → view appointments
//5. GET  /api/v1/patients/profile       → view profile