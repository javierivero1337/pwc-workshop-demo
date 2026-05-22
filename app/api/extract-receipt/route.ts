import { GoogleGenAI, Type } from "@google/genai";
import {
  ACCEPTED_RECEIPT_TYPES,
  MAX_RECEIPT_SIZE_BYTES,
  buildReceiptExtractionPrompt,
  normalizeCategoryId,
  type ExtractedReceipt,
} from "@/lib/receipt-extraction";
import { todayISO } from "@/lib/format";

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return Response.json(
      { error: "Gemini API key is not configured." },
      { status: 500 },
    );
  }

  let formData: FormData;

  try {
    formData = await request.formData();
  } catch {
    return Response.json({ error: "Invalid form data." }, { status: 400 });
  }

  const file = formData.get("image");

  if (!(file instanceof File)) {
    return Response.json({ error: "No receipt image provided." }, { status: 400 });
  }

  if (!ACCEPTED_RECEIPT_TYPES.has(file.type)) {
    return Response.json(
      { error: "Upload a JPEG, PNG, WebP, or GIF receipt image." },
      { status: 400 },
    );
  }

  if (file.size > MAX_RECEIPT_SIZE_BYTES) {
    return Response.json(
      { error: "Receipt image must be 10 MB or smaller." },
      { status: 400 },
    );
  }

  const bytes = await file.arrayBuffer();
  const base64 = Buffer.from(bytes).toString("base64");
  const today = todayISO();

  try {
    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            {
              inlineData: {
                mimeType: file.type,
                data: base64,
              },
            },
            {
              text: buildReceiptExtractionPrompt(today),
            },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            description: {
              type: Type.STRING,
              description: "Merchant name and brief purchase summary",
            },
            amount: {
              type: Type.NUMBER,
              description: "Total amount paid on the receipt",
            },
            date: {
              type: Type.STRING,
              description: "Receipt date in YYYY-MM-DD format",
            },
            categoryId: {
              type: Type.STRING,
              description: "Best matching expense category ID",
            },
          },
          required: ["description", "amount", "date", "categoryId"],
        },
      },
    });

    const text = response.text;

    if (!text) {
      return Response.json(
        { error: "Could not read details from this receipt." },
        { status: 422 },
      );
    }

    const parsed = JSON.parse(text) as Partial<ExtractedReceipt>;

    if (
      typeof parsed.description !== "string" ||
      !parsed.description.trim() ||
      typeof parsed.amount !== "number" ||
      parsed.amount <= 0 ||
      typeof parsed.date !== "string" ||
      typeof parsed.categoryId !== "string"
    ) {
      return Response.json(
        { error: "Could not extract valid expense details from this receipt." },
        { status: 422 },
      );
    }

    const extracted: ExtractedReceipt = {
      description: parsed.description.trim(),
      amount: parsed.amount,
      date: parsed.date,
      categoryId: normalizeCategoryId(parsed.categoryId),
    };

    return Response.json(extracted);
  } catch (error) {
    console.error("Receipt extraction failed:", error);
    return Response.json(
      { error: "Failed to analyze receipt. Please try again." },
      { status: 500 },
    );
  }
}
