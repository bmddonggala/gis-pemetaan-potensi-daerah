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

func GetSetting(c *gin.Context) {
	// --- Ambil settings singleton (diasumsikan ID=1)
	var setting models.Setting

	if err := database.DB.First(&setting, 1).Error; err != nil && err != gorm.ErrRecordNotFound {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "Failed to load settings",
			"errors":  helpers.TranslateErrorMessage(err),
		})
		return
	}

	// Kirimkan response sukses
	c.JSON(http.StatusCreated, structs.SuccessResponse{
		Success: true,
		Message: "Settings retrieved successfully",
		Data:    setting,
	})
}
