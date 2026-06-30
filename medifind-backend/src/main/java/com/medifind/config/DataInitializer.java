package com.medifind.config;

import com.medifind.entity.User;
import com.medifind.entity.Role;
import com.medifind.entity.Pharmacy;
import com.medifind.entity.MedicineMaster;
import com.medifind.entity.MedicineVariant;
import com.medifind.entity.MedicineAlternative;
import com.medifind.entity.Inventory;

import com.medifind.repository.UserRepository;
import com.medifind.repository.PharmacyRepository;
import com.medifind.repository.MedicineMasterRepository;
import com.medifind.repository.MedicineVariantRepository;
import com.medifind.repository.MedicineAlternativeRepository;
import com.medifind.repository.InventoryRepository;
import com.medifind.repository.SearchHistoryRepository;
import com.medifind.repository.ReservationRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.Arrays;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PharmacyRepository pharmacyRepository;
    private final MedicineMasterRepository medicineMasterRepository;
    private final MedicineVariantRepository medicineVariantRepository;
    private final MedicineAlternativeRepository medicineAlternativeRepository;
    private final InventoryRepository inventoryRepository;
    private final SearchHistoryRepository searchHistoryRepository;
    private final ReservationRepository reservationRepository;
    private final com.medifind.repository.DoctorRepository doctorRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository,
                           PharmacyRepository pharmacyRepository,
                           MedicineMasterRepository medicineMasterRepository,
                           MedicineVariantRepository medicineVariantRepository,
                           MedicineAlternativeRepository medicineAlternativeRepository,
                           InventoryRepository inventoryRepository,
                           SearchHistoryRepository searchHistoryRepository,
                           ReservationRepository reservationRepository,
                           com.medifind.repository.DoctorRepository doctorRepository,
                           BCryptPasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.pharmacyRepository = pharmacyRepository;
        this.medicineMasterRepository = medicineMasterRepository;
        this.medicineVariantRepository = medicineVariantRepository;
        this.medicineAlternativeRepository = medicineAlternativeRepository;
        this.inventoryRepository = inventoryRepository;
        this.searchHistoryRepository = searchHistoryRepository;
        this.reservationRepository = reservationRepository;
        this.doctorRepository = doctorRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        // Seed Doctors if table is empty
        if (doctorRepository.count() == 0) {
            System.out.println("MediFind: Seeding initial doctors list...");
            doctorRepository.saveAll(Arrays.asList(
                com.medifind.entity.Doctor.builder()
                    .name("Dr. Aditi Sharma")
                    .specialty("General Physician")
                    .clinicName("Apollo Clinic")
                    .address("100 Feet Rd, Indiranagar, Bengaluru")
                    .latitude(12.971898)
                    .longitude(77.641596)
                    .phone("9886012345")
                    .active(true)
                    .build(),
                com.medifind.entity.Doctor.builder()
                    .name("Dr. Vikram Malhotra")
                    .specialty("Pediatrician")
                    .clinicName("Care Kids Clinic")
                    .address("Sampige Road, Malleshwaram, Bengaluru")
                    .latitude(12.9982)
                    .longitude(77.5684)
                    .phone("9886054321")
                    .active(true)
                    .build(),
                com.medifind.entity.Doctor.builder()
                    .name("Dr. Rajesh Koothrapali")
                    .specialty("Cardiologist")
                    .clinicName("Heart & Vascular Care")
                    .address("Nungambakkam High Rd, Chennai")
                    .latitude(13.0612)
                    .longitude(80.2412)
                    .phone("9940123456")
                    .active(true)
                    .build()
            ));
        }

        // Only seed if the database is empty — do NOT wipe on every restart
        if (userRepository.count() > 0) {
            System.out.println("MediFind: Database already has users. Skipping main seed.");
            return;
        }

        System.out.println("MediFind: Empty database detected. Seeding initial data...");

        // ─── 1. Users ──────────────────────────────────────────────────
        User admin = User.builder()
                .name("Admin System")
                .email("admin@medifind.com")
                .phone("9999999999")
                .passwordHash(passwordEncoder.encode("admin123"))
                .role(Role.ADMIN)
                .build();

        User owner1 = User.builder()
                .name("Rakesh Patel")
                .email("owner1@medifind.com")
                .phone("9876543210")
                .passwordHash(passwordEncoder.encode("owner123"))
                .role(Role.PHARMACY_OWNER)
                .build();

        User owner2 = User.builder()
                .name("Vikram Shah")
                .email("owner2@medifind.com")
                .phone("9876543211")
                .passwordHash(passwordEncoder.encode("owner123"))
                .role(Role.PHARMACY_OWNER)
                .build();

        User customer = User.builder()
                .name("Rahul Kumar")
                .email("patient@medifind.com")
                .phone("9876543212")
                .passwordHash(passwordEncoder.encode("patient123"))
                .role(Role.USER)
                .build();

        userRepository.saveAll(Arrays.asList(admin, owner1, owner2, customer));

        // ─── 2. Pharmacies ─────────────────────────────────────────────
        Pharmacy apollo = Pharmacy.builder()
                .owner(owner1)
                .name("Apollo Pharmacy - Indiranagar")
                .phone("9876543210")
                .address("56, 100 Feet Rd, Hal 2nd Stage, Indiranagar")
                .city("Bengaluru")
                .state("Karnataka")
                .pincode("560038")
                .latitude(12.971598)
                .longitude(77.641296)
                .is24Hour(true)
                .verified(true)
                .build();

        Pharmacy medplus = Pharmacy.builder()
                .owner(owner2)
                .name("MedPlus Pharmacy - HSR Layout")
                .phone("9876543211")
                .address("84, 19th Main Rd, Sector 4, HSR Layout")
                .city("Bengaluru")
                .state("Karnataka")
                .pincode("560102")
                .latitude(12.910076)
                .longitude(77.640015)
                .openTime(LocalTime.of(8, 0))
                .closeTime(LocalTime.of(22, 0))
                .is24Hour(false)
                .verified(true)
                .build();

        Pharmacy abcMedicals = Pharmacy.builder()
                .owner(owner1)
                .name("ABC Medicals")
                .phone("9876541111")
                .address("74, Siruvani Main Rd, Saibaba Colony")
                .city("Coimbatore")
                .state("Tamil Nadu")
                .pincode("641011")
                .latitude(11.020500)
                .longitude(76.940600)
                .is24Hour(false)
                .openTime(LocalTime.of(9, 0))
                .closeTime(LocalTime.of(21, 0))
                .verified(true)
                .build();

        Pharmacy cityHealth = Pharmacy.builder()
                .owner(owner2)
                .name("City Health Care Pharmacy")
                .phone("9876542222")
                .address("89, Race Course Rd, Race Course")
                .city("Coimbatore")
                .state("Tamil Nadu")
                .pincode("641018")
                .latitude(10.999500)
                .longitude(76.977200)
                .is24Hour(true)
                .verified(true)
                .build();

        Pharmacy chennaiCare = Pharmacy.builder()
                .owner(owner1)
                .name("Chennai Care Pharmacy")
                .phone("9876543333")
                .address("112, Nungambakkam High Rd, Nungambakkam")
                .city("Chennai")
                .state("Tamil Nadu")
                .pincode("600034")
                .latitude(13.061234)
                .longitude(80.241234)
                .is24Hour(true)
                .verified(true)
                .build();

        Pharmacy salemMedicals = Pharmacy.builder()
                .owner(owner2)
                .name("Sri Ram Medicals")
                .phone("9876544444")
                .address("104, Diwan Bahadur Rd, R.S. Puram")
                .city("Coimbatore")
                .state("Tamil Nadu")
                .pincode("641002")
                .latitude(11.008400)
                .longitude(76.949800)
                .is24Hour(false)
                .openTime(LocalTime.of(8, 0))
                .closeTime(LocalTime.of(23, 0))
                .verified(true)
                .build();

        Pharmacy bengaluruGovt = Pharmacy.builder()
                .owner(admin)
                .name("Janaushadhi Kendra - Malleshwaram")
                .phone("9876545555")
                .address("42, Sampige Rd, Malleshwaram")
                .city("Bengaluru")
                .state("Karnataka")
                .pincode("560003")
                .latitude(12.9982)
                .longitude(77.5684)
                .is24Hour(false)
                .openTime(LocalTime.of(9, 0))
                .closeTime(LocalTime.of(18, 0))
                .verified(true)
                .build();

        Pharmacy coimbatorePHC = Pharmacy.builder()
                .owner(owner1)
                .name("Apollo Pharmacy - Peelamedu")
                .phone("9876546666")
                .address("45, Avinashi Rd, Peelamedu")
                .city("Coimbatore")
                .state("Tamil Nadu")
                .pincode("641004")
                .latitude(11.0268)
                .longitude(77.0089)
                .is24Hour(true)
                .verified(true)
                .build();

        Pharmacy salemRural = Pharmacy.builder()
                .owner(owner2)
                .name("Jan Aushadhi Kendra")
                .phone("9876547777")
                .address("Government Hospital Campus, Trichy Rd")
                .city("Coimbatore")
                .state("Tamil Nadu")
                .pincode("641018")
                .latitude(10.998200)
                .longitude(76.961600)
                .is24Hour(false)
                .openTime(LocalTime.of(9, 0))
                .closeTime(LocalTime.of(20, 0))
                .verified(true)
                .build();

        Pharmacy chennaiGeneric = Pharmacy.builder()
                .owner(owner1)
                .name("Janaushadhi Kendra - Adyar")
                .phone("9876548888")
                .address("Adyar Cross St, Chennai")
                .city("Chennai")
                .state("Tamil Nadu")
                .pincode("600020")
                .latitude(13.0063)
                .longitude(80.2574)
                .is24Hour(false)
                .openTime(LocalTime.of(9, 0))
                .closeTime(LocalTime.of(21, 0))
                .verified(true)
                .build();

        Pharmacy erodeKendra = Pharmacy.builder()
                .owner(owner2)
                .name("Janaushadhi Kendra - Perundurai")
                .phone("9876549999")
                .address("Perundurai Main Road, Erode")
                .city("Erode")
                .state("Tamil Nadu")
                .pincode("638052")
                .latitude(11.2742)
                .longitude(77.5872)
                .is24Hour(false)
                .openTime(LocalTime.of(8, 0))
                .closeTime(LocalTime.of(20, 0))
                .verified(true)
                .build();

        Pharmacy salemPHC = Pharmacy.builder()
                .owner(admin)
                .name("Suramangalam PHC & Pharmacy")
                .phone("9876540000")
                .address("Suramangalam Road, Salem")
                .city("Salem")
                .state("Tamil Nadu")
                .pincode("636005")
                .latitude(11.6812)
                .longitude(78.1189)
                .is24Hour(true)
                .verified(true)
                .build();

        pharmacyRepository.saveAll(Arrays.asList(
            apollo, medplus, abcMedicals, cityHealth, chennaiCare, salemMedicals,
            bengaluruGovt, coimbatorePHC, salemRural, chennaiGeneric, erodeKendra, salemPHC
        ));

        // ─── 3. Medicine Masters ───────────────────────────────────────
        MedicineMaster paracetamol = MedicineMaster.builder()
                .genericName("Paracetamol")
                .category("Pain & Fever")
                .description("Analgesic and antipyretic for fever, headache and mild to moderate pain relief")
                .build();

        MedicineMaster metformin = MedicineMaster.builder()
                .genericName("Metformin")
                .category("Diabetes")
                .description("First-line oral antidiabetic for Type 2 diabetes mellitus blood sugar control")
                .build();

        MedicineMaster amoxicillin = MedicineMaster.builder()
                .genericName("Amoxicillin")
                .category("Antibiotic")
                .description("Broad-spectrum penicillin antibiotic for bacterial infections (throat, ear, chest)")
                .build();

        MedicineMaster ibuprofen = MedicineMaster.builder()
                .genericName("Ibuprofen")
                .category("Anti-inflammatory")
                .description("NSAID for pain, fever and inflammation — arthritis, muscle pain, menstrual cramps")
                .build();

        MedicineMaster cetirizine = MedicineMaster.builder()
                .genericName("Cetirizine")
                .category("Antihistamine")
                .description("Second-generation H1 antihistamine for allergic rhinitis, urticaria and hay fever")
                .build();

        medicineMasterRepository.saveAll(Arrays.asList(paracetamol, metformin, amoxicillin, ibuprofen, cetirizine));

        // ─── 4. Medicine Variants ──────────────────────────────────────
        MedicineVariant dolo = MedicineVariant.builder()
                .master(paracetamol)
                .brandName("Dolo 650")
                .strength("650mg")
                .form("Tablet")
                .manufacturer("Micro Labs Ltd")
                .build();

        MedicineVariant crocin = MedicineVariant.builder()
                .master(paracetamol)
                .brandName("Crocin 650")
                .strength("650mg")
                .form("Tablet")
                .manufacturer("GlaxoSmithKline")
                .build();

        MedicineVariant calpol = MedicineVariant.builder()
                .master(paracetamol)
                .brandName("Calpol 650")
                .strength("650mg")
                .form("Tablet")
                .manufacturer("GlaxoSmithKline")
                .build();

        MedicineVariant novamox = MedicineVariant.builder()
                .master(amoxicillin)
                .brandName("Novamox 500")
                .strength("500mg")
                .form("Capsule")
                .manufacturer("Cipla Ltd")
                .build();

        MedicineVariant brufen = MedicineVariant.builder()
                .master(ibuprofen)
                .brandName("Brufen 400")
                .strength("400mg")
                .form("Tablet")
                .manufacturer("Abbott India Ltd")
                .build();

        MedicineVariant glycomet = MedicineVariant.builder()
                .master(metformin)
                .brandName("Glycomet 500")
                .strength("500mg")
                .form("Tablet")
                .manufacturer("USV Private Ltd")
                .build();

        MedicineVariant cetirizineTablet = MedicineVariant.builder()
                .master(cetirizine)
                .brandName("Cetrizet-10")
                .strength("10mg")
                .form("Tablet")
                .manufacturer("Sun Pharma")
                .build();

        medicineVariantRepository.saveAll(Arrays.asList(dolo, crocin, calpol, novamox, brufen, glycomet, cetirizineTablet));

        // ─── 5. Alternatives ──────────────────────────────────────────
        MedicineAlternative alt1 = MedicineAlternative.builder().medicine(dolo).alternative(crocin).build();
        MedicineAlternative alt2 = MedicineAlternative.builder().medicine(crocin).alternative(dolo).build();
        MedicineAlternative alt3 = MedicineAlternative.builder().medicine(dolo).alternative(calpol).build();
        MedicineAlternative alt4 = MedicineAlternative.builder().medicine(calpol).alternative(dolo).build();
        medicineAlternativeRepository.saveAll(Arrays.asList(alt1, alt2, alt3, alt4));

        // ─── 6. Inventory ──────────────────────────────────────────────
        inventoryRepository.saveAll(Arrays.asList(
            Inventory.builder().pharmacy(apollo).medicineVariant(dolo)
                .quantity(150).price(new BigDecimal("30.50")).lowStockThreshold(10).verified(true)
                .verifiedAt(LocalDateTime.now()).lastUpdated(LocalDateTime.now()).build(),
            Inventory.builder().pharmacy(apollo).medicineVariant(crocin)
                .quantity(80).price(new BigDecimal("28.00")).lowStockThreshold(10).verified(true)
                .verifiedAt(LocalDateTime.now()).lastUpdated(LocalDateTime.now()).build(),
            Inventory.builder().pharmacy(apollo).medicineVariant(glycomet)
                .quantity(60).price(new BigDecimal("22.00")).lowStockThreshold(5).verified(true)
                .verifiedAt(LocalDateTime.now()).lastUpdated(LocalDateTime.now()).build(),
            Inventory.builder().pharmacy(apollo).medicineVariant(novamox)
                .quantity(40).price(new BigDecimal("65.00")).lowStockThreshold(5).verified(true)
                .verifiedAt(LocalDateTime.now()).lastUpdated(LocalDateTime.now()).build(),

            Inventory.builder().pharmacy(medplus).medicineVariant(dolo)
                .quantity(12).price(new BigDecimal("29.00")).lowStockThreshold(10).verified(true)
                .verifiedAt(LocalDateTime.now()).lastUpdated(LocalDateTime.now()).build(),
            Inventory.builder().pharmacy(medplus).medicineVariant(brufen)
                .quantity(55).price(new BigDecimal("42.50")).lowStockThreshold(5).verified(true)
                .verifiedAt(LocalDateTime.now()).lastUpdated(LocalDateTime.now()).build(),
            Inventory.builder().pharmacy(medplus).medicineVariant(cetirizineTablet)
                .quantity(90).price(new BigDecimal("18.00")).lowStockThreshold(5).verified(true)
                .verifiedAt(LocalDateTime.now()).lastUpdated(LocalDateTime.now()).build(),

            Inventory.builder().pharmacy(abcMedicals).medicineVariant(calpol)
                .quantity(75).price(new BigDecimal("27.50")).lowStockThreshold(10).verified(true)
                .verifiedAt(LocalDateTime.now()).lastUpdated(LocalDateTime.now()).build(),
            Inventory.builder().pharmacy(abcMedicals).medicineVariant(novamox)
                .quantity(8).price(new BigDecimal("63.00")).lowStockThreshold(5).verified(true)
                .verifiedAt(LocalDateTime.now()).lastUpdated(LocalDateTime.now()).build(),

            Inventory.builder().pharmacy(cityHealth).medicineVariant(dolo)
                .quantity(200).price(new BigDecimal("31.00")).lowStockThreshold(20).verified(true)
                .verifiedAt(LocalDateTime.now()).lastUpdated(LocalDateTime.now()).build(),
            Inventory.builder().pharmacy(cityHealth).medicineVariant(glycomet)
                .quantity(120).price(new BigDecimal("20.00")).lowStockThreshold(15).verified(true)
                .verifiedAt(LocalDateTime.now()).lastUpdated(LocalDateTime.now()).build(),
            Inventory.builder().pharmacy(cityHealth).medicineVariant(cetirizineTablet)
                .quantity(3).price(new BigDecimal("17.00")).lowStockThreshold(10).verified(false)
                .lastUpdated(LocalDateTime.now()).build(),

            // Inventories for new pharmacies
            Inventory.builder().pharmacy(chennaiCare).medicineVariant(dolo)
                .quantity(120).price(new BigDecimal("30.00")).lowStockThreshold(10).verified(true)
                .verifiedAt(LocalDateTime.now()).lastUpdated(LocalDateTime.now()).build(),
            Inventory.builder().pharmacy(chennaiCare).medicineVariant(crocin)
                .quantity(95).price(new BigDecimal("27.80")).lowStockThreshold(10).verified(true)
                .verifiedAt(LocalDateTime.now()).lastUpdated(LocalDateTime.now()).build(),

            Inventory.builder().pharmacy(salemMedicals).medicineVariant(dolo)
                .quantity(85).price(new BigDecimal("29.90")).lowStockThreshold(10).verified(true)
                .verifiedAt(LocalDateTime.now()).lastUpdated(LocalDateTime.now()).build(),
            Inventory.builder().pharmacy(salemMedicals).medicineVariant(calpol)
                .quantity(110).price(new BigDecimal("28.00")).lowStockThreshold(10).verified(true)
                .verifiedAt(LocalDateTime.now()).lastUpdated(LocalDateTime.now()).build(),

            Inventory.builder().pharmacy(bengaluruGovt).medicineVariant(dolo)
                .quantity(500).price(new BigDecimal("12.50")).lowStockThreshold(20).verified(true)
                .verifiedAt(LocalDateTime.now()).lastUpdated(LocalDateTime.now()).build(),
            Inventory.builder().pharmacy(bengaluruGovt).medicineVariant(glycomet)
                .quantity(300).price(new BigDecimal("8.00")).lowStockThreshold(15).verified(true)
                .verifiedAt(LocalDateTime.now()).lastUpdated(LocalDateTime.now()).build(),

            Inventory.builder().pharmacy(coimbatorePHC).medicineVariant(dolo)
                .quantity(150).price(new BigDecimal("31.00")).lowStockThreshold(10).verified(true)
                .verifiedAt(LocalDateTime.now()).lastUpdated(LocalDateTime.now()).build(),
            Inventory.builder().pharmacy(coimbatorePHC).medicineVariant(novamox)
                .quantity(60).price(new BigDecimal("64.50")).lowStockThreshold(5).verified(true)
                .verifiedAt(LocalDateTime.now()).lastUpdated(LocalDateTime.now()).build(),

            Inventory.builder().pharmacy(salemRural).medicineVariant(calpol)
                .quantity(40).price(new BigDecimal("27.50")).lowStockThreshold(5).verified(true)
                .verifiedAt(LocalDateTime.now()).lastUpdated(LocalDateTime.now()).build(),

            Inventory.builder().pharmacy(chennaiGeneric).medicineVariant(dolo)
                .quantity(400).price(new BigDecimal("12.50")).lowStockThreshold(20).verified(true)
                .verifiedAt(LocalDateTime.now()).lastUpdated(LocalDateTime.now()).build(),
            Inventory.builder().pharmacy(chennaiGeneric).medicineVariant(glycomet)
                .quantity(250).price(new BigDecimal("8.00")).lowStockThreshold(15).verified(true)
                .verifiedAt(LocalDateTime.now()).lastUpdated(LocalDateTime.now()).build(),

            Inventory.builder().pharmacy(erodeKendra).medicineVariant(calpol)
                .quantity(200).price(new BigDecimal("11.50")).lowStockThreshold(10).verified(true)
                .verifiedAt(LocalDateTime.now()).lastUpdated(LocalDateTime.now()).build(),

            Inventory.builder().pharmacy(salemPHC).medicineVariant(dolo)
                .quantity(300).price(new BigDecimal("30.00")).lowStockThreshold(15).verified(true)
                .verifiedAt(LocalDateTime.now()).lastUpdated(LocalDateTime.now()).build(),
            Inventory.builder().pharmacy(salemPHC).medicineVariant(novamox)
                .quantity(80).price(new BigDecimal("62.00")).lowStockThreshold(5).verified(true)
                .verifiedAt(LocalDateTime.now()).lastUpdated(LocalDateTime.now()).build()
        ));

        System.out.println("MediFind: Database seeding complete! Seeded users, pharmacies, medicines, variants & inventory.");
    }
}
