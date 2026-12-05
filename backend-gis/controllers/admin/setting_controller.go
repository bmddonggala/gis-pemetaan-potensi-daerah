package admin

import (
	"net/http"
	"santrikoding/backend-gis/database"
	"santrikoding/backend-gis/helpers"
	"santrikoding/backend-gis/models"
	"santrikoding/backend-gis/structs"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

// Mengambil satu setting berdasarkan ID
func GetSetting(c *gin.Context) {
	var setting models.Setting

	if err := database.DB.First(&setting, 1).Error; err != nil && err != gorm.ErrRecordNotFound {
		c.JSON(http.StatusInternalServerError, gin.H{
			"success": false,
			"message": "Failed to load settings",
			"errors":  helpers.TranslateErrorMessage(err),
		})
		return
	}

	c.JSON(http.StatusOK, structs.SuccessResponse{
		Success: true,
		Message: "Setting found",
		Data:    setting,
	})
}

// Memperbarui data setting
func UpdateSetting(c *gin.Context) {

	// Ambil data existing
	var setting models.Setting
	if err := database.DB.First(&setting, 1).Error; err != nil {
		c.JSON(http.StatusNotFound, structs.ErrorResponse{
			Success: false,
			Message: "Setting not found",
			Errors:  helpers.TranslateErrorMessage(err),
		})
		return
	}

	// Bind request (JSON)
	var req structs.SettingUpdateRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusUnprocessableEntity, structs.ErrorResponse{
			Success: false,
			Message: "Validation Errors",
			Errors:  helpers.TranslateErrorMessage(err),
		})
		return
	}

	// Map field ke model
	setting.Title          = req.Title
	setting.Description    = req.Description
	setting.MapCenterLat   = req.MapCenterLat
	setting.MapCenterLng   = req.MapCenterLng
	setting.MapZoom        = req.MapZoom
	setting.VillageBoundary= req.VillageBoundary

	// Simpan perubahan
	if err := database.DB.Save(&setting).Error; err != nil {
		c.JSON(http.StatusInternalServerError, structs.ErrorResponse{
			Success: false,
			Message: "Failed to update setting",
			Errors:  helpers.TranslateErrorMessage(err),
		})
		return
	}

	// Response sukses
	c.JSON(http.StatusOK, structs.SuccessResponse{
		Success: true,
		Message: "Setting updated successfully",
		Data:    setting,
	})
}
