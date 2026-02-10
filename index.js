import express from "express";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();


const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ 
  model: "gemini-1.5-pro" 
});
const app = express();
app.use(express.json());

const OFFICIAL_EMAIL = "sanyam2520.be23@chitkara.edu.in";


const fibonacci = (n) => {
  const result = [0, 1];
  for (let i = 2; i < n; i++) {
    result.push(result[i - 1] + result[i - 2]);
  }
  return result.slice(0, n);
};

const isPrime = (num) => {
  if (num < 2) return false;
  for (let i = 2; i * i <= num; i++) {
    if (num % i === 0) return false;
  }
  return true;
};

const gcd = (a, b) => {
  while (b !== 0) {
    [a, b] = [b, a % b];
  }
  return a;
};

const lcm = (a, b) => (a * b) / gcd(a, b);


app.get("/health", (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: OFFICIAL_EMAIL
  });
});

app.post("/bfhl", async (req, res) => {
  try {
    if (!req.body || typeof req.body !== "object") {
      return res.status(400).json({ is_success: false, message: "Invalid request body" });
    }

    const keys = Object.keys(req.body);
    if (keys.length !== 1) {
      return res.status(400).json({ is_success: false, message: "Request must contain exactly one key" });
    }

    const key = keys[0];
    const value = req.body[key];
    let data;

    switch (key) {
      case "fibonacci":
        if (!Number.isInteger(value) || value < 0) throw new Error("Fibonacci input must be a non-negative integer");
        data = fibonacci(value);
        break;

      case "prime":
        if (!Array.isArray(value)) throw new Error("Prime input must be an array");
        data = value.filter((n) => Number.isInteger(n) && isPrime(n));
        break;

      case "lcm":
        if (!Array.isArray(value) || value.length === 0) throw new Error("LCM input must be a non-empty array");
        data = value.reduce((a, b) => lcm(a, b));
        break;

      case "hcf":
        if (!Array.isArray(value) || value.length === 0) throw new Error("HCF input must be a non-empty array");
        data = value.reduce((a, b) => gcd(a, b));
        break;

      case "AI":
        if (typeof value !== "string" || value.trim() === "") {
          throw new Error("AI input must be a non-empty string");
        }

        try {
          const result = await model.generateContent(`Answer in one word: ${value}`);
          const response = await result.response;
          const text = response.text().trim();
          
          data = text || "Unknown";
        } catch (aiError) {
          console.error("Gemini Error Details:", aiError);
          throw new Error(`AI Service Error: ${aiError.message}`);
        }
        break;

      default:
        return res.status(400).json({ is_success: false, message: "Invalid key provided" });
    }

    return res.status(200).json({
      is_success: true,
      official_email: OFFICIAL_EMAIL,
      data
    });

  } catch (error) {
    return res.status(400).json({
      is_success: false,
      message: error.message
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});