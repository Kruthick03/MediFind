package com.medifind.service;

import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import com.medifind.entity.MedicineMaster;
import com.medifind.repository.MedicineMasterRepository;

@Service
@SuppressWarnings("null")
public class MedicineMasterService {
    private final MedicineMasterRepository repository;

    public MedicineMasterService(MedicineMasterRepository repository) {
        this.repository = repository;
    }

    public MedicineMaster saveMedicine(MedicineMaster medicine) {
        return repository.save(medicine);
    }

    public List<MedicineMaster> getAllMedicines() {
        return repository.findAll();
    }

    public MedicineMaster updateMedicine(UUID id, MedicineMaster updated) {
        return repository.findById(id)
            .map(existing -> {
                existing.setGenericName(updated.getGenericName());
                existing.setCategory(updated.getCategory());
                existing.setDescription(updated.getDescription());
                return repository.save(existing);
            })
            .orElseThrow(() -> new RuntimeException("Medicine not found with id " + id));
    }

    public void deleteMedicine(UUID id) {
        if (!repository.existsById(id)) {
            throw new RuntimeException("Medicine not found with id " + id);
        }
        repository.deleteById(id);
    }
}
