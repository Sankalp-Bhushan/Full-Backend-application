package com.fooddelivery.sms;

import org.springframework.data.jpa.repository.JpaRepository;

public interface SmsRepository extends JpaRepository<SmsMessage, Long> {
}
