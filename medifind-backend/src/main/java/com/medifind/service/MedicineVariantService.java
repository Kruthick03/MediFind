package com.medifind.service;

import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import com.medifind.entity.MedicineVariant;
import com.medifind.repository.MedicineVariantRepository;
import com.medifind.repository.MedicineAlternativeRepository;
import com.medifind.dto.MedicineSearchDTO;
import com.medifind.dto.AlternativeResponseDTO;

@Service
public class MedicineVariantService {
    private final MedicineVariantRepository repository;
    private final MedicineAlternativeRepository alternativeRepository;

    public MedicineVariantService(MedicineVariantRepository repository, MedicineAlternativeRepository alternativeRepository) {
        this.repository = repository;
        this.alternativeRepository = alternativeRepository;
    }

    public List<MedicineSearchDTO> searchMedicines(String query) {
        List<MedicineVariant> variants = repository.searchMedicines(query);
        return variants.stream()
            .map(v -> MedicineSearchDTO.builder()
                .variantId(v.getId())
                .brandName(v.getBrandName())
                .genericName(v.getMaster() != null ? v.getMaster().getGenericName() : null)
                .strength(v.getStrength())
                .form(v.getForm())
                .build())
            .toList();
    }

    public List<AlternativeResponseDTO> findAlternatives(UUID variantId) {
        List<MedicineVariant> alternatives = alternativeRepository.findAlternativesByMedicineId(variantId);
        return alternatives.stream()
            .map(v -> AlternativeResponseDTO.builder()
                .variantId(v.getId())
                .brandName(v.getBrandName())
                .manufacturer(v.getManufacturer())
                .build())
            .toList();
    }


    public MedicineVariant saveVariant(MedicineVariant variant) {
        return repository.save(variant);
    }
    
    public List<MedicineVariant> getAllVariants() {
        return repository.findAll();
    }

    public MedicineVariant updateVariant(UUID id, MedicineVariant updated) {
        return repository.findById(id)
            .map(existing -> {
                existing.setBrandName(updated.getBrandName());
                existing.setManufacturer(updated.getManufacturer());
                existing.setStrength(updated.getStrength());
                existing.setForm(updated.getForm());
                existing.setMaster(updated.getMaster());
                return repository.save(existing);
            })
            .orElseThrow(() -> new RuntimeException("Variant not found with id " + id));
    }

    public void deleteVariant(UUID id) {
        if (!repository.existsById(id)) {
            throw new RuntimeException("Variant not found with id " + id);
        }
        repository.deleteById(id);
    }
}
