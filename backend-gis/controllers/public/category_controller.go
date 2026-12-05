package public

import (
	"net/http"

	"santrikoding/backend-gis/database"
	"santrikoding/backend-gis/helpers"
	"santrikoding/backend-gis/models"
	"santrikoding/backend-gis/structs"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

func PublicCategoriesWithMaps(c *gin.Context) {
	var categories []models.Category

	// baseURL := helpers.BuildBaseURL(c)
	includeInactive := c.Query("include_inactive") == "1"

	// Preload relasi Maps. Secara default hanya map aktif.
	err := database.DB.
		Preload("Maps", func(db *gorm.DB) *gorm.DB {
			db = db.Order("id DESC")
			if !includeInactive {
				db = db.Where("status = ?", "active")
			}
			return db
		}).
		Order("name ASC").
		Find(&categories).Error

	if err != nil {
		c.JSON(http.StatusInternalServerError, structs.ErrorResponse{
			Success: false,
			Message: "Failed to fetch public categories",
			Errors:  helpers.TranslateErrorMessage(err),
		})
		return
	}

	out := make([]structs.CategoryResponse, 0, len(categories))
	for _, cat := range categories {
		item := structs.CategoryResponse{
			Id:          cat.Id,
			Name:        cat.Name,
			Slug:        cat.Slug,
			Color:       cat.Color,
			Description: cat.Description,
			Image:       cat.Image,
			Maps:        make([]structs.PublicMap, 0, len(cat.Maps)),
			CreatedAt:   cat.CreatedAt.Format("2006-01-02 15:04:05"),
			UpdatedAt:   cat.CreatedAt.Format("2006-01-02 15:04:05"),
		}
		for _, m := range cat.Maps {
			item.Maps = append(item.Maps, structs.PublicMap{
				ID:          m.ID,
				Name:        m.Name,
				Slug:        m.Slug,
				Description: m.Description,
				Address:     m.Address,
				Latitude:    m.Latitude,
				Longitude:   m.Longitude,
				Geometry:    m.Geometry, // tetap string agar FE bebas parse
				Status:      m.Status,
				Image:       m.Image,
				CategoryID:  m.CategoryID,
			})
		}
		out = append(out, item)
	}

	c.JSON(http.StatusOK, structs.SuccessResponse{
		Success: true,
		Message: "Public categories with maps retrieved successfully",
		Data:    out,
	})
}

