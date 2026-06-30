package com.medifind.service;

import com.medifind.entity.Pharmacy;
import com.medifind.entity.User;
import com.medifind.entity.Inventory;
import com.medifind.dto.PharmacyRegisterRequest;
import com.medifind.dto.NearbyPharmacyDTO;
import com.medifind.dto.PharmacyDetailsDTO;
import com.medifind.repository.PharmacyRepository;
import com.medifind.repository.UserRepository;
import com.medifind.repository.InventoryRepository;
import com.medifind.repository.PharmacyReviewRepository;
import com.medifind.repository.NearbyPharmacyProjection;
import org.springframework.stereotype.Service;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

@Service
public class PharmacyService {

    private final PharmacyRepository repository;
    private final UserRepository userRepository;
    private final InventoryRepository inventoryRepository;
    private final PharmacyReviewRepository reviewRepository;

    public PharmacyService(PharmacyRepository repository,
                           UserRepository userRepository,
                           InventoryRepository inventoryRepository,
                           PharmacyReviewRepository reviewRepository) {
        this.repository = repository;
        this.userRepository = userRepository;
        this.inventoryRepository = inventoryRepository;
        this.reviewRepository = reviewRepository;
    }

    public Pharmacy savePharmacy(Pharmacy pharmacy) {
        // Assign a default owner (admin) if none provided from admin catalog UI
        if (pharmacy.getOwner() == null) {
            userRepository.findByEmail("admin@medifind.com").ifPresent(pharmacy::setOwner);
        }
        // Default coordinates if missing
        if (pharmacy.getLatitude() == null) pharmacy.setLatitude(0.0);
        if (pharmacy.getLongitude() == null) pharmacy.setLongitude(0.0);
        return repository.save(pharmacy);
    }

    public List<Pharmacy> getAllPharmacies() {
        return repository.findAll();
    }

    public Pharmacy updatePharmacy(UUID id, Pharmacy updated) {
        return repository.findById(id)
            .map(existing -> {
                existing.setName(updated.getName() != null ? updated.getName() : existing.getName());
                existing.setOwner(updated.getOwner() != null ? updated.getOwner() : existing.getOwner());
                existing.setPhone(updated.getPhone() != null ? updated.getPhone() : existing.getPhone());
                existing.setAddress(updated.getAddress() != null ? updated.getAddress() : existing.getAddress());
                existing.setCity(updated.getCity() != null ? updated.getCity() : existing.getCity());
                existing.setLatitude(updated.getLatitude() != null ? updated.getLatitude() : existing.getLatitude());
                existing.setLongitude(updated.getLongitude() != null ? updated.getLongitude() : existing.getLongitude());
                existing.setOpenTime(updated.getOpenTime());
                existing.setCloseTime(updated.getCloseTime());
                existing.setIs24Hour(updated.getIs24Hour() != null ? updated.getIs24Hour() : existing.getIs24Hour());
                existing.setVerified(updated.getVerified() != null ? updated.getVerified() : existing.getVerified());
                return repository.save(existing);
            })
            .orElseThrow(() -> new RuntimeException("Pharmacy not found with id " + id));
    }

    public void deletePharmacy(UUID id) {
        if (!repository.existsById(id)) {
            throw new RuntimeException("Pharmacy not found with id " + id);
        }
        repository.deleteById(id);
    }

    public Pharmacy registerPharmacy(PharmacyRegisterRequest request, UUID ownerId) {
        User owner = userRepository.findById(ownerId)
                .orElseThrow(() -> new RuntimeException("User not found with id " + ownerId));

        if (request.getLatitude() == null || request.getLatitude() < -90.0 || request.getLatitude() > 90.0) {
            throw new IllegalArgumentException("Invalid latitude value: " + request.getLatitude());
        }
        if (request.getLongitude() == null || request.getLongitude() < -180.0 || request.getLongitude() > 180.0) {
            throw new IllegalArgumentException("Invalid longitude value: " + request.getLongitude());
        }

        Pharmacy pharmacy = Pharmacy.builder()
                .name(request.getName())
                .phone(request.getPhone())
                .address(request.getAddress())
                .city(request.getCity())
                .state(request.getState())
                .pincode(request.getPincode())
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .openTime(request.getOpenTime())
                .closeTime(request.getCloseTime())
                .is24Hour(request.getIs24Hour() != null ? request.getIs24Hour() : false)
                .verified(false) // defaults to false
                .owner(owner)
                .build();
        return repository.save(pharmacy);
    }

