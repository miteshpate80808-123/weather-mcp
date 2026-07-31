import readline from "readline";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { getWeather } from "./weather.js";

const server = new McpServer({
  name: "weather-server",
  version: "1.0.0",
});

async function promptCityIfNeeded() {
  const suppliedCity = process.argv[2];
  if (suppliedCity) {
    return suppliedCity;
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const city = await new Promise((resolve) => {
    rl.question("Enter a city name (or press Enter to start server): ", resolve);
  });

  rl.close();
  return city?.trim() || null;
}

async function runWeatherSearchCommand() {
  const city = await promptCityIfNeeded();
  if (!city) {
    return false;
  }

  try {
    const weather = await getWeather(city);
    console.log(`📍 ${weather.city}\n🌡 Temperature: ${weather.temperature}°C\n☁ Condition: ${weather.condition}`);
    return true;
  } catch (err) {
    console.error(`❌ Error: ${err.message}`);
    process.exit(1);
  }
}

// Register the weather tool
server.registerTool(
  "getWeather",
  {
    title: "Get Weather",
    description: "Get current weather for a city",
    inputSchema: z.object({
      city: z.string().describe("Name of the city"),
    }),
  },
  async ({ city }) => {
    try {
      const weather = await getWeather(city);

      return {
        content: [
          {
            type: "text",
            text: `📍 ${weather.city}\n🌡 Temperature: ${weather.temperature}°C\n☁ Condition: ${weather.condition}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `❌ Error: ${error.message}`,
          },
        ],
      };
    }
  }
);

async function main() {
  console.error("🚀 Starting Weather MCP Server...");

  const transport = new StdioServerTransport();

  await server.connect(transport);

  console.error("✅ Weather MCP Server is running and waiting for requests...");
}

async function start() {
  if (!(await runWeatherSearchCommand())) {
    await main();
  }
}

start().catch((err) => {
  console.error("❌ Failed to start server:", err);
  process.exit(1);
});


