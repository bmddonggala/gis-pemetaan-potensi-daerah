package models

import "time"

type Map struct {
	ID          uint      `gorm:"primaryKey" json:"id"`
	Image       string    `gorm:"type:varchar(255)" json:"image"`
	Name        string    `gorm:"type:varchar(255)" json:"name"`
	Slug        string    `gorm:"type:varchar(255);unique" json:"slug"`
	Description string    `gorm:"type:text" json:"description"`
	Address     string    `gorm:"type:text" json:"address"`
	Latitude    string    `gorm:"type:varchar(255)" json:"latitude"`
	Longitude   string    `gorm:"type:varchar(255)" json:"longitude"`
	Geometry    string    `gorm:"type:text" json:"geometry"`
	Status      string    `gorm:"type:varchar(50);default:'active'" json:"status"`
	CategoryID  uint      `json:"category_id"`
	Category    Category  `gorm:"foreignKey:CategoryID" json:"category"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}