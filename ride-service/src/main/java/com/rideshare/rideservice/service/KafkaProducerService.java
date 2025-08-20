package com.rideshare.rideservice.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.SendResult;
import org.springframework.stereotype.Service;

import java.util.concurrent.CompletableFuture;

@Service
@Slf4j
public class KafkaProducerService {

    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;

    @Value("${kafka.bootstrap-servers:kafka:29092}")
    private String bootstrapServers;

    public KafkaProducerService(KafkaTemplate<String, String> kafkaTemplate, ObjectMapper objectMapper) {
        this.kafkaTemplate = kafkaTemplate;
        this.objectMapper = objectMapper;
    }

    public void publishRideEvent(String eventType, Object eventData) {
        try {
            String topic = "ride-events";
            String message = objectMapper.writeValueAsString(createEvent(eventType, eventData));
            
            CompletableFuture<SendResult<String, String>> future = kafkaTemplate.send(topic, message);
            
            future.whenComplete((result, ex) -> {
                if (ex == null) {
                    log.info("Ride event published successfully: {} to topic: {}", eventType, topic);
                } else {
                    log.error("Failed to publish ride event: {} to topic: {}", eventType, topic, ex);
                }
            });
            
        } catch (Exception e) {
            log.error("Error publishing ride event: {}", eventType, e);
        }
    }

    private EventMessage createEvent(String eventType, Object eventData) {
        return EventMessage.builder()
                .type(eventType)
                .data(eventData)
                .timestamp(System.currentTimeMillis())
                .build();
    }

    // Event message wrapper
    public static class EventMessage {
        private String type;
        private Object data;
        private long timestamp;

        public EventMessage() {}

        public EventMessage(String type, Object data, long timestamp) {
            this.type = type;
            this.data = data;
            this.timestamp = timestamp;
        }

        public static EventMessageBuilder builder() {
            return new EventMessageBuilder();
        }

        public String getType() {
            return type;
        }

        public void setType(String type) {
            this.type = type;
        }

        public Object getData() {
            return data;
        }

        public void setData(Object data) {
            this.data = data;
        }

        public long getTimestamp() {
            return timestamp;
        }

        public void setTimestamp(long timestamp) {
            this.timestamp = timestamp;
        }

        public static class EventMessageBuilder {
            private String type;
            private Object data;
            private long timestamp;

            EventMessageBuilder() {}

            public EventMessageBuilder type(String type) {
                this.type = type;
                return this;
            }

            public EventMessageBuilder data(Object data) {
                this.data = data;
                return this;
            }

            public EventMessageBuilder timestamp(long timestamp) {
                this.timestamp = timestamp;
                return this;
            }

            public EventMessage build() {
                return new EventMessage(type, data, timestamp);
            }
        }
    }
}
