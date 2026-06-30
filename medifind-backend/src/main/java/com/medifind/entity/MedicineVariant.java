package com.medifind.entity;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.UUID;

@Entity
@Table(name = "medicine_variant")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class MedicineVariant {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "master_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private MedicineMaster master;

    @Column(name = "brand_name", nullable = false, length = 160)
    private String brandName;

    @Column(length = 40)
    private String strength;

    @Column(length = 40)
    private String form;

    @Column(length = 160)
    private String manufacturer;

    // === JSON aliases to match frontend field expectations ===

    @JsonProperty("medicineMaster")
    public MedicineMaster getMedicineMaster() { return master; }

    @JsonProperty("dosageForm")
    public String getDosageForm() { return form; }
}