package com.rideshare.rideservice.dto;

import com.rideshare.rideservice.entity.Ride;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class RideResponse {
    private String id;
    private String userId;
    private String driverId;
    private String pickupLocation;
    private String destinationLocation;
    private String status;
    private Double fare;
    private String rideType;
    private LocalDateTime requestedAt;
    private LocalDateTime startedAt;
    private LocalDateTime completedAt;
    private LocalDateTime cancelledAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    public static RideResponse fromEntity(Ride ride) {
        RideResponse response = new RideResponse();
        response.setId(ride.getId());
        response.setUserId(ride.getUserId());
        response.setDriverId(ride.getDriverId());
        response.setPickupLocation(ride.getPickupLocation());
        response.setDestinationLocation(ride.getDestinationLocation());
        response.setStatus(ride.getStatus().name());
        response.setFare(ride.getFare());
        response.setRideType(ride.getRideType());
        response.setRequestedAt(ride.getRequestedAt());
        response.setStartedAt(ride.getStartedAt());
        response.setCompletedAt(ride.getCompletedAt());
        response.setCancelledAt(ride.getCancelledAt());
        response.setCreatedAt(ride.getCreatedAt());
        response.setUpdatedAt(ride.getUpdatedAt());
        
        return response;
    }
}
