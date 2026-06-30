-- MediFind Seed Data script (DML)
-- Generated for initial setup and demonstration

-- 1. SEED SYSTEM USERS
-- Password hashes correspond to: admin123, owner123, patient123 respectively (hashed with BCrypt)
INSERT INTO users (id, name, email, phone, password, role) VALUES
('d2c67bb1-d1f5-419b-a36c-941168f18d7b', 'Admin System', 'admin@medifind.com', '9999999999', '$2a$10$eO1Ww4p25Z0iH8/edG/7f4iM1lq8sW93G7oH49O.J0S9U56', 'ADMIN'),
('a36edc92-973c-4aec-abc1-4cb859a7c3c1', 'Rakesh Patel', 'owner1@medifind.com', '9876543210', '$2a$10$eO1Ww4p25Z0iH8/edG/7f4iM1lq8sW93G7oH49O.J0S9U56', 'PHARMACY_OWNER'),
('bc74332e-c760-4965-abc2-9ee78997efd4', 'Vikram Shah', 'owner2@medifind.com', '9876543211', '$2a$10$eO1Ww4p25Z0iH8/edG/7f4iM1lq8sW93G7oH49O.J0S9U56', 'PHARMACY_OWNER'),
('c53723bf-de90-48e0-ac42-bd07c2a74c7e', 'Rahul Kumar', 'patient@medifind.com', '9876543212', '$2a$10$eO1Ww4p25Z0iH8/edG/7f4iM1lq8sW93G7oH49O.J0S9U56', 'CUSTOMER');

-- 2. SEED DOCTORS
INSERT INTO doctors (id, name, specialty, clinic_name, address, latitude, longitude, phone, active) VALUES
('d623991d-9bfc-441c-a70b-1817546e8d54', 'Dr. Aditi Sharma', 'General Physician', 'Apollo Clinic', '100 Feet Rd, Indiranagar, Bengaluru', 12.971898, 77.641596, '9886012345', TRUE),
('e738221b-cc94-4d10-b9cc-8493cfbc2191', 'Dr. Vikram Malhotra', 'Pediatrician', 'Care Kids Clinic', 'Sampige Road, Malleshwaram, Bengaluru', 12.998200, 77.568400, '9886054321', TRUE),
('f9372bd1-b847-4f11-9bc0-d129a8a7cb01', 'Dr. Rajesh Koothrapali', 'Cardiologist', 'Heart & Vascular Care', 'Nungambakkam High Rd, Chennai', 13.061200, 80.241200, '9940123456', TRUE);

