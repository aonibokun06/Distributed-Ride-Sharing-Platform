package com.rideshare.rideservice.controller;

import com.rideshare.rideservice.dto.RequestRideRequest;
import com.rideshare.rideservice.dto.RideResponse;
import com.rideshare.rideservice.service.RideService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/rides")
@RequiredArgsConstructor
@Slf4j
public class RideController {
    
    private final RideService rideService;
    
    @GetMapping
    public ResponseEntity<List<RideResponse>> getAllRides() {
        log.info("REST API: Getting all rides");
        List<RideResponse> rides = rideService.getAllRides();
        return ResponseEntity.ok(rides);
    }
    
    @PostMapping
    public ResponseEntity<RideResponse> requestRide(@Valid @RequestBody RequestRideRequest request) {
        log.info("REST API: Requesting ride for user: {}", request.getUserId());
        RideResponse ride = rideService.requestRide(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ride);
    }
    
    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("Ride Service is running!");
    }
}
