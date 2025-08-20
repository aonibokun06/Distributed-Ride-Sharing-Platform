package com.rideshare.rideservice.service;

import com.rideshare.rideservice.dto.RequestRideRequest;
import com.rideshare.rideservice.dto.RideResponse;
import com.rideshare.rideservice.entity.Ride;
import com.rideshare.rideservice.repository.RideRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

// Event data classes for Kafka
class RideBookingEventData {
    private String userId;
    private String userEmail;
    private String rideId;
    private String pickupLocation;
    private String dropoffLocation;
    private double estimatedPrice;
    private double estimatedDuration;

    // Getters and setters
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    
    public String getUserEmail() { return userEmail; }
    public void setUserEmail(String userEmail) { this.userEmail = userEmail; }
    
    public String getRideId() { return rideId; }
    public void setRideId(String rideId) { this.rideId = rideId; }
    
    public String getPickupLocation() { return pickupLocation; }
    public void setPickupLocation(String pickupLocation) { this.pickupLocation = pickupLocation; }
    
    public String getDropoffLocation() { return dropoffLocation; }
    public void setDropoffLocation(String dropoffLocation) { this.dropoffLocation = dropoffLocation; }
    
    public double getEstimatedPrice() { return estimatedPrice; }
    public void setEstimatedPrice(double estimatedPrice) { this.estimatedPrice = estimatedPrice; }
}

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class RideService {
    
    private final RideRepository rideRepository;
    private final PaymentGrpcClient paymentGrpcClient;
    private final KafkaProducerService kafkaProducerService;
    
    public RideResponse requestRide(RequestRideRequest request) {
        log.info("Requesting ride for user: {}", request.getUserId());
        
        // Calculate estimated fare (simplified calculation)
        double estimatedFare = calculateFare(request.getPickupLocation(), request.getDestinationLocation(), request.getRideType());
        
        Ride ride = new Ride();
        ride.setUserId(request.getUserId());
        ride.setRideType(request.getRideType());
        ride.setFare(estimatedFare);
        ride.setStatus(Ride.RideStatus.REQUESTED);
        ride.setRequestedAt(LocalDateTime.now());
        
        // Set pickup and destination locations
        ride.setPickupLocation(request.getPickupLocation());
        ride.setDestinationLocation(request.getDestinationLocation());
        
        Ride savedRide = rideRepository.save(ride);
        log.info("Ride requested successfully with ID: {}", savedRide.getId());
        
        // Call payment service via gRPC to create payment transaction
        try {
            paymentGrpcClient.processPayment(request.getUserId(), savedRide.getId(), savedRide.getFare());
            log.info("Payment transaction created successfully for ride: {}", savedRide.getId());
        } catch (Exception e) {
            log.error("Failed to create payment transaction for ride: {}", savedRide.getId(), e);
            // Note: We don't throw here to avoid failing the ride creation
            // In a real system, you might want to implement retry logic or rollback
        }
        
        // Publish ride booking event to Kafka
        try {
            RideBookingEventData eventData = new RideBookingEventData();
            eventData.setUserId(request.getUserId());
            eventData.setUserEmail("user@example.com"); // In real app, get from user service
            eventData.setRideId(savedRide.getId());
            eventData.setPickupLocation(request.getPickupLocation());
            eventData.setDropoffLocation(request.getDestinationLocation());
            eventData.setEstimatedPrice(savedRide.getFare());
            
            kafkaProducerService.publishRideEvent("RIDE_BOOKED", eventData);
            log.info("Ride booking event published for ride: {}", savedRide.getId());
        } catch (Exception e) {
            log.error("Failed to publish ride booking event for ride: {}", savedRide.getId(), e);
        }
        
        return RideResponse.fromEntity(savedRide);
    }
    
    @Transactional(readOnly = true)
    public List<RideResponse> getAllRides() {
        log.info("Fetching all rides");
        
        return rideRepository.findAll().stream()
                .map(RideResponse::fromEntity)
                .collect(Collectors.toList());
    }
    
    private double calculateFare(String pickup, String destination, String rideType) {
        // Simple fare calculation based on ride type
        double baseFare = 5.0; // Base fare
        double perKmRate = 1.5; // Rate per kilometer
        
        if ("premium".equals(rideType)) {
            perKmRate = 2.5;
            baseFare = 8.0;
        } else if ("pool".equals(rideType)) {
            perKmRate = 1.0;
            baseFare = 3.0;
        }
        
        // Simple distance estimation based on string length (mock calculation)
        double estimatedDistance = Math.abs(pickup.length() - destination.length()) + 5;
        
        return baseFare + (estimatedDistance * perKmRate);
    }
}
