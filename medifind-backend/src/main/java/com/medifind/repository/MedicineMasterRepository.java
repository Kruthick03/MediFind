package com.medifind.repository;

import com.medifind.entity.MedicineMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.UUID;

@Repository
public interface MedicineMasterRepository extends JpaRepository<MedicineMaster, UUID> {
}