-- 3. SEED PHARMACIES
INSERT INTO pharmacies (id, name, owner_id, address, city, latitude, longitude, phone, license_number, opening_time, closing_time, verified) VALUES
('608345eb-cf4e-4d67-b174-c0d355d3ae17', 'Apollo Pharmacy - Indiranagar', 'a36edc92-973c-4aec-abc1-4cb859a7c3c1', '56, 100 Feet Rd, Hal 2nd Stage, Indiranagar', 'Bengaluru', 12.971598, 77.641296, '9876543210', 'DL-AP-10023', '00:00:00', '23:59:59', TRUE),
('709210ab-e8cc-4d32-b883-d9d300e8f331', 'MedPlus Pharmacy - HSR Layout', 'bc74332e-c760-4965-abc2-9ee78997efd4', '84, 19th Main Rd, Sector 4, HSR Layout', 'Bengaluru', 12.910076, 77.640015, '9876543211', 'DL-MP-20054', '08:00:00', '22:00:00', TRUE),
('801234bc-df90-410a-b108-a890cfbd3311', 'ABC Medicals', 'a36edc92-973c-4aec-abc1-4cb859a7c3c1', '74, Siruvani Main Rd, Saibaba Colony', 'Coimbatore', 11.020500, 76.940600, '9876541111', 'DL-ABC-3011', '09:00:00', '21:00:00', TRUE),
('90b7e21a-e8f0-4a81-bc01-e289cabdf221', 'City Health Care Pharmacy', 'bc74332e-c760-4965-abc2-9ee78997efd4', '89, Race Course Rd, Race Course', 'Coimbatore', 10.999500, 76.977200, '9876542222', 'DL-CH-4100', '00:00:00', '23:59:59', TRUE),
('10b23f1d-cf4a-4a2a-bc90-e4893cfb2e01', 'Chennai Care Pharmacy', 'a36edc92-973c-4aec-abc1-4cb859a7c3c1', '112, Nungambakkam High Rd, Nungambakkam', 'Chennai', 13.061234, 80.241234, '9876543333', 'DL-CC-5002', '00:00:00', '23:59:59', TRUE),
('20df12ab-f3cf-410a-b940-d7e3bf89cd12', 'Sri Ram Medicals', 'bc74332e-c760-4965-abc2-9ee78997efd4', '104, Diwan Bahadur Rd, R.S. Puram', 'Coimbatore', 11.008400, 76.949800, '9876544444', 'DL-SRM-6022', '08:00:00', '23:00:00', TRUE),
('30ef23bc-cf81-4b19-b001-c8efd3cf4e02', 'Janaushadhi Kendra - Malleshwaram', 'd2c67bb1-d1f5-419b-a36c-941168f18d7b', '42, Sampige Rd, Malleshwaram', 'Bengaluru', 12.998200, 77.568400, '9876545555', 'DL-JK-70091', '09:00:00', '18:00:00', TRUE),
('40f345cd-ae92-411a-bc08-d8f9ca8bc302', 'Apollo Pharmacy - Peelamedu', 'a36edc92-973c-4aec-abc1-4cb859a7c3c1', '45, Avinashi Rd, Peelamedu', 'Coimbatore', 11.026800, 77.008900, '9876546666', 'DL-AP-80112', '00:00:00', '23:59:59', TRUE),
('50f9a21b-cf82-411b-ac92-f7b9cda812f8', 'Jan Aushadhi Kendra', 'bc74332e-c760-4965-abc2-9ee78997efd4', 'Government Hospital Campus, Trichy Rd', 'Coimbatore', 10.998200, 76.961600, '9876547777', 'DL-JAK-9002', '09:00:00', '20:00:00', TRUE),
('6023b91a-8c90-449e-b9b0-a3cfd29eb012', 'Janaushadhi Kendra - Adyar', 'a36edc92-973c-4aec-abc1-4cb859a7c3c1', 'Adyar Cross St, Chennai', 'Chennai', 13.006300, 80.257400, '9876548888', 'DL-JK-10022', '09:00:00', '21:00:00', TRUE),
('70d2b3c1-cf90-410a-bc91-e4cfd29ab001', 'Janaushadhi Kendra - Perundurai', 'bc74332e-c760-4965-abc2-9ee78997efd4', 'Perundurai Main Road, Erode', 'Erode', 11.274200, 77.587200, '9876549999', 'DL-JK-11003', '08:00:00', '20:00:00', TRUE),
('80b3d4f1-cf81-423a-bc01-e2cfd29ab002', 'Suramangalam PHC & Pharmacy', 'd2c67bb1-d1f5-419b-a36c-941168f18d7b', 'Suramangalam Road, Salem', 'Salem', 11.681200, 78.118900, '9876540000', 'DL-PHC-12004', '00:00:00', '23:59:59', TRUE);

-- 4. SEED MEDICINE MASTER
INSERT INTO medicine_master (id, generic_name, category, description) VALUES
('a7b837a1-c70f-484b-9cc7-7c90234d8d35', 'Paracetamol', 'Pain & Fever', 'Analgesic and antipyretic for fever, headache and mild to moderate pain relief'),
('b8c948b2-d81a-495c-ad08-8da1345d9e46', 'Metformin', 'Diabetes', 'First-line oral antidiabetic for Type 2 diabetes mellitus blood sugar control'),
('c9d059c3-e92b-4a6d-be19-9eb2456e0f57', 'Amoxicillin', 'Antibiotic', 'Broad-spectrum penicillin antibiotic for bacterial infections (throat, ear, chest)'),
('d0e160d4-f03c-4b7e-cf2a-0fc3567f1g68', 'Ibuprofen', 'Anti-inflammatory', 'NSAID for pain, fever and inflammation — arthritis, muscle pain, menstrual cramps'),
('e1f271e5-014d-4c8f-df3b-1fd4678g2h79', 'Cetirizine', 'Antihistamine', 'Second-generation H1 antihistamine for allergic rhinitis, urticaria and hay fever');