    public List<NearbyPharmacyDTO> findNearbyPharmacies(Double lat, Double lng, Double radiusKm) {
        List<NearbyPharmacyProjection> nearbyProjections = repository.findNearbyPharmacies(lat, lng, radiusKm);
        return nearbyProjections.stream()
                .map(p -> NearbyPharmacyDTO.builder()
                        .id(p.getId())
                        .name(p.getName())
                        .pharmacyName(p.getName())
                        .phone(p.getPhone())
                        .address(p.getAddress())
                        .city(p.getCity())
                        .state(p.getState())
                        .pincode(p.getPincode())
                        .latitude(p.getLatitude())
                        .longitude(p.getLongitude())
                        .distanceKm(p.getDistanceKm())
                        .verified(p.getVerified())
                        .openTime(p.getOpenTime())
                        .closeTime(p.getCloseTime())
                        .is24Hour(p.getIs24Hour())
                        .isOpenNow(checkIsOpenNow(p.getIs24Hour(), p.getOpenTime(), p.getCloseTime()))
                        .averageRating(p.getAverageRating())
                        .build())
                .toList();
    }

    public PharmacyDetailsDTO getPharmacyDetails(UUID id) {
        Pharmacy p = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pharmacy not found with id " + id));
        
        List<Inventory> inventories = inventoryRepository.findByPharmacyIdWithVariantAndMaster(id);
        List<PharmacyDetailsDTO.InventorySummaryDTO> inventorySummaries = inventories.stream()
                .map(i -> {
                    var mv = i.getMedicineVariant();
                    boolean isLowStock = i.getQuantity() <= (i.getLowStockThreshold() != null ? i.getLowStockThreshold() : 5);
                    return PharmacyDetailsDTO.InventorySummaryDTO.builder()
                            .variantId(mv.getId())
                            .brandName(mv.getBrandName())
                            .genericName(mv.getMaster() != null ? mv.getMaster().getGenericName() : null)
                            .strength(mv.getStrength())
                            .form(mv.getForm())
                            .manufacturer(mv.getManufacturer())
                            .quantity(i.getQuantity())
                            .price(i.getPrice())
                            .isLowStock(isLowStock)
                            .build();
                })
                .toList();

        List<com.medifind.entity.PharmacyReview> reviews = reviewRepository.findByPharmacyId(id);
        List<PharmacyDetailsDTO.ReviewSummaryDTO> reviewSummaries = reviews.stream()
                .map(r -> PharmacyDetailsDTO.ReviewSummaryDTO.builder()
                        .id(r.getId())
                        .reviewerName(r.getUser() != null ? r.getUser().getName() : null)
                        .rating(r.getRating())
                        .comment(r.getComment())
                        .createdAt(r.getCreatedAt())
                        .build())
                .toList();

        boolean isOpenNow = checkIsOpenNow(p.getIs24Hour(), p.getOpenTime(), p.getCloseTime());

        return PharmacyDetailsDTO.builder()
                .id(p.getId())
                .name(p.getName())
                .phone(p.getPhone())
                .address(p.getAddress())
                .city(p.getCity())
                .state(p.getState())
                .pincode(p.getPincode())
                .latitude(p.getLatitude())
                .longitude(p.getLongitude())
                .openTime(p.getOpenTime())
                .closeTime(p.getCloseTime())
                .is24Hour(p.getIs24Hour())
                .verified(p.getVerified())
                .isOpenNow(isOpenNow)
                .inventories(inventorySummaries)
                .reviews(reviewSummaries)
                .build();
    }

    public boolean checkIsOpenNow(Boolean is24Hour, LocalTime openTime, LocalTime closeTime) {
        if (Boolean.TRUE.equals(is24Hour)) {
            return true;
        }
        if (openTime == null || closeTime == null) {
            return false;
        }
        LocalTime now = LocalTime.now();
        if (closeTime.isAfter(openTime)) {
            return !now.isBefore(openTime) && !now.isAfter(closeTime);
        } else {
            return !now.isBefore(openTime) || !now.isAfter(closeTime);
        }
    }

    public com.medifind.entity.PharmacyReview addReview(UUID pharmacyId, UUID userId, Integer rating, String comment) {
        Pharmacy pharmacy = repository.findById(pharmacyId)
                .orElseThrow(() -> new RuntimeException("Pharmacy not found"));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (rating < 1 || rating > 5) {
            throw new RuntimeException("Rating must be between 1 and 5");
        }

        com.medifind.entity.PharmacyReview review = com.medifind.entity.PharmacyReview.builder()
                .pharmacy(pharmacy)
                .user(user)
                .rating(rating)
                .comment(comment)
                .createdAt(java.time.LocalDateTime.now())
                .build();

        return reviewRepository.save(review);
    }
}