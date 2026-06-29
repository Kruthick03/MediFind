package com.medifind.controller;

import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.*;
import com.medifind.entity.MedicineMaster;
import com.medifind.service.MedicineMasterService;
import com.medifind.service.MedicineVariantService;
import com.medifind.dto.MedicineSearchDTO;
import com.medifind.dto.AlternativeResponseDTO;

@RestController
@RequestMapping("/api/medicines")
public class MedicineController {
    private final MedicineMasterService service;
    private final MedicineVariantService variantService;

    public MedicineController(MedicineMasterService service, MedicineVariantService variantService) {
        this.service = service;
        this.variantService = variantService;
    }

    @PostMapping
    public MedicineMaster createMedicine(@RequestBody MedicineMaster medicine) {
        return service.saveMedicine(medicine);
    }

    @GetMapping
    public List<MedicineMaster> getAllMedicines() {
        return service.getAllMedicines();
    }

    @PutMapping("/{id}")
    public MedicineMaster updateMedicine(@PathVariable UUID id, @RequestBody MedicineMaster medicine) {
        return service.updateMedicine(id, medicine);
    }

    @DeleteMapping("/{id}")
    public void deleteMedicine(@PathVariable UUID id) {
        service.deleteMedicine(id);
    }

    @GetMapping("/search")
    public List<MedicineSearchDTO> searchMedicines(@RequestParam("query") String query) {
        return variantService.searchMedicines(query);
    }

    @GetMapping("/{variantId}/alternatives")
    public List<AlternativeResponseDTO> getAlternatives(@PathVariable("variantId") UUID variantId) {
        return variantService.findAlternatives(variantId);
    }
}
