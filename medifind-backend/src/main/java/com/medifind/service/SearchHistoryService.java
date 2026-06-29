package com.medifind.service;

import com.medifind.entity.User;
import com.medifind.entity.MedicineVariant;
import com.medifind.entity.SearchHistory;
import com.medifind.repository.SearchHistoryRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@SuppressWarnings("null")
public class SearchHistoryService {
    private final SearchHistoryRepository repository;

    public SearchHistoryService(SearchHistoryRepository repository) {
        this.repository = repository;
    }

    public SearchHistory saveSearch(User user, MedicineVariant variant) {
        SearchHistory history = SearchHistory.builder()
                .user(user)
                .medicineVariant(variant)
                .searchedAt(LocalDateTime.now())
                .build();
        return repository.save(history);
    }

    public List<SearchHistory> getHistoryByUser(UUID userId) {
        return repository.findByUserIdOrderBySearchedAtDesc(userId);
    }

    public void clearHistory(UUID userId) {
        List<SearchHistory> history = repository.findByUserIdOrderBySearchedAtDesc(userId);
        repository.deleteAll(history);
    }
}
