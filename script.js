//Add your OpenWeatherMap API key here
const apiKey = "1aecb3dc50d7b108a757d519849762ea";

//Select HTML element
const cityInput = document.getElementById("cityInput")
const searchBtn = document.getElementById("searchBtn")
const message = document.getElementById("message")

//Search button event
searchBtn.addEventListener("click", searchWeather)

cityInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        searchWeather()
    }
})

//Search for Weather
async function searchWeather() {
    const city = cityInput.value.trim()
    if (!city) {
        message.textContent = "Please enter a city name."
        return
    }
    if (!apiKey === "1aecb3dc50d7b108a757d519849762ea") {
        message.textContent = "Add your OpenWeatherMap API key in script.js first"
        return
    }

    message.textContent = "Loading weather information..."

    try {
        await getWeather(city)
        await getForecast(city)
        message.textContent = ""
    } catch (error) {
        message.textContent = "Unable to retrieve weather. Check the city name and API key."
        console.error(error)
    }
    cityInput.value = ""
}

// Retrieve current weather

async function getWeather(city) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`

    const response = await fetch(url)

    if (!response.ok) {
        throw new Error("Weather information not found")
    }

    const data = await response.json()

    //City and date
    document.getElementById("cityName").textContent = `${data.name}, ${data.sys.country}`

    document.getElementById("currentDate").textContent = new Date().toLocaleDateString("en-US", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        })
        //Temperature
    document.getElementById("temperature").textContent = `${Math.round(data.main.temp)} °C`
    document.getElementById("feelsLike").textContent = `Feels like ${Math.round(data.main.feels_like)} °C`

    //Weather condition
    document.getElementById("condition").textContent = data.weather[0].description

    // Weather icon
    document.getElementById("weatherIcon").src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`

    //Weather details
    document.getElementById("humidity").textContent = `${data.main.humidity} %`
    document.getElementById("wind").textContent = `${(data.wind.speed * 3.6).toFixed(1)} km/h`
    document.getElementById("visibility").textContent = `${(data.visibility / 1000).toFixed(1)} km`
    document.getElementById("pressure").textContent = `${data.main.pressure} hPa`

    //Convert sunrise and sunset using the city time zone
    document.getElementById("sunrise").textContent = formatCityTime(data.sys.sunrise, data.timezone)
    document.getElementById("sunset").textContent = formatCityTime(data.sys.sunset, data.timezone)

    formatCityTime()
}

//Format time using the city time zone offset
function formatCityTime(timestamp, timezoneOffset) {
    const cityDate = new Date((timestamp + timezoneOffset) * 1000)
    return cityDate.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "UTC"
    })
}

//Retrieve five-day forecast 

async function getForecast(city) {
    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`

    const response = await fetch(url)

    if (!response.ok) {
        throw new Error("Forecast information not found")
    }

    const data = await response.json()
        //Group forecast entries by calender date
    const dailyData = {}

    data.list.forEach((item) => {
        const date = item.dt_txt.split(" ")[0]

        if (!dailyData[date]) {
            dailyData[date] = []
        }

        dailyData[date].push(item)
    });

    const days = Object.keys(dailyData).slice(0, 5)

    const forecastContainer = document.getElementById("forecast")

    forecastContainer.innerHTML = ""
    days.forEach((date) => {
        const entries = dailyData[date]
            //Select the entry closest to midday
        const midday = entries.find((item) =>
            item.dt_txt.includes("12:00:00")) || entries[Math.floor(entries.length / 2)]

        const averageTemperature = entries.reduce((sum, item) => {
            return sum + item.main.temp
        }, 0) / entries.length

        const dayName = new Date(date + "T12:00:00").toLocaleDateString("en-US", {
            weekday: "short"
        })
        const icon = midday.weather[0].icon
        const description = midday.weather[0].description
        const card = document.createElement("div")
        card.className = "forecast-card"

        card.innerHTML = `<h3>${dayName}</h3> <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="${description}"> <p><strong>${Math.round(averageTemperature)} °C</strong></p>
        <p class="description">${description}</p>`

        forecastContainer.appendChild(card)
    })
}

// Load Addis ababa weather when the page opens
window.addEventListener("load", async() => {
    try {
        if (apiKey === "1aecb3dc50d7b108a757d519849762ea") {
            await getWeather("Addis Ababa")
            await getForecast("Addis ababa")
        } else {
            message.textContent = "Add your API key to display live weather."
        }
    } catch (error) {
        message.textContent = "Could not load the initial weather."
        console.error(error)
    }
})