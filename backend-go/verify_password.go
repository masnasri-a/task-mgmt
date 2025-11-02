package main

import (
	"fmt"

	"golang.org/x/crypto/bcrypt"
)

func main() {
	// Password yang seharusnya
	password := "admin123"
	
	// Hash yang baru disimpan di database  
	storedHash := "$2a$10$RBslOnCN7d0L1poc84ykTet37aA9RNPKwjuFnS80HX6idp1XHj84C"
	
	// Test verifikasi password
	err := bcrypt.CompareHashAndPassword([]byte(storedHash), []byte(password))
	if err != nil {
		fmt.Printf("❌ Password verification failed: %v\n", err)
	} else {
		fmt.Printf("✅ Password verification successful! 'admin123' matches the stored hash\n")
		fmt.Printf("🔑 You can now login with: admin@protasks.com / admin123\n")
	}
}