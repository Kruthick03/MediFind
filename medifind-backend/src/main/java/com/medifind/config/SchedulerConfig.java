package com.medifind.config;

import com.medifind.service.ReservationService;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class SchedulerConfig {

    private final ReservationService reservationService;

    public SchedulerConfig(ReservationService reservationService) {
        this.reservationService = reservationService;
    }

    // Run every minute to auto-expire reservations and restore stock levels
    @Scheduled(cron = "0 * * * * ?")
    public void runReservationExpiration() {
        reservationService.expireOldReservations();
    }
}
