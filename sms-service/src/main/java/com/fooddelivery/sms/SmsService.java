package com.fooddelivery.sms;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SmsService {
    private final SmsRepository r;

    public SmsService(SmsRepository r) {
        this.r = r;
    }

    public SmsResponse send(SmsRequest s) {
        return map(r.save(new SmsMessage(s.to(), s.message())));
    }

    public List<SmsResponse> list() {
        return r.findAll().stream().map(this::map).toList();
    }

    private SmsResponse map(SmsMessage s) {
        return new SmsResponse(s.getId(), s.getRecipient(), s.getMessage(), s.getStatus());
    }
}
