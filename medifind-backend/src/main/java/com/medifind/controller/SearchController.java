package com.medifind.controller;

import java.util.List;

import com.medifind.dto.SearchResultDTO;
import com.medifind.service.InventoryService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/search")
public class SearchController {
    private final InventoryService inventoryService;

    public SearchController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    @GetMapping
    public List<SearchResultDTO> searchMedicine(
            @RequestParam String medicine,
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lng) {
        return inventoryService.searchAvailableMedicine(medicine, lat, lng);
    }
}
