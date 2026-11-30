import { getStore } from "@netlify/blobs";
import { randomUUID } from "node:crypto";

export default async function handler(request: Request) {
  if (request.method !== "POST") {
    return new Response("Method not allowed.", {
      status: 405,
      headers: { Allow: "POST" },
    });
  }

  const form = await request.formData().catch(() => null);
  const value = form?.get("signature");
  const signature = typeof value === "string" ? value.trim() : "";

  if (!signature || signature.length > 160) {
    return new Response("Enter a signature between 1 and 160 characters.", {
      status: 400,
    });
  }

  try {
    await getStore("guestbook").setJSON(randomUUID(), {
      signature,
      signedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Could not save guestbook signature", error);
    return new Response("Could not save your signature. Please try again.", {
      status: 500,
    });
  }

  return new Response("Thanks for signing the guestbook!");
}