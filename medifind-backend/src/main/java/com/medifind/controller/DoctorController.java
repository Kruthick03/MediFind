package com.medifind.controller;

import com.medifind.entity.Doctor;
import com.medifind.repository.DoctorRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping({"/api/doctors", "/api/doctor"})
public class DoctorController {

    private final DoctorRepository doctorRepository;

    public DoctorController(DoctorRepository doctorRepository) {
        this.doctorRepository = doctorRepository;
    }

    @GetMapping
    public List<Doctor> getAllDoctors(@RequestParam(value = "search", required = false) String search) {
        if (search != null && !search.trim().isEmpty()) {
            return doctorRepository.searchDoctors(search.trim());
        }
        return doctorRepository.findByActiveTrue();
    }

    @GetMapping("/nearby")
    public List<Doctor> getNearbyDoctors(
            @RequestParam("lat") Double lat,
            @RequestParam("lng") Double lng,
            @RequestParam(value = "limit", defaultValue = "5") Integer limit) {
        return doctorRepository.findNearbyDoctors(lat, lng, limit);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Doctor> getDoctorById(@PathVariable UUID id) {
        Optional<Doctor> doctorOpt = doctorRepository.findById(id);
        return doctorOpt.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public Doctor createDoctor(@RequestBody Doctor doctor) {
        return doctorRepository.save(doctor);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Doctor> updateDoctor(@PathVariable UUID id, @RequestBody Doctor doctorDetails) {
        return doctorRepository.findById(id).map(doctor -> {
            doctor.setName(doctorDetails.getName());
            doctor.setSpecialty(doctorDetails.getSpecialty());
            doctor.setClinicName(doctorDetails.getClinicName());
            doctor.setAddress(doctorDetails.getAddress());
            doctor.setLatitude(doctorDetails.getLatitude());
            doctor.setLongitude(doctorDetails.getLongitude());
            doctor.setPhone(doctorDetails.getPhone());
            doctor.setActive(doctorDetails.getActive());
            return ResponseEntity.ok(doctorRepository.save(doctor));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteDoctor(@PathVariable UUID id) {
        return doctorRepository.findById(id).map(doctor -> {
            doctor.setActive(false);
            doctorRepository.save(doctor);
            return ResponseEntity.ok().build();
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }
}