-- 5. SEED MEDICINE VARIANT
INSERT INTO medicine_variant (id, brand_name, master_id, manufacturer, strength, form, price) VALUES
('80be389d-6894-4ca7-93eb-1be4804d96a0', 'Dolo 650', 'a7b837a1-c70f-484b-9cc7-7c90234d8d35', 'Micro Labs Ltd', '650mg', 'Tablet', 30.50),
('90cf49ae-79a5-4db8-a4fc-2cf5915ea7b1', 'Crocin 650', 'a7b837a1-c70f-484b-9cc7-7c90234d8d35', 'GlaxoSmithKline', '650mg', 'Tablet', 28.00),
('00df59be-80b6-4ec9-b5fd-3cf6026fb8c2', 'Calpol 650', 'a7b837a1-c70f-484b-9cc7-7c90234d8d35', 'GlaxoSmithKline', '650mg', 'Tablet', 27.50),
('10ef69cf-91c7-4fd0-c6fe-4df7137fc9d3', 'Novamox 500', 'c9d059c3-e92b-4a6d-be19-9eb2456e0f57', 'Cipla Ltd', '500mg', 'Capsule', 65.00),
('20ff79df-02d8-4fe0-d7ff-5df8248fd0e4', 'Brufen 400', 'd0e160d4-f03c-4b7e-cf2a-0fc3567f1g68', 'Abbott India Ltd', '400mg', 'Tablet', 42.50),
('30fa89ef-13e9-40ea-e8aa-6df9359fe0f5', 'Glycomet 500', 'b8c948b2-d81a-495c-ad08-8da1345d9e46', 'USV Private Ltd', '500mg', 'Tablet', 22.00),
('40fb99ff-24fa-41fa-f9ab-7dfa460fe0f6', 'Cetrizet-10', 'e1f271e5-014d-4c8f-df3b-1fd4678g2h79', 'Sun Pharma', '10mg', 'Tablet', 18.00);

-- 6. SEED ALTERNATIVES
INSERT INTO medicine_alternatives (id, medicine_id, alternative_id) VALUES
('a0b1c2d3-e4f5-56a7-89b0-c1d2e3f4a5b6', '80be389d-6894-4ca7-93eb-1be4804d96a0', '90cf49ae-79a5-4db8-a4fc-2cf5915ea7b1'),
('b1c2d3e4-f5a6-67b8-90c1-d2e3f4a5b6c7', '90cf49ae-79a5-4db8-a4fc-2cf5915ea7b1', '80be389d-6894-4ca7-93eb-1be4804d96a0'),
('c2d3e4f5-a6b7-78c9-01d2-e3f4a5b6c7d8', '80be389d-6894-4ca7-93eb-1be4804d96a0', '00df59be-80b6-4ec9-b5fd-3cf6026fb8c2'),
('d3e4f5a6-b7c8-89d0-12e3-f4a5b6c7d8e9', '00df59be-80b6-4ec9-b5fd-3cf6026fb8c2', '80be389d-6894-4ca7-93eb-1be4804d96a0');

