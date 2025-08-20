package com.rideshare.rideservice.repository;

import com.rideshare.rideservice.entity.Ride;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RideRepository extends JpaRepository<Ride, String> {
    // Only using basic JpaRepository methods: save(), findAll()
}
