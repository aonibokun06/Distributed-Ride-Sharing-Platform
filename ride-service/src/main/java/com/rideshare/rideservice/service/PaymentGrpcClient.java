package com.rideshare.rideservice.service;

import com.rideshare.payment.PaymentServiceGrpc;
import com.rideshare.payment.ProcessPaymentRequest;
import com.rideshare.payment.ProcessPaymentResponse;
import com.rideshare.payment.PaymentMethod;
import io.grpc.ManagedChannel;
import io.grpc.ManagedChannelBuilder;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.annotation.PostConstruct;
import javax.annotation.PreDestroy;

@Service
@Slf4j
public class PaymentGrpcClient {

    @Value("${payment.service.host:payment-service}")
    private String paymentServiceHost;

    @Value("${payment.service.port:9093}")
    private int paymentServicePort;

    private ManagedChannel channel;
    private PaymentServiceGrpc.PaymentServiceBlockingStub blockingStub;

    @PostConstruct
    public void init() {
        log.info("Initializing gRPC client for payment service at {}:{}", paymentServiceHost, paymentServicePort);
        channel = ManagedChannelBuilder.forAddress(paymentServiceHost, paymentServicePort)
                .usePlaintext()
                .build();
        blockingStub = PaymentServiceGrpc.newBlockingStub(channel);
    }

    @PreDestroy
    public void shutdown() {
        if (channel != null) {
            log.info("Shutting down gRPC client for payment service");
            channel.shutdown();
        }
    }

    public ProcessPaymentResponse processPayment(String userId, String rideId, double amount) {
        try {
            log.info("Calling payment service to process payment for ride: {}, user: {}, amount: {}", 
                    rideId, userId, amount);

            ProcessPaymentRequest request = ProcessPaymentRequest.newBuilder()
                    .setUserId(userId)
                    .setRideId(rideId)
                    .setAmount(amount)
                    .setCurrency("USD")
                    .setPaymentMethod(PaymentMethod.PAYMENT_METHOD_CREDIT_CARD)
                    .setPaymentToken("auto_generated_" + System.currentTimeMillis())
                    .build();

            ProcessPaymentResponse response = blockingStub.processPayment(request);
            
            log.info("Payment processed successfully. Message: {}", response.getMessage());
            return response;

        } catch (Exception e) {
            log.error("Error calling payment service for ride: {}, user: {}", rideId, userId, e);
            throw new RuntimeException("Failed to process payment via gRPC", e);
        }
    }
}
