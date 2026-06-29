package com.medifind.service;

import com.medifind.entity.Favorite;
import com.medifind.entity.MedicineVariant;
import com.medifind.entity.User;
import com.medifind.repository.FavoriteRepository;
import com.medifind.repository.MedicineVariantRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@SuppressWarnings("null")
public class FavoriteService {
    private final FavoriteRepository repository;
    private final MedicineVariantRepository variantRepository;

    public FavoriteService(FavoriteRepository repository, MedicineVariantRepository variantRepository) {
        this.repository = repository;
        this.variantRepository = variantRepository;
    }

    public Favorite addFavorite(User user, UUID medicineVariantId) {
        if (repository.existsByUserIdAndMedicineVariantId(user.getId(), medicineVariantId)) {
            throw new RuntimeException("Medicine is already in favorites");
        }
        MedicineVariant variant = variantRepository.findById(medicineVariantId)
                .orElseThrow(() -> new RuntimeException("Medicine variant not found"));
        Favorite fav = Favorite.builder()
                .user(user)
                .medicineVariant(variant)
                .createdAt(LocalDateTime.now())
                .build();
        return repository.save(fav);
    }

    public List<Favorite> getFavoritesByUser(UUID userId) {
        return repository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public void removeFavorite(UUID id, UUID userId) {
        Favorite fav = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Favorite not found"));
        if (!fav.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized removal of favorite");
        }
        repository.delete(fav);
    }
}
