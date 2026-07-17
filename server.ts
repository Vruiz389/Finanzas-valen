import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { OAuth2Client } from "google-auth-library";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Enable large uploads for base64 ticket images
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Initialize GoogleGenAI SDK on server side
// Note: User-Agent set to "aistudio-build" for telemetry as per guidelines
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// OAuth2 client used to verify Google Sign-In tokens from the browser
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Lets the frontend know whether Google Sign-In is configured, and with which client ID,
// without ever exposing any secret (the client ID is public by design).
app.get("/api/config", (req, res) => {
  res.json({
    googleClientId: process.env.GOOGLE_CLIENT_ID || null,
  });
});

// Verifies a Google ID token (received from Google Identity Services in the browser)
// and returns the verified user info. This is the ONLY trustworthy way to confirm
// someone really owns the Gmail account they're signing in with.
app.post("/api/auth/google", async (req, res) => {
  try {
    if (!process.env.GOOGLE_CLIENT_ID) {
      return res.status(500).json({
        error: "El inicio de sesión con Google todavía no está configurado en el servidor.",
      });
    }

    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({ error: "Falta el token de Google." });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload || !payload.email) {
      return res.status(401).json({ error: "No se pudo verificar la cuenta de Google." });
    }

    return res.json({
      email: payload.email.toLowerCase(),
      name: payload.name || payload.email.split("@")[0],
      avatarUrl: payload.picture || undefined,
      emailVerified: !!payload.email_verified,
    });
  } catch (error: any) {
    console.error("Error al verificar el inicio de sesión con Google:", error);
    return res.status(401).json({ error: "No se pudo verificar la cuenta de Google." });
  }
});

// API endpoint to analyze a ticket/receipt image using Gemini 3.5 Flash
app.post("/api/scan-ticket", async (req, res) => {
  try {
    const { image, mimeType } = req.body;

    if (!image || !mimeType) {
      return res.status(400).json({ error: "La imagen y el tipo MIME son requeridos." });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "API Key de Gemini no configurada. Por favor, configúrala en Settings > Secrets.",
      });
    }

    // Call Gemini 3.5 Flash with multimodal receipt analysis
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          inlineData: {
            mimeType: mimeType,
            data: image,
          },
        },
        {
          text: `Analiza esta imagen de ticket, recibo o comprobante de pago/transferencia.
Determina si representa un GASTO (p.ej. ticket de compra, factura pagada, recibo de servicio) o un INGRESO (p.ej. comprobante de transferencia recibida, nómina/salario, depósito).

Clasifícalo en uno de estos dos tipos ("gasto" o "ingreso").

Elige la categoría más adecuada basándote en estas listas:
- Para gastos: comida, transporte, entretenimiento, compras, servicios, salud, otros.
- Para ingresos: salario, freelance, transferencia, venta, otros.

Devuelve la información de forma precisa. Si no logras leer algún campo, intenta estimarlo o usa "otros" o vacío, pero completa el JSON estructurado.`,
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            movementType: {
              type: "STRING",
              description: "Debe ser 'gasto' o 'ingreso' exclusivamente.",
            },
            merchant: {
              type: "STRING",
              description: "Nombre del comercio, tienda, o persona de quien proviene el pago.",
            },
            amount: {
              type: "NUMBER",
              description: "Monto total detectado en la transacción.",
            },
            category: {
              type: "STRING",
              description: "Debe ser una de las siguientes: comida, transporte, entretenimiento, compras, servicios, salud, otros (para gasto); o salario, freelance, transferencia, venta, otros (para ingreso).",
            },
            date: {
              type: "STRING",
              description: "Fecha de la transacción en formato YYYY-MM-DD. Si no la encuentras, usa la fecha actual.",
            },
          },
          required: ["movementType", "merchant", "amount", "category", "date"],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No se pudo obtener una respuesta de texto de Gemini.");
    }

    const data = JSON.parse(text.trim());
    return res.json(data);
  } catch (error: any) {
    console.error("Error al escanear ticket con Gemini:", error);
    return res.status(500).json({
      error: "No se pudo analizar el comprobante. " + (error.message || ""),
    });
  }
});

// Configure Vite middleware or static routes
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Iniciando en modo de desarrollo con Vite...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Iniciando en modo de producción...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Servidor de Finanzas+ escuchando en http://localhost:${PORT}`);
  });
}

setupVite();
