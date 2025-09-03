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
    keywords: ["hej", "hello", "hi", "hejsa", "halløj"],
    answers: [
        "Hej med dig!", 
        "Hello there!", 
        "jamen hej med dig",
        "Hej! Hvordan går det?"]
  },
  {
    keywords: [
        "hvordan går det", "hvordan har du det", "har du det"],
    answers: [
        "Jeg har det fint, tak!", 
        "Jo tak, jeg har det rigtig fint",
        "Det går godt med mig!"]
  },
  {
    keywords: ["farvel", "bye", "ses", "hej hej"],
    answers: [
        "Farvel!", 
        "Vi ses!", 
        "Hej igen",
        "Tak for snakken!"]
  },
  {
    keywords: ["hjælp", "help"],
    answers: [
      "Jeg kan hjælpe dig med at chatte!",
      "Kom med det! Så kan jeg se hvad jeg kan gøre",
      "Spørg mig om hvad som helst!"
    ]
  },

  {
    keywords: ["hvad skal jeg spise", "jeg er sulten", "lave mad", "sulten"],
    answers: [
      "Hmmm er du mest til en ret med ris, pasta eller noget andet",
    ]
  },

  {
    keywords: ["ris"],
    answers: [
      "Hvad med butter chicken, evt med lidt naan brød ved siden af!",
    ]
  },

   {
    keywords: ["pasta"],
    answers: [
      "Jeg elsker også pasta! Hvad med omgang bolognese? du kan lave den vegetarisk hvis der ikke lige er oksekød på tilbud ;)",
    ]
  },

   {
    keywords: ["andet"],
    answers: [
      "Så bliver jeg nødt til at henvise dig til mine kollega ChatGPT...",
    ]
  }, 

  {
    keywords: [
      "vejr",
      "sol",
      "regn",
      "sne",
      "varmt",
      "koldt",
      "vinter",
      "sommer"
    ],
    answers: [
      "Vejret påvirker virkelig humøret, synes du ikke?",
      "Jeg kan ikke mærke vejret, men jeg håber det er dejligt derude!",
      "Uanset vejret, så er det altid godt vejr til at chatte! ☀️🌧️",
      "Fortæl mig om vejret - jeg lever gennem dine beskrivelser!",
      "Vejr er et evigt samtaleemne. Hvad foretrækker du?"
    ]
  },

   {
    keywords: ["tak", "mange tak", "tusind tak"],
    answers: [
      "Velbekomme! Det glæder mig at jeg kunne hjælpe! 😊",
      "Det var så lidt! Jeg er her for dig!",
      "Selv tak for den hyggelige samtale!",
      "Åh, det var ikke noget! Kom endelig igen!",
      "Tak for takken! Du er også sød! 💙"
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
  let userMessage = req.body.message.toLowerCase().trim();
   let botReply =
    "Jeg forstod ikke din besked. Prøv at spørge på en anden måde.";

  // Sanitér input FØRST
  userMessage = sanitizeInput(userMessage);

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