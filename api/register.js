import crypto from "node:crypto";

const REQUIRED_FIELDS = [
  "parentName",
  "phone",
  "contactMethod",
  "childAge",
  "bringChild",
  "preferredLanguage",
];

const SHEETS_SCOPE = "https://www.googleapis.com/auth/spreadsheets";
const TOKEN_URL = "https://oauth2.googleapis.com/token";

function base64Url(input) {
  return Buffer.from(input)
    .toString("base64")
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}

function normalizePrivateKey(privateKey) {
  return privateKey
    .trim()
    .replace(/^["']|["']$/g, "")
    .replace(/\\n/g, "\n")
    .replace(/^-+BEGIN PRIVATE KEY-+/, "-----BEGIN PRIVATE KEY-----")
    .replace(/-+END PRIVATE KEY-+$/, "-----END PRIVATE KEY-----");
}

function safeCell(value) {
  if (Array.isArray(value)) {
    return value.map(safeCell).join("；");
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  const text = String(value ?? "").trim();
  return /^[=+\-@]/.test(text) ? `'${text}` : text;
}

function validateRegistration(data) {
  const missingFields = REQUIRED_FIELDS.filter((field) => !String(data[field] ?? "").trim());

  if (missingFields.length > 0) {
    return `Missing required fields: ${missingFields.join(", ")}`;
  }

  if (!data.privacyConsent || !data.childSafetyConsent) {
    return "Consent is required";
  }

  return "";
}

async function getAccessToken() {
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKey = process.env.GOOGLE_PRIVATE_KEY;

  if (!clientEmail || !privateKey) {
    throw new Error("Google service account environment variables are not configured");
  }

  const now = Math.floor(Date.now() / 1000);
  const header = {
    alg: "RS256",
    typ: "JWT",
  };
  const claimSet = {
    iss: clientEmail,
    scope: SHEETS_SCOPE,
    aud: TOKEN_URL,
    exp: now + 3600,
    iat: now,
  };

  const unsignedToken = `${base64Url(JSON.stringify(header))}.${base64Url(JSON.stringify(claimSet))}`;
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(unsignedToken);
  signer.end();

  const signature = signer
    .sign(normalizePrivateKey(privateKey), "base64")
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");

  const assertion = `${unsignedToken}.${signature}`;
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Google auth failed: ${errorText}`);
  }

  const tokenData = await response.json();
  return tokenData.access_token;
}

async function appendRegistration(data) {
  const spreadsheetId = process.env.GOOGLE_SHEET_ID;
  const sheetTab = process.env.GOOGLE_SHEET_TAB || "Registrations";

  if (!spreadsheetId) {
    throw new Error("GOOGLE_SHEET_ID is not configured");
  }

  const accessToken = await getAccessToken();
  const range = encodeURIComponent(`${sheetTab}!A:P`);
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`;

  const values = [
    [
      new Date().toISOString(),
      safeCell(data.parentName),
      safeCell(data.phone),
      safeCell(data.contactMethod),
      safeCell(data.preferredLanguage),
      safeCell(data.childAge),
      safeCell(data.bringChild),
      safeCell(data.childActivity),
      safeCell(data.selectedConcerns || []),
      safeCell(data.selectedTopics || []),
      safeCell(data.notes),
      safeCell(data.privacyConsent),
      safeCell(data.childSafetyConsent),
      safeCell(data.userAgent),
      safeCell(data.sourceUrl),
      safeCell(data.promoCode),
    ],
  ];

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ values }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Google Sheets append failed: ${errorText}`);
  }

  return response.json();
}

function getSafeError(error) {
  const message = error instanceof Error ? error.message : String(error);

  if (message.includes("GOOGLE_SHEET_ID")) {
    return "GOOGLE_SHEET_ID is not configured in Vercel.";
  }

  if (message.includes("service account environment variables")) {
    return "GOOGLE_SERVICE_ACCOUNT_EMAIL or GOOGLE_PRIVATE_KEY is not configured in Vercel.";
  }

  if (message.includes("DECODER routines") || message.includes("unsupported") || message.includes("private key")) {
    return "GOOGLE_PRIVATE_KEY is invalid. Check the Vercel value starts with -----BEGIN PRIVATE KEY----- and contains \\n line breaks.";
  }

  if (message.includes("SERVICE_DISABLED") || message.includes("Sheets API")) {
    return "Google Sheets API is disabled for the service account project.";
  }

  if (message.includes("PERMISSION_DENIED") || message.includes("caller does not have permission")) {
    return "The Google Sheet is not shared with the service account as Editor.";
  }

  if (message.includes("Unable to parse range") || message.includes("Requested entity was not found")) {
    return "The Google Sheet ID or tab name is incorrect.";
  }

  if (message.includes("Google auth failed")) {
    return "Google authentication failed. Check GOOGLE_SERVICE_ACCOUNT_EMAIL and GOOGLE_PRIVATE_KEY.";
  }

  return "Unable to save registration. Check Vercel function logs for details.";
}

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ error: "Method not allowed" });
  }

  try {
    const data = request.body || {};
    const validationError = validateRegistration(data);

    if (validationError) {
      return response.status(400).json({ error: validationError });
    }

    await appendRegistration({
      ...data,
      userAgent: request.headers["user-agent"] || "",
      sourceUrl: request.headers.referer || "",
    });

    return response.status(200).json({ ok: true });
  } catch (error) {
    console.error(error);
    return response.status(500).json({ error: getSafeError(error) });
  }
}
