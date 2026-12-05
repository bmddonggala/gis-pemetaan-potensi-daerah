package main

import (
	"santrikoding/backend-gis/config"
	"santrikoding/backend-gis/database"
	"santrikoding/backend-gis/database/seeders"
	"santrikoding/backend-gis/routes"
)

func main() {

	//load config .env
	config.LoadEnv()

	//inisialisasi database
	database.InitDB()

	//run seeders
	seeders.Seed()

	//setup router
	r := routes.SetupRouter()

	//mulai server
	r.Run(":" + config.GetEnv("APP_PORT", "3000"))
}
