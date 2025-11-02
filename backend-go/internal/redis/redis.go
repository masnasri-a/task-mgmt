package redis

import (
	"context"
	"log"
	"strings"
	"time"

	"task-management-backend/internal/config"

	"github.com/redis/go-redis/v9"
)

var Client *redis.Client
var ctx = context.Background()

// InitRedis initializes the Redis connection
func InitRedis(cfg *config.Config) {
	// Parse Redis URL
	redisURL := cfg.RedisURL
	if strings.HasPrefix(redisURL, "redis://") {
		redisURL = strings.TrimPrefix(redisURL, "redis://")
	}

	opts, err := redis.ParseURL(cfg.RedisURL)
	if err != nil {
		// Fallback to basic connection
		Client = redis.NewClient(&redis.Options{
			Addr:     "localhost:6379",
			Password: "",
			DB:       0,
		})
	} else {
		Client = redis.NewClient(opts)
	}

	// Test connection
	_, err = Client.Ping(ctx).Result()
	if err != nil {
		log.Printf("Warning: Redis connection failed: %v", err)
		// Don't fail the application if Redis is not available
		return
	}

	log.Println("Redis connected successfully")
}

// GetClient returns the Redis client
func GetClient() *redis.Client {
	return Client
}

// Set stores a key-value pair with expiration
func Set(key string, value interface{}, expiration time.Duration) error {
	if Client == nil {
		return nil // Skip if Redis is not available
	}
	return Client.Set(ctx, key, value, expiration).Err()
}

// Get retrieves a value by key
func Get(key string) (string, error) {
	if Client == nil {
		return "", redis.Nil // Return nil if Redis is not available
	}
	return Client.Get(ctx, key).Result()
}

// Delete removes a key
func Delete(key string) error {
	if Client == nil {
		return nil // Skip if Redis is not available
	}
	return Client.Del(ctx, key).Err()
}

// Exists checks if a key exists
func Exists(key string) (bool, error) {
	if Client == nil {
		return false, nil // Return false if Redis is not available
	}
	result, err := Client.Exists(ctx, key).Result()
	return result > 0, err
}