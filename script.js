```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Weather App</title>

    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
            font-family: Arial, sans-serif;
        }

        body {
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            background: linear-gradient(135deg, #4facfe, #00f2fe);
            padding: 20px;
        }

        .weather-app {
            width: 100%;
            max-width: 420px;
            background: rgba(255, 255, 255, 0.2);
            backdrop-filter: blur(15px);
            border-radius: 25px;
            padding: 30px;
            text-align: center;
            color: white;
            box-shadow: 0 15px 40px rgba(0, 0, 0, 0.2);
        }

        h1 {
            margin-bottom: 25px;
            font-size: 32px;
        }

        .search-box {
            display: flex;
            gap: 10px;
            margin-bottom: 25px;
        }

        .search-box input {
            flex: 1;
            padding: 13px;
            border: none;
            outline: none;
            border-radius: 10px;
            font-size: 15px;
        }

        .search-box button {
            padding: 13px 18px;
            border: none;
            border-radius: 10px;
            cursor: pointer;
            background: white;
            color: #1683d8;
            font-weight: bold;
        }

        .search-box button:hover {
            transform: scale(1.05);
        }

        .weather-icon {
            font-size: 70px;
            margin: 15px 0;
        }

        .temperature {
            font-size: 55px;
            font-weight: bold;
        }

        .city {
            font-size: 25px;
            margin: 10px 0;
        }

        .description {
            font-size: 18px;
            text-transform: capitalize;
            margin-bottom: 25px;
        }

        .details {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
        }

        .detail-box {
            background: rgba(255, 255, 255, 0.18);
            padding: 18px;
            border-radius: 15px;
        }

        .detail-box span {
            display: block;
            font-size: 14px;
            margin-bottom: 8px;
        }

        .detail-box strong {
            font-size: 20px;
        }

        .message {
            margin-top: 20px;
            font-size: 14px;
        }
    </style>
</head>

<body>

    <div class="weather-app">

        <h1>🌤️ Weather App</h1>

        <div class="search-box">
            <input type="text" id="cityInput" placeholder="Enter city name">
            <button onclick="getWeather()">Search</button>
        </div>

        <div id="weather">
            <div class="weather-icon">🌍</div>
            <div class="city">Search for a city</div>
            <div class="description">Get current weather information</div>
        </div>

        <div class="details">
            <div class="detail-box">
                <span>💧 Humidity</span>
                <strong id="humidity">--</strong>
            </div>

            <div class="detail-box">
                <span>💨 Wind</span>
                <strong id="wind">--</strong>
            </div>

            <div class="detail-box">
                <span>🌡️ Temperature</span>
                <strong id="temp">--</strong>
            </div>

            <div class="detail-box">
                <span>☁️ Weather</span>
                <strong id="condition">--</strong>
            </div>
        </div>

        <div class="message" id="message"></div>

    </div>

    <script>

        async function getWeather() {

            const city = document.getElementById("cityInput").value.trim();
            const message = document.getElementById("message");

            if (city === "") {
                message.textContent = "Please enter a city name.";
                return;
            }

            message.textContent = "Loading weather...";

            try {

                // Find city coordinates
                const locationResponse = await fetch(
                    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
                );

                const locationData = await locationResponse.json();

                if (!locationData.results || locationData.results.length === 0) {
                    message.textContent = "City not found.";
                    return;
                }

                const location = locationData.results[0];

                const latitude = location.latitude;
                const longitude = location.longitude;

                // Get weather
                const weatherResponse = await fetch(
                    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&timezone=auto`
                );

                const weatherData = await weatherResponse.json();
                const current = weatherData.current;

                const temperature = current.temperature_2m;
                const humidity = current.relative_humidity_2m;
                const wind = current.wind_speed_10m;
                const weatherCode = current.weather_code;

                document.querySelector(".city").textContent =
                    `${location.name}, ${location.country}`;

                document.querySelector(".temperature").textContent =
                    `${temperature}°C`;

                document.querySelector(".description").textContent =
                    getWeatherDescription(weatherCode);

                document.getElementById("humidity").textContent =
                    `${humidity}%`;

                document.getElementById("wind").textContent =
                    `${wind} km/h`;

                document.getElementById("temp").textContent =
                    `${temperature}°C`;

                document.getElementById("condition").textContent =
                    getWeatherDescription(weatherCode);

                document.querySelector(".weather-icon").textContent =
                    getWeatherIcon(weatherCode, current.is_day);

                message.textContent = "";

            } catch (error) {

                message.textContent =
                    "Unable to get weather. Please try again.";

                console.error(error);
            }
        }

        function getWeatherDescription(code) {

            if (code === 0) return "Clear sky";
            if (code === 1 || code === 2) return "Partly cloudy";
            if (code === 3) return "Cloudy";
            if (code >= 45 && code <= 48) return "Foggy";
            if (code >= 51 && code <= 57) return "Drizzle";
            if (code >= 61 && code <= 67) return "Rainy";
            if (code >= 71 && code <= 77) return "Snowy";
            if (code >= 80 && code <= 82) return "Rain showers";
            if (code >= 85 && code <= 86) return "Snow showers";
            if (code >= 95) return "Thunderstorm";

            return "Unknown weather";
        }

        function getWeatherIcon(code, isDay) {

            if (code === 0) {
                return isDay ? "☀️" : "🌙";
            }

            if (code === 1 || code === 2) return "🌤️";
            if (code === 3) return "☁️";
            if (code >= 45 && code <= 48) return "🌫️";
            if (code >= 51 && code <= 57) return "🌦️";
            if (code >= 61 && code <= 67) return "🌧️";
            if (code >= 71 && code <= 77) return "❄️";
            if (code >= 80 && code <= 82) return "🌦️";
            if (code >= 85 && code <= 86) return "🌨️";
            if (code >= 95) return "⛈️";

            return "🌍";
        }

    </script>

</body>
</html>
```
