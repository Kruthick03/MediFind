package com.medifind.controller;

import com.medifind.entity.MedicineVariant;
import com.medifind.service.MedicineVariantService;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/variants")
public class MedicineVariantController {

    private final MedicineVariantService service;

    public MedicineVariantController(MedicineVariantService service) {
        this.service = service;
    }

    @PostMapping
    public MedicineVariant createVariant(@RequestBody MedicineVariant variant) {
        return service.saveVariant(variant);
    }

    @GetMapping
    public List<MedicineVariant> getAllVariants() {
        return service.getAllVariants();
    }

    @PutMapping("/{id}")
    public MedicineVariant updateVariant(@PathVariable UUID id, @RequestBody MedicineVariant variant) {
        return service.updateVariant(id, variant);
    }

    @DeleteMapping("/{id}")
    public void deleteVariant(@PathVariable UUID id) {
        service.deleteVariant(id);
    }
}