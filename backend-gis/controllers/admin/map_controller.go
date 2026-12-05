package admin

import (
	"net/http"
	"os"
	"path/filepath"
	"santrikoding/backend-gis/database"
	"santrikoding/backend-gis/helpers"
	"santrikoding/backend-gis/models"
	"santrikoding/backend-gis/structs"

	"github.com/gin-gonic/gin"
)

// Menampilkan semua map dengan fitur pencarian dan pagination
func FindMaps(c *gin.Context) {

	// Inisialisasi slice untuk menampung data
	var maps []models.Map
	var total int64

	// Ambil parameter search, page, limit, offset
	search, page, limit, offset := helpers.GetPaginationParams(c)
	baseURL := helpers.BuildBaseURL(c)

	// Siapkan query
	query := database.DB.Preload("Category").Model(&models.Map{})
	if search != "" {
		query = query.Where("name LIKE ?", "%"+search+"%")
	}

	// Hitung total data dan ambil data sesuai pagination
	query.Count(&total)
	err := query.Order("id desc").Limit(limit).Offset(offset).Find(&maps).Error
	if err != nil {
		c.JSON(http.StatusInternalServerError, structs.ErrorResponse{
			Success: false,
			Message: "Failed to fetch maps",
			Errors:  helpers.TranslateErrorMessage(err),
		})
		return
	}

	// Kirim response dengan struktur pagination
	helpers.PaginateResponse(c, maps, total, page, limit, baseURL, search, "List Data Maps")
}

// Menambahkan map baru
func CreateMap(c *gin.Context) {
	var req structs.MapCreateRequest

	// Validasi input
	if err := c.ShouldBind(&req); err != nil {
		c.JSON(http.StatusUnprocessableEntity, structs.ErrorResponse{
			Success: false,
			Message: "Validation Errors",
			Errors:  helpers.TranslateErrorMessage(err),
		})
		return
	}

	// Ambil file gambar dari form
	file, err := c.FormFile("image")
	if err != nil {
		c.JSON(http.StatusBadRequest, structs.ErrorResponse{
			Success: false,
			Message: "Validation Errors",
			Errors:  map[string]string{"Image": "Image is required"},
		})
		return
	}

	// Upload file menggunakan helper
	uploadResult := helpers.UploadFile(c, helpers.UploadConfig{
		File:           file,
		AllowedTypes:   []string{".jpg", ".jpeg", ".png", ".gif"},
		MaxSize:        10 << 20, // Maksimal 10MB
		DestinationDir: "public/uploads/maps",
	})
	if uploadResult.Response != nil {
		c.JSON(http.StatusBadRequest, uploadResult.Response)
		return
	}

	// Buat slug dari nama
	slug := helpers.Slugify(req.Name)

	// Cek apakah slug sudah digunakan
	var existing models.Map
	if err := database.DB.Where("slug = ?", slug).First(&existing).Error; err == nil {
		c.JSON(http.StatusUnprocessableEntity, structs.ErrorResponse{
			Success: false,
			Message: "Validation Errors",
			Errors: map[string]string{
				"slug": "Slug already exists",
			},
		})
		return
	}

	// Buat objek map (sesuai field model)
	mp := models.Map{
		Image:       uploadResult.FileName,
		Name:        req.Name,
		Slug:        slug,
		Description: req.Description,
		Address:     req.Address,
		Latitude:    req.Latitude,
		Longitude:   req.Longitude,
		Geometry:    req.Geometry,
		Status:      req.Status, // biarkan default DB jika kosong
		CategoryID:  req.CategoryID,
	}

	// Simpan map
	if err := database.DB.Create(&mp).Error; err != nil {
		c.JSON(http.StatusInternalServerError, structs.ErrorResponse{
			Success: false,
			Message: "Failed to create map",
		})
		return
	}

	// Kirim response sukses
	c.JSON(http.StatusCreated, structs.SuccessResponse{
		Success: true,
		Message: "Map created successfully",
		Data: structs.PublicMap{
			ID:          mp.ID,
			Image:       mp.Image,
			Name:        mp.Name,
			Slug:        mp.Slug,
			Description: mp.Description,
			Address:     mp.Address,
			Latitude:    mp.Latitude,
			Longitude:   mp.Longitude,
			Geometry:    mp.Geometry,
			Status:      mp.Status,
			CategoryID:  mp.CategoryID,
		},
	})
}

// Mengambil satu map berdasarkan ID
func FindMapById(c *gin.Context) {

	// Ambil parameter ID
	id := c.Param("id")

	// variable map
	var mp models.Map

	// Cari map berdasarkan ID
	if err := database.DB.First(&mp, id).Error; err != nil {
		c.JSON(http.StatusNotFound, structs.ErrorResponse{
			Success: false,
			Message: "Map not found",
			Errors:  helpers.TranslateErrorMessage(err),
		})
		return
	}

	// Kirim data map
	c.JSON(http.StatusOK, structs.SuccessResponse{
		Success: true,
		Message: "Map Found",
		Data: structs.PublicMap{
			ID:          mp.ID,
			Image:       mp.Image,
			Name:        mp.Name,
			Slug:        mp.Slug,
			Description: mp.Description,
			Address:     mp.Address,
			Latitude:    mp.Latitude,
			Longitude:   mp.Longitude,
			Geometry:    mp.Geometry,
			Status:      mp.Status,
			CategoryID:  mp.CategoryID,
		},
	})
}

// Memperbarui data map
func UpdateMap(c *gin.Context) {

	// Ambil parameter ID
	id := c.Param("id")

	// Inisialisasi map
	var mp models.Map

	// Cek apakah map dengan ID tersebut ada
	if err := database.DB.First(&mp, id).Error; err != nil {
		c.JSON(http.StatusNotFound, structs.ErrorResponse{
			Success: false,
			Message: "Map not found",
			Errors:  helpers.TranslateErrorMessage(err),
		})
		return
	}

	// struct map update request
	var req structs.MapUpdateRequest

	// Validasi input
	if err := c.ShouldBind(&req); err != nil {
		c.JSON(http.StatusUnprocessableEntity, structs.ErrorResponse{
			Success: false,
			Message: "Validation Errors",
			Errors:  helpers.TranslateErrorMessage(err),
		})
		return
	}

	// Simpan path gambar lama (jika ada)
	oldImagePath := ""
	if mp.Image != "" {
		oldImagePath = filepath.Join("public", "uploads", "maps", mp.Image)
	}

	// Jika user mengupload gambar baru
	file, err := c.FormFile("image")
	if err == nil {

		// Upload gambar baru
		uploadResult := helpers.UploadFile(c, helpers.UploadConfig{
			File:           file,
			AllowedTypes:   []string{".jpg", ".jpeg", ".png", ".gif"},
			MaxSize:        10 << 20, // 10MB
			DestinationDir: "public/uploads/maps",
		})

		// Jika upload gagal, kembalikan error
		if uploadResult.Response != nil {
			c.JSON(http.StatusBadRequest, uploadResult.Response)
			return
		}

		// Set nama file baru
		mp.Image = uploadResult.FileName
	}

	// Perbarui data
	mp.Name = req.Name
	mp.Slug = helpers.Slugify(req.Name)
	mp.Description = req.Description
	mp.Address = req.Address
	mp.Latitude = req.Latitude
	mp.Longitude = req.Longitude
	mp.Geometry = req.Geometry
	mp.Status = req.Status
	mp.CategoryID = req.CategoryID

	// Simpan perubahan ke DB
	if err := database.DB.Save(&mp).Error; err != nil {
		// Jika save gagal dan ada file baru, hapus file baru agar tidak orphan
		if file != nil && mp.Image != "" {
			newImagePath := filepath.Join("public", "uploads", "maps", mp.Image)
			_ = os.Remove(newImagePath)
		}
		c.JSON(http.StatusInternalServerError, structs.ErrorResponse{
			Success: false,
			Message: "Failed to update map",
			Errors:  helpers.TranslateErrorMessage(err),
		})
		return
	}

	// Jika ada file baru dan file lama masih ada, hapus gambar lama
	if file != nil && oldImagePath != "" {
		_ = os.Remove(oldImagePath)
	}

	// Kirim response sukses
	c.JSON(http.StatusOK, structs.SuccessResponse{
		Success: true,
		Message: "Map updated successfully",
		Data: structs.PublicMap{
			ID:          mp.ID,
			Image:       mp.Image,
			Name:        mp.Name,
			Slug:        mp.Slug,
			Description: mp.Description,
			Address:     mp.Address,
			Latitude:    mp.Latitude,
			Longitude:   mp.Longitude,
			Geometry:    mp.Geometry,
			Status:      mp.Status,
			CategoryID:  mp.CategoryID,
		},
	})
}

// Menghapus map berdasarkan ID
func DeleteMap(c *gin.Context) {

	// Ambil parameter ID
	id := c.Param("id")

	// Inisialisasi map
	var mp models.Map

	// Cek apakah data map ditemukan
	if err := database.DB.First(&mp, id).Error; err != nil {
		c.JSON(http.StatusNotFound, structs.ErrorResponse{
			Success: false,
			Message: "Map not found",
			Errors:  helpers.TranslateErrorMessage(err),
		})
		return
	}

	// Simpan path gambar untuk dihapus
	imagePath := ""
	if mp.Image != "" {
		imagePath = filepath.Join("public", "uploads", "maps", mp.Image)
	}

	// Hapus data map
	if err := database.DB.Delete(&mp).Error; err != nil {
		c.JSON(http.StatusInternalServerError, structs.ErrorResponse{
			Success: false,
			Message: "Failed to delete map",
			Errors:  helpers.TranslateErrorMessage(err),
		})
		return
	}

	// Hapus file gambar jika ada
	if imagePath != "" {
		if err := os.Remove(imagePath); err != nil && !os.IsNotExist(err) {
			// Gagal hapus gambar, tetapi data tetap dianggap berhasil dihapus
			c.JSON(http.StatusInternalServerError, structs.ErrorResponse{
				Success: false,
				Message: "Map deleted but failed to remove image",
				Errors:  map[string]string{"image": "Failed to remove image file: " + err.Error()},
			})
			return
		}
	}

	// Response sukses
	c.JSON(http.StatusOK, structs.SuccessResponse{
		Success: true,
		Message: "Map deleted successfully",
	})
}