-- 7. SEED INVENTORY records
INSERT INTO inventory (id, pharmacy_id, medicine_variant_id, quantity, price, low_stock_threshold, verified, verified_at) VALUES
(gen_random_uuid(), '608345eb-cf4e-4d67-b174-c0d355d3ae17', '80be389d-6894-4ca7-93eb-1be4804d96a0', 150, 30.50, 10, TRUE, CURRENT_TIMESTAMP),
(gen_random_uuid(), '608345eb-cf4e-4d67-b174-c0d355d3ae17', '90cf49ae-79a5-4db8-a4fc-2cf5915ea7b1', 80, 28.00, 10, TRUE, CURRENT_TIMESTAMP),
(gen_random_uuid(), '608345eb-cf4e-4d67-b174-c0d355d3ae17', '30fa89ef-13e9-40ea-e8aa-6df9359fe0f5', 60, 22.00, 5, TRUE, CURRENT_TIMESTAMP),
(gen_random_uuid(), '608345eb-cf4e-4d67-b174-c0d355d3ae17', '10ef69cf-91c7-4fd0-c6fe-4df7137fc9d3', 40, 65.00, 5, TRUE, CURRENT_TIMESTAMP),
(gen_random_uuid(), '709210ab-e8cc-4d32-b883-d9d300e8f331', '80be389d-6894-4ca7-93eb-1be4804d96a0', 12, 29.00, 10, TRUE, CURRENT_TIMESTAMP),
(gen_random_uuid(), '709210ab-e8cc-4d32-b883-d9d300e8f331', '20ff79df-02d8-4fe0-d7ff-5df8248fd0e4', 55, 42.50, 5, TRUE, CURRENT_TIMESTAMP),
(gen_random_uuid(), '709210ab-e8cc-4d32-b883-d9d300e8f331', '40fb99ff-24fa-41fa-f9ab-7dfa460fe0f6', 90, 18.00, 5, TRUE, CURRENT_TIMESTAMP),
(gen_random_uuid(), '801234bc-df90-410a-b108-a890cfbd3311', '00df59be-80b6-4ec9-b5fd-3cf6026fb8c2', 75, 27.50, 10, TRUE, CURRENT_TIMESTAMP),
(gen_random_uuid(), '801234bc-df90-410a-b108-a890cfbd3311', '10ef69cf-91c7-4fd0-c6fe-4df7137fc9d3', 8, 63.00, 5, TRUE, CURRENT_TIMESTAMP),
(gen_random_uuid(), '90b7e21a-e8f0-4a81-bc01-e289cabdf221', '80be389d-6894-4ca7-93eb-1be4804d96a0', 200, 31.00, 20, TRUE, CURRENT_TIMESTAMP),
(gen_random_uuid(), '90b7e21a-e8f0-4a81-bc01-e289cabdf221', '30fa89ef-13e9-40ea-e8aa-6df9359fe0f5', 120, 20.00, 15, TRUE, CURRENT_TIMESTAMP),
(gen_random_uuid(), '90b7e21a-e8f0-4a81-bc01-e289cabdf221', '40fb99ff-24fa-41fa-f9ab-7dfa460fe0f6', 3, 17.00, 10, FALSE, NULL),
(gen_random_uuid(), '10b23f1d-cf4a-4a2a-bc90-e4893cfb2e01', '80be389d-6894-4ca7-93eb-1be4804d96a0', 120, 30.00, 10, TRUE, CURRENT_TIMESTAMP),
(gen_random_uuid(), '10b23f1d-cf4a-4a2a-bc90-e4893cfb2e01', '90cf49ae-79a5-4db8-a4fc-2cf5915ea7b1', 95, 27.80, 10, TRUE, CURRENT_TIMESTAMP),
(gen_random_uuid(), '20df12ab-f3cf-410a-b940-d7e3bf89cd12', '80be389d-6894-4ca7-93eb-1be4804d96a0', 85, 29.90, 10, TRUE, CURRENT_TIMESTAMP),
(gen_random_uuid(), '20df12ab-f3cf-410a-b940-d7e3bf89cd12', '00df59be-80b6-4ec9-b5fd-3cf6026fb8c2', 110, 28.00, 10, TRUE, CURRENT_TIMESTAMP),
(gen_random_uuid(), '30ef23bc-cf81-4b19-b001-c8efd3cf4e02', '80be389d-6894-4ca7-93eb-1be4804d96a0', 500, 12.50, 20, TRUE, CURRENT_TIMESTAMP),
(gen_random_uuid(), '30ef23bc-cf81-4b19-b001-c8efd3cf4e02', '30fa89ef-13e9-40ea-e8aa-6df9359fe0f5', 300, 8.00, 15, TRUE, CURRENT_TIMESTAMP),
(gen_random_uuid(), '40f345cd-ae92-411a-bc08-d8f9ca8bc302', '80be389d-6894-4ca7-93eb-1be4804d96a0', 150, 31.00, 10, TRUE, CURRENT_TIMESTAMP),
(gen_random_uuid(), '40f345cd-ae92-411a-bc08-d8f9ca8bc302', '10ef69cf-91c7-4fd0-c6fe-4df7137fc9d3', 60, 64.50, 5, TRUE, CURRENT_TIMESTAMP),
(gen_random_uuid(), '50f9a21b-cf82-411b-ac92-f7b9cda812f8', '00df59be-80b6-4ec9-b5fd-3cf6026fb8c2', 40, 27.50, 5, TRUE, CURRENT_TIMESTAMP),
(gen_random_uuid(), '6023b91a-8c90-449e-b9b0-a3cfd29eb012', '80be389d-6894-4ca7-93eb-1be4804d96a0', 400, 12.50, 20, TRUE, CURRENT_TIMESTAMP),
(gen_random_uuid(), '6023b91a-8c90-449e-b9b0-a3cfd29eb012', '30fa89ef-13e9-40ea-e8aa-6df9359fe0f5', 250, 8.00, 15, TRUE, CURRENT_TIMESTAMP),
(gen_random_uuid(), '70d2b3c1-cf90-410a-bc91-e4cfd29ab001', '00df59be-80b6-4ec9-b5fd-3cf6026fb8c2', 200, 11.50, 10, TRUE, CURRENT_TIMESTAMP),
(gen_random_uuid(), '80b3d4f1-cf81-423a-bc01-e2cfd29ab002', '80be389d-6894-4ca7-93eb-1be4804d96a0', 300, 30.00, 15, TRUE, CURRENT_TIMESTAMP),
(gen_random_uuid(), '80b3d4f1-cf81-423a-bc01-e2cfd29ab002', '10ef69cf-91c7-4fd0-c6fe-4df7137fc9d3', 80, 62.00, 5, TRUE, CURRENT_TIMESTAMP);
