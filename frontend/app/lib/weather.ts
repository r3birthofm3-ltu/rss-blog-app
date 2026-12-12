"use client";

import React, { useState, useEffect } from "react";

function SimpleWeather() {
  const [weather, setWeather] = useState<{ temperature: number } | null>(null);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(async (position) => {
      const { latitude, longitude } = position.coords;
      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&timezone=auto`,
      );
      const data = await response.json();
      setWeather(data.current_weather as { temperature: number } | null);
    });
  }, []);

  if (!weather) return React.createElement("span", null, "🌤️ Loading...");

  const temp = Math.round(weather.temperature);
  return React.createElement("span", null, `🌡️${temp}°C`);
}

export default SimpleWeather;
