package com.priyanshu.hospitalmanagement.service;

import com.priyanshu.hospitalmanagement.entity.PrescriptionMedicine;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Slf4j                  // FIX: was missing — caused log.info/log.error to not compile
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;

    private static final DateTimeFormatter DATE_FMT =
            DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm a");

    // ─────────────────────────────────────────────────────────────────────────
    // 1. OTP EMAIL
    // ─────────────────────────────────────────────────────────────────────────
    public void sendOtp(String toEmail, String otp) {
        log.info("🔐 Generated OTP for [{}]: {}", toEmail, otp);
        Context context = new Context();
        context.setVariable("otp", otp);

        sendHtmlEmail(
                toEmail,
                "Verify Your Email — Priyansh Care Hospital",
                "otp-email",
                context
        );
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 2. APPOINTMENT BOOKED
    // ─────────────────────────────────────────────────────────────────────────
    public void sendAppointmentBooked(String toEmail, String patientName,
                                      String doctorName, LocalDateTime appointmentTime,
                                      String reason) {
        Context context = new Context();
        context.setVariable("patientName", patientName);
        context.setVariable("doctorName", doctorName);
        context.setVariable("appointmentTime", appointmentTime.format(DATE_FMT));
        context.setVariable("reason", reason);
        sendHtmlEmail(
                toEmail,
                "Appointment Confirmed — Priyansh Hospital",
                "appointment-booked",
                context
        );
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 3. APPOINTMENT CANCELLED
    // ─────────────────────────────────────────────────────────────────────────
    public void sendAppointmentCancelled(String toEmail, String patientName,
                                         LocalDateTime appointmentTime) {
        Context context = new Context();
        context.setVariable("patientName", patientName);
        context.setVariable("appointmentTime", appointmentTime.format(DATE_FMT));
        sendHtmlEmail(
                toEmail,
                "Appointment Cancelled — Priyansh Hospital",
                "appointment-cancelled",
                context
        );
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 4. BILL GENERATED
    // ─────────────────────────────────────────────────────────────────────────
    public void sendBillGenerated(String toEmail, String patientName,
                                  double consultationFee, double gstAmount,
                                  double totalAmount, Long billId) {
        Context context = new Context();
        context.setVariable("patientName", patientName);
        context.setVariable("consultationFee", String.format("%.2f", consultationFee));
        context.setVariable("gstAmount", String.format("%.2f", gstAmount));
        context.setVariable("totalAmount", String.format("%.2f", totalAmount));
        context.setVariable("billId", String.format("INV-%05d", billId));
        sendHtmlEmail(
                toEmail,
                "Invoice Generated — Priyansh Care Hospital",
                "bill-generated",
                context
        );
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 5. PAYMENT CONFIRMED
    // ─────────────────────────────────────────────────────────────────────────
    public void sendPaymentConfirmation(String toEmail, String patientName,
                                        double totalAmount, Long billId,
                                        LocalDateTime paidAt) {
        Context context = new Context();
        context.setVariable("patientName", patientName);
        context.setVariable("totalAmount", String.format("%.2f", totalAmount));
        context.setVariable("billId", String.format("INV-%05d", billId));
        context.setVariable("paidAt", paidAt.format(DATE_FMT));
        sendHtmlEmail(
                toEmail,
                "Payment Received — Priyansh Care Hospital",
                "payment-confirmed",
                context
        );
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 6. PRESCRIPTION ADDED
    // ─────────────────────────────────────────────────────────────────────────
    public void sendPrescriptionAdded(String toEmail, String patientName,
                                      String doctorName, String diagnosis,
                                      List<PrescriptionMedicine> medicines) {
        Context context = new Context();
        context.setVariable("patientName", patientName);
        context.setVariable("doctorName", doctorName);
        context.setVariable("diagnosis", diagnosis);
        context.setVariable("medicines", medicines);
        sendHtmlEmail(
                toEmail,
                "Your Prescription — Priyansh Care Hospital",
                "prescription-added",
                context
        );
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 7. DOCTOR WELCOME EMAIL
    // Triggered: when admin onboards a new doctor
    // ─────────────────────────────────────────────────────────────────────────
    public void sendDoctorWelcome(String toEmail, String doctorName,
                                  String tempPassword) {
        Context context = new Context();
        context.setVariable("doctorName", doctorName);
        context.setVariable("email", toEmail);
        context.setVariable("tempPassword", tempPassword);
        sendHtmlEmail(
                toEmail,
                "Welcome to Priyansh Care Hospital — Your Account Details",
                "welcome",
                context
        );
    }   // FIX: this method was OUTSIDE the class before due to extra } above it

    // ─────────────────────────────────────────────────────────────────────────
    // PRIVATE HELPER — all emails go through here
    // ─────────────────────────────────────────────────────────────────────────
    private void sendHtmlEmail(String toEmail, String subject,
                               String templateName, Context context) {
        try {
            String html = templateEngine.process(templateName, context);

            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom("priyanshjais123@gmail.com");
            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setText(html, true);

            mailSender.send(message);
            log.info("Email '{}' sent to {}", subject, toEmail);

        } catch (Exception e) {
            log.error("Failed to send email '{}' to {}: {}", subject, toEmail, e.getMessage());
            // Do not re-throw exception so signup and appointment operations continue gracefully even if SMTP times out
        }
    }

    // 8. DOCTOR — NEW APPOINTMENT NOTIFICATION
// Triggered: when a patient books an appointment with this doctor
// ─────────────────────────────────────────────────────────────────────────
    public void sendDoctorNewAppointment(String toEmail, String doctorName,
                                         String patientName, LocalDateTime appointmentTime,
                                         String reason, Long appointmentId) {
        Context context = new Context();
        context.setVariable("doctorName", doctorName);
        context.setVariable("patientName", patientName);
        context.setVariable("appointmentTime", appointmentTime.format(DATE_FMT));
        context.setVariable("reason", reason);
        context.setVariable("appointmentId", appointmentId);
        sendHtmlEmail(
                toEmail,
                "New Appointment Booked — Priyansh Care Hospital",
                "doctor-new-appointment",
                context
        );
    }

    // ─────────────────────────────────────────────────────────────────────────
// 9. DOCTOR — APPOINTMENT REASSIGNED TO YOU
// Triggered: when an appointment is reassigned to this doctor
// ─────────────────────────────────────────────────────────────────────────
    public void sendDoctorReassigned(String toEmail, String doctorName,
                                     String patientName, LocalDateTime appointmentTime,
                                     String reason, String previousDoctorName,
                                     Long appointmentId) {
        Context context = new Context();
        context.setVariable("doctorName", doctorName);
        context.setVariable("patientName", patientName);
        context.setVariable("appointmentTime", appointmentTime.format(DATE_FMT));
        context.setVariable("reason", reason);
        context.setVariable("previousDoctorName", previousDoctorName);
        context.setVariable("appointmentId", appointmentId);
        sendHtmlEmail(
                toEmail,
                "Appointment Reassigned to You — Priyansh Care Hospital",
                "doctor-reassigned",
                context
        );
    }

    // ─────────────────────────────────────────────────────────────────────────
// 10. PATIENT — MEDICAL RECORD CREATED
// Triggered: when doctor creates a medical record for the patient
// ─────────────────────────────────────────────────────────────────────────
    public void sendMedicalRecordCreated(String toEmail, String patientName,
                                         String doctorName, String diagnosis,
                                         String notes, String visitDate,
                                         Long recordId) {
        Context context = new Context();
        context.setVariable("patientName", patientName);
        context.setVariable("doctorName", doctorName);
        context.setVariable("diagnosis", diagnosis);
        context.setVariable("notes", notes);
        context.setVariable("visitDate", visitDate);
        context.setVariable("recordId", recordId);
        sendHtmlEmail(
                toEmail,
                "Your Medical Record is Ready — Priyansh Care Hospital",
                "medical-record-created",
                context
        );
    }

    // ─────────────────────────────────────────────────────────────────────────
// 11. PATIENT WELCOME EMAIL
// Triggered: when a patient completes profile creation (CreateProfile)
// ─────────────────────────────────────────────────────────────────────────
    public void sendPatientWelcome(String toEmail, String patientName) {
        Context context = new Context();
        context.setVariable("patientName", patientName);
        context.setVariable("email", toEmail);
        sendHtmlEmail(
                toEmail,
                "Welcome to Priyansh Care Hospital — Your Account is Ready",
                "patient-welcome",
                context
        );
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 12. APPOINTMENT CONFIRMED + TELECONSULTATION DETAILS
    // ─────────────────────────────────────────────────────────────────────────
    public void sendAppointmentConfirmed(String toEmail, String patientName,
                                          String doctorName, LocalDateTime appointmentTime,
                                          String consultationType, String meetingLink,
                                          String meetingPassword) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setTo(toEmail);
            helper.setSubject("Appointment Confirmed — Priyansh Care Hospital");
            String timeStr = appointmentTime.format(DATE_FMT);
            StringBuilder html = new StringBuilder();
            html.append("<div style='font-family:sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;'>")
                .append("<h2 style='color:#0f172a;margin:0 0 12px;'>Appointment Confirmed</h2>")
                .append("<p style='color:#475569;font-size:14px;'>Hello <strong>").append(patientName).append("</strong>,</p>")
                .append("<p style='color:#475569;font-size:14px;'>Your appointment with <strong>").append(doctorName)
                .append("</strong> on <strong>").append(timeStr).append("</strong> is now confirmed.</p>");
            if ("ONLINE".equalsIgnoreCase(consultationType) && meetingLink != null) {
                html.append("<div style='background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:14px;margin:16px 0;'>")
                    .append("<div style='font-weight:600;color:#0d9488;margin-bottom:6px;'>Online Video Consultation</div>")
                    .append("<div style='font-size:13px;color:#0f172a;margin-bottom:4px;'>Meeting URL: <a href='").append(meetingLink).append("'>").append(meetingLink).append("</a></div>")
                    .append("<div style='font-size:13px;color:#0f172a;margin-bottom:4px;'>Passcode: <strong>").append(meetingPassword != null ? meetingPassword : "—").append("</strong></div>")
                    .append("<div style='font-size:12px;color:#64748b;'>The Join Video button will activate 15 minutes before your scheduled time.</div>")
                    .append("</div>");
            }
            html.append("<p style='color:#64748b;font-size:12px;margin-top:20px;'>Priyansh Care Hospital</p></div>");
            helper.setText(html.toString(), true);
            mailSender.send(message);
        } catch (MessagingException e) {
            log.warn("Failed to send confirmation email to {}: {}", toEmail, e.getMessage());
        }
    }

    public void sendOnlineMeetingDetails(String toEmail, String recipientName,
                                         String otherPartyName, LocalDateTime appointmentTime,
                                         String meetingLink, String meetingPassword) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setTo(toEmail);
            helper.setSubject("Online Consultation Link & Passcode — Priyansh Care Hospital");
            String timeStr = appointmentTime.format(DATE_FMT);
            String html = "<div style='font-family:sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;'>"
                    + "<h2 style='color:#0f172a;margin:0 0 12px;'>Online Consultation Scheduled</h2>"
                    + "<p style='color:#475569;font-size:14px;'>Hello <strong>" + recipientName + "</strong>,</p>"
                    + "<p style='color:#475569;font-size:14px;'>An online video consultation with <strong>" + otherPartyName + "</strong> is scheduled for <strong>" + timeStr + "</strong>.</p>"
                    + "<div style='background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:14px;margin:16px 0;'>"
                    + "<div style='font-size:13px;color:#0f172a;margin-bottom:4px;'>Meeting URL: <a href='" + meetingLink + "'>" + meetingLink + "</a></div>"
                    + "<div style='font-size:13px;color:#0f172a;margin-bottom:4px;'>Passcode: <strong>" + meetingPassword + "</strong></div>"
                    + "<div style='font-size:12px;color:#64748b;'>Note: The video link becomes active in the portal 15 minutes before the appointment time.</div>"
                    + "</div>"
                    + "<p style='color:#64748b;font-size:12px;'>Priyansh Care Hospital</p></div>";
            helper.setText(html, true);
            mailSender.send(message);
        } catch (MessagingException e) {
            log.warn("Failed to send meeting details email to {}: {}", toEmail, e.getMessage());
        }
    }

    // ← single closing brace — class ends here
}