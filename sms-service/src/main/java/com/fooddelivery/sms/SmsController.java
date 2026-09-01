package com.fooddelivery.sms;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sms")
public class SmsController {
    private final SmsService service;

    public SmsController(SmsService service) {
        this.service = service;
    }

    @PostMapping("/send")
    @ResponseStatus(HttpStatus.CREATED)
    public SmsResponse send(@Valid @RequestBody SmsRequest r) {
        return service.send(r);
    }

    @GetMapping
    public List<SmsResponse> list() {
        return service.list();
    }
}
