package com.medifind.entity;

import jakarta.persistence.*;
import lombok.*;
import java.util.UUID;

@Entity
@Table(name = "medicine_master")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@com.fasterxml.jackson.annotation.JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class MedicineMaster {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "generic_name", nullable = false, length = 160)
    private String genericName;

    @Column(length = 80)
    private String category;

    @Column(columnDefinition = "TEXT")
    private String description;
}
