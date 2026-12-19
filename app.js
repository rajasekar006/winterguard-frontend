const el = (id) => document.getElementById(id);

// Safely update an HTML element
function setText(id, value) {
    const element = el(id);

    if (element) {
        element.textContent = value;
    } else {
        console.warn(`HTML element not found: #${id}`);
    }
}

// Safely update the risk progress bar
function updateRiskBar(score) {
    const bar = el("bar");

    if (bar) {
        const safeScore = Math.max(0, Math.min(100, Number(score)));
        bar.style.width = safeScore + "%";
    } else {
        console.warn("Risk bar element #bar is missing in HTML");
    }
}

// Search weather
const searchForm = el("search");

if (searchForm) {

    searchForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const cityInput = el("city");
        const city = cityInput ? cityInput.value.trim() : "";

        if (!city) {
            setText("status", "Please enter a city name.");
            return;
        }

        // Loading state
        setText("status", "Loading weather...");

        setText("temp", "--");
        setText("humidity", "--");
        setText("wind", "--");
        setText("risk", "--");
        setText("score", "Calculating risk...");
        setText("alert", "Checking weather conditions...");
        setText("result", "");

        updateRiskBar(0);

        try {

            // Fetch weather from backend
            const response = await fetch(
                "/api/weather?city=" + encodeURIComponent(city)
            );

            if (!response.ok) {
                throw new Error(
                    "Weather API error: " + response.status
                );
            }

            const data = await response.json();

            console.log("WEATHER API DATA:", data);

            // Extract weather information
            const weather = data.weather || data.data || {};

            // Extract risk information
            const risk = data.risk || data.riskAnalysis || {};

            const breakdown = risk.breakdown || {};

            // Weather values
            const temperature =
                weather.temp ?? weather.temperature;

            const feelsLike =
                weather.feels_like ?? weather.feelsLike;

            const humidity = weather.humidity;

            const wind =
                weather.wind ??
                weather.windSpeed ??
                weather.wind_speed ??
                weather.wind_kph;

            const visibility = weather.visibility;

            const description = weather.description;

            // Risk values
            const riskLevel =
                risk.level ??
                risk.riskLevel ??
                data.riskLevel;

            const riskScore =
                risk.score ??
                risk.riskScore ??
                data.riskScore;

            // Display temperature
            setText(
                "temp",
                temperature != null
                    ? temperature + " °C"
                    : "--"
            );

            // Display humidity
            setText(
                "humidity",
                humidity != null
                    ? humidity + "%"
                    : "--"
            );

            // Display wind speed
            setText(
                "wind",
                wind != null
                    ? wind
                    : "--"
            );

            // Display risk level
            setText(
                "risk",
                riskLevel ?? "--"
            );

            // Display risk score and progress
            if (
                riskScore != null &&
                Number.isFinite(Number(riskScore))
            ) {

                const score = Number(riskScore);

                setText(
                    "score",
                    "Risk Score: " + score + "/100"
                );

                updateRiskBar(score);

            } else {

                setText("score", "Risk score unavailable");

                updateRiskBar(0);
            }

            // Risk alert
            setText(
                "alert",
                riskLevel
                    ? "Current risk level: " + riskLevel
                    : "Risk information unavailable."
            );

            // Visibility conversion
            const visibilityKm =
                visibility != null
                    ? (Number(visibility) / 1000).toFixed(1) + " km"
                    : "--";

            // Safety recommendations
            const advice = Array.isArray(risk.advice)
                ? risk.advice.map((item, index) =>
                    `${index + 1}. ${item}`
                  ).join("\n")
                : "No recommendations available.";

            // Create weather assessment report
            const report = `
========================================
             WINTERGUARD AI
       WEATHER RISK ASSESSMENT REPORT
========================================

CITY DETAILS
----------------------------------------
City            : ${data.city || city}

WEATHER DETAILS
----------------------------------------
Weather         : ${description || "--"}
Temperature     : ${temperature ?? "--"} °C
Feels Like      : ${feelsLike ?? "--"} °C
Humidity        : ${humidity ?? "--"}%
Wind Speed      : ${wind ?? "--"}
Visibility      : ${visibilityKm}
Air Quality     : ${data.aqi ?? "--"}

RISK ASSESSMENT
----------------------------------------
Risk Score      : ${riskScore ?? "--"}/100
Risk Level      : ${riskLevel ?? "--"}

RISK BREAKDOWN
----------------------------------------
Cold Risk       : ${breakdown.coldRisk ?? "--"}
Air Risk        : ${breakdown.airRisk ?? "--"}
Wind Risk       : ${breakdown.windRisk ?? "--"}
Fog Risk        : ${breakdown.fogRisk ?? "--"}

SAFETY RECOMMENDATIONS
----------------------------------------
${advice}

========================================
REPORT INFORMATION
----------------------------------------
Data Mode       : ${data.demo ? "Demo" : "Live"}
Updated At      : ${data.updatedAt
    ? new Date(data.updatedAt).toLocaleString()
    : "--"}

========================================
          END OF WEATHER REPORT
========================================
`;

            setText("result", report);

            // Final status
            setText(
                "status",
                "Weather loaded successfully for " + city
            );

            console.log("Dashboard updated successfully!");

        } catch (error) {

            console.error("WEATHER ERROR:", error);

            setText("status", "Connection failed");

            setText(
                "alert",
                "Unable to load weather information."
            );

            setText(
                "result",
                "Error: " + error.message
            );
        }

    });

} else {
    console.error("Search form #search was not found in HTML.");
}