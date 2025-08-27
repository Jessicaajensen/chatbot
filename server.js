import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const app = express();

// Brug __dirname i ES-moduler
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function sanitizeInput(input) {
  if (typeof input !== "string") return "";

  return input
    .replace(/[<>]/g, "") // Fjerner < og > (forebygger HTML-tags)
    .replace(/javascript:/gi, "") // Fjerner javascript: links
    .replace(/on\w+=/gi, "") // Fjerner event handlers som onclick=
    .trim(); // Fjerner whitespace i start og slut
}

// Alternativ mere grundig version:
function sanitizeInputAdvanced(input) {
  if (typeof input !== "string") return "";

  return input
    .replace(/[<>'"]/g, "") // Fjerner potentielt farlige tegn
    .replace(/script/gi, "") // Fjerner "script" ord
    .slice(0, 500) // Begræns længde til 500 tegn
    .trim();
}

const responses = [
  {
    keywords: ["hej", "hello", "hi"],
    answers: ["Hej med dig!", "Hello there!", "Hej! Hvordan går det?"]
  },
  {
    keywords: ["hvordan går det", "hvordan har du det"],
    answers: ["Jeg har det fint, tak!", "Det går godt med mig!"]
  },
  {
    keywords: ["farvel", "bye", "ses"],
    answers: ["Farvel!", "Vi ses!", "Tak for snakken!"]
  },
  {
    keywords: ["hjælp", "help"],
    answers: [
      "Jeg kan hjælpe dig med at chatte!",
      "Spørg mig om hvad som helst!"
    ]
  }
];

// Gør CSS-filer fra 'public' tilgængelige
app.use(express.static(path.join(__dirname, "public")));

app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));

const messages = [];

app.get("/", (req, res) => {
  res.render("index", { messages, botReply: "" });
});

app.post("/chat", (req, res) => {
  let userMessage = req.body.message;

  // Sanitér input FØRST
  userMessage = sanitizeInput(userMessage);

  let botReply = "";
  let error = "";

  // Validér input
  if (!userMessage || userMessage.trim() === "") {
    error = "Du skal skrive en besked!";
    botReply = "Skriv en besked for at chatte!";
  } else if (userMessage.length < 2) {
    error = "Beskeden skal være mindst 2 tegn lang!";
    botReply = "Din besked er for kort. Prøv igen!";
  } else if (userMessage.length > 500) {
    error = "Beskeden er for lang (max 500 tegn)!";
    botReply = "Din besked er for lang. Prøv at gøre den kortere!";
  } else {
    // Normal chat-logik her...
    const lowerMessage = userMessage.toLowerCase();
    let foundResponse = false;

    for (let response of responses) {
      for (let keyword of response.keywords) {
        if (lowerMessage.includes(keyword)) {
          const randomIndex = Math.floor(
            Math.random() * response.answers.length
          );
          botReply = response.answers[randomIndex];
          foundResponse = true;
          break;
        }
      }
      if (foundResponse) break;
    }

    if (!foundResponse) {
      botReply = `Du skrev: "${userMessage}". Prøv at skrive "hej" eller "hjælp"!`;
    }

    // Gem beskederne kun hvis der ikke er fejl
    if (!error) {
      messages.push({ sender: "Bruger", text: userMessage });
      messages.push({ sender: "Bot", text: botReply });
    }
  }

  res.render("index", { messages, botReply, error });
});

app.listen(3000, () => console.log("Server running at http://localhost:3000"));