package config

import (
	"log"
	"os"

	"github.com/joho/godotenv"
)

type Config struct {
	DatabaseURL              string
	RedisURL                 string
	JWTSecret               string
	JWTExpirationHours      string
	RefreshExpirationDays   string
	Port                    string
	AllowedOrigins          []string
}

func LoadConfig() *Config {
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found, using environment variables")
	}

	return &Config{
		DatabaseURL:           getEnv("DATABASE_URL", "postgres://admin:secret@localhost:5432/taskdb?sslmode=disable"),
		RedisURL:             getEnv("REDIS_URL", "redis://localhost:6379"),
		JWTSecret:            getEnv("JWT_SECRET", "your-secret-key-change-in-production"),
		JWTExpirationHours:   getEnv("JWT_EXPIRATION_HOURS", "24"),
		RefreshExpirationDays: getEnv("REFRESH_EXPIRATION_DAYS", "7"),
		Port:                 getEnv("PORT", "8000"),
		AllowedOrigins:       []string{getEnv("ALLOWED_ORIGINS", "http://localhost:3000")},
	}
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}