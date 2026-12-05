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

// Menampilkan semua kategori dengan fitur pencarian dan pagination
func FindCategories(c *gin.Context) {

	// Inisialisasi slice untuk menampung data
	var categories []models.Category
	var total int64

	// Ambil parameter search, page, limit, offset
	search, page, limit, offset := helpers.GetPaginationParams(c)
	baseURL := helpers.BuildBaseURL(c)

	// Siapkan query
	query := database.DB.Model(&models.Category{})
	if search != "" {
		query = query.Where("name LIKE ?", "%"+search+"%")
	}

	// Hitung total data dan ambil data sesuai pagination
	query.Count(&total)
	err := query.Order("id desc").Limit(limit).Offset(offset).Find(&categories).Error
	if err != nil {
		c.JSON(http.StatusInternalServerError, structs.ErrorResponse{
			Success: false,
			Message: "Failed to fetch categories",
			Errors:  helpers.TranslateErrorMessage(err),
		})
		return
	}

	// Kirim response dengan struktur pagination
	helpers.PaginateResponse(c, categories, total, page, limit, baseURL, search, "List Data Categories")
}

// Menambahkan kategori baru
func CreateCategory(c *gin.Context) {
	var req structs.CategoryCreateRequest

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
		DestinationDir: "public/uploads/categories",
	})
	if uploadResult.Response != nil {
		c.JSON(http.StatusBadRequest, uploadResult.Response)
		return
	}

	// Buat slug dari nama kategori
	slug := helpers.Slugify(req.Name)

	// Cek apakah slug sudah digunakan
	var existing models.Category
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

	// Buat objek kategori (sesuai field model terbaru)
	category := models.Category{
		Name:        req.Name,
		Slug:        slug,
		Image:       uploadResult.FileName,
		Color:       req.Color,
		Description: req.Description,
	}

	// Simpan kategori
	if err := database.DB.Create(&category).Error; err != nil {
		c.JSON(http.StatusInternalServerError, structs.ErrorResponse{
			Success: false,
			Message: "Failed to create category",
		})
		return
	}

	// Kirim response sukses
	c.JSON(http.StatusCreated, structs.SuccessResponse{
		Success: true,
		Message: "Category created successfully",
		Data:    category,
	})
}

// Mengambil satu kategori berdasarkan ID
func FindCategoryById(c *gin.Context) {

	// Ambil parameter ID
	id := c.Param("id")
	var category models.Category

	// Cari kategori berdasarkan ID
	if err := database.DB.First(&category, id).Error; err != nil {
		c.JSON(http.StatusNotFound, structs.ErrorResponse{
			Success: false,
			Message: "Category not found",
			Errors:  helpers.TranslateErrorMessage(err),
		})
		return
	}

	// Kirim data kategori
	c.JSON(http.StatusOK, structs.SuccessResponse{
		Success: true,
		Message: "Category Found",
		Data:    category,
	})
}

// Memperbarui data kategori
func UpdateCategory(c *gin.Context) {

	// Ambil parameter ID
	id := c.Param("id")

	// Inisialisasi category
	var category models.Category

	// Cek apakah kategori dengan ID tersebut ada
	if err := database.DB.First(&category, id).Error; err != nil {
		c.JSON(http.StatusNotFound, structs.ErrorResponse{
			Success: false,
			Message: "Category not found",
			Errors:  helpers.TranslateErrorMessage(err),
		})
		return
	}

	// struct category update request
	var req structs.CategoryUpdateRequest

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
	if category.Image != "" {
		oldImagePath = filepath.Join("public", "uploads", "categories", category.Image)
	}

	// Jika user mengupload gambar baru
	file, err := c.FormFile("image")
	if err == nil {

		// Upload gambar baru
		uploadResult := helpers.UploadFile(c, helpers.UploadConfig{
			File:           file,
			AllowedTypes:   []string{".jpg", ".jpeg", ".png", ".gif"},
			MaxSize:        10 << 20, // 10MB
			DestinationDir: "public/uploads/categories",
		})

		// Jika upload gagal, kembalikan error
		if uploadResult.Response != nil {
			c.JSON(http.StatusBadRequest, uploadResult.Response)
			return
		}

		// Set nama file baru
		category.Image = uploadResult.FileName
	}

	// Perbarui data
	category.Name = req.Name
	category.Slug = helpers.Slugify(req.Name)
	category.Color = req.Color
	category.Description = req.Description

	// Simpan perubahan ke DB
	if err := database.DB.Save(&category).Error; err != nil {
		// Jika save gagal dan ada file baru, hapus file baru agar tidak orphan
		if file != nil && category.Image != "" {
			newImagePath := filepath.Join("public", "uploads", "categories", category.Image)
			os.Remove(newImagePath)
		}
		c.JSON(http.StatusInternalServerError, structs.ErrorResponse{
			Success: false,
			Message: "Failed to update category",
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
		Message: "Category updated successfully",
		Data:    category,
	})
}

// Menghapus kategori berdasarkan ID
func DeleteCategory(c *gin.Context) {

	// Ambil parameter ID
	id := c.Param("id")

	// Inisialisasi category
	var category models.Category

	// Cek apakah data kategori ditemukan
	if err := database.DB.First(&category, id).Error; err != nil {
		c.JSON(http.StatusNotFound, structs.ErrorResponse{
			Success: false,
			Message: "Category not found",
			Errors:  helpers.TranslateErrorMessage(err),
		})
		return
	}

	// Simpan path gambar untuk dihapus
	imagePath := ""
	if category.Image != "" {
		imagePath = filepath.Join("public", "uploads", "categories", category.Image)
	}

	// Hapus data kategori
	if err := database.DB.Delete(&category).Error; err != nil {
		c.JSON(http.StatusInternalServerError, structs.ErrorResponse{
			Success: false,
			Message: "Failed to delete category",
			Errors:  helpers.TranslateErrorMessage(err),
		})
		return
	}

	// Hapus file gambar jika ada
	if imagePath != "" {
		if err := os.Remove(imagePath); err != nil && !os.IsNotExist(err) {
			// Gagal hapus gambar, tetapi post tetap dianggap berhasil dihapus
			c.JSON(http.StatusInternalServerError, structs.ErrorResponse{
				Success: false,
				Message: "Category deleted but failed to remove image",
				Errors:  map[string]string{"image": "Failed to remove image file: " + err.Error()},
			})
			return
		}
	}

	// Response sukses
	c.JSON(http.StatusOK, structs.SuccessResponse{
		Success: true,
		Message: "Category deleted successfully",
	})
}

// Mengambil semua kategori
func FindAllCategories(c *gin.Context) {

	// Inisialisasi slice untuk menampung data categories
	var categories []models.Category

	// Ambil data category dari database
	database.DB.Find(&categories)

	// Kirimkan response sukses dengan data category
	c.JSON(http.StatusOK, structs.SuccessResponse{
		Success: true,
		Message: "Lists Data Categories",
		Data:    categories,
	})
}
