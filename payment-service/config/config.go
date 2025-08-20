package config

import (
	"os"
)

type Config struct {
	Database DatabaseConfig
	HTTPPort string
	GRPCPort string
}

type DatabaseConfig struct {
	Host     string
	Port     string
	Name     string
	User     string
	Password string
	SSLMode  string
}

func Load() *Config {
	return &Config{
		Database: DatabaseConfig{
			Host:     getEnv("DB_HOST", "localhost"),
			Port:     getEnv("DB_PORT", "5432"),
			Name:     getEnv("DB_NAME", "payment_db"),
			User:     getEnv("DB_USER", "rideshare"),
			Password: getEnv("DB_PASSWORD", "rideshare123"),
			SSLMode:  getEnv("DB_SSLMODE", "disable"),
		},
		HTTPPort: getEnv("HTTP_SERVER_PORT", "8083"),
		GRPCPort: getEnv("GRPC_SERVER_PORT", "9093"),
	}
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}
