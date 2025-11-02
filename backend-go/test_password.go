package main

import (
	"fmt"
	"log"

	"golang.org/x/crypto/bcrypt"
)

func main() {
	// Password yang digunakan dalam seeding
	password := "admin123"
	
	// Hash yang ada di database dari seeding
	storedHash := "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi"
	
	// Test verifikasi password
	err := bcrypt.CompareHashAndPassword([]byte(storedHash), []byte(password))
	if err != nil {
		fmt.Printf("❌ Password verification failed: %v\n", err)
		
		// Generate hash baru untuk password admin123
		newHash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
		if err != nil {
			log.Fatal("Failed to generate hash:", err)
		}
		fmt.Printf("✅ New hash for 'admin123': %s\n", string(newHash))
	} else {
		fmt.Printf("✅ Password verification successful!\n")
	}
	
	// Test dengan password lainnya untuk memastikan
	testPasswords := []string{"admin123", "user123", "password", "admin"}
	fmt.Println("\nTesting different passwords:")
	for _, pwd := range testPasswords {
		err := bcrypt.CompareHashAndPassword([]byte(storedHash), []byte(pwd))
		if err == nil {
			fmt.Printf("✅ '%s' matches the stored hash\n", pwd)
		} else {
			fmt.Printf("❌ '%s' does not match\n", pwd)
		}
	}
}