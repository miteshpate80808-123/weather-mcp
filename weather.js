import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

export async function getWeather(city) {
  const apiKey = process.env.WEATHER_API_KEY;

  if (!apiKey) {
    throw new Error("WEATHER_API_KEY is not set in .env");
  }

  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

  const response = await axios.get(url);

  return {
    city,
    temperature: response.data.main.temp,
    condition: response.data.weather[0].description,
  };
}