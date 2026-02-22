import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ request }) => {
    try {
        const data = await request.formData();
        const email = data.get("email");

        // DEBUG: Check if the server actually received the email
        console.log("📥 Received subscription request for:", email);

        if (!email) {
            return new Response(JSON.stringify({ error: "Email is required" }), { status: 400 });
        }

        const API_KEY = import.meta.env.BEEHIIV_API_KEY;
        const PUB_ID = import.meta.env.BEEHIIV_PUB_ID;

        // DEBUG: Ensure your .env variables aren't undefined
        if (!API_KEY || !PUB_ID) {
            console.error("❌ MISSING CONFIG: Check your .env file!");
            return new Response(JSON.stringify({ error: "Server configuration error" }), { status: 500 });
        }

        const response = await fetch(`https://api.beehiiv.com/v2/publications/${PUB_ID}/subscriptions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${API_KEY}`,
            },
            body: JSON.stringify({
                email: email,
                reactivate_existing: true,
                send_welcome_email: true,
            }),
        });

        const result = await response.json();

        if (response.ok) {
            console.log("✅ beehiiv Success:", result);
            return new Response(JSON.stringify({ message: "Success" }), { status: 200 });
        } else {
            // DEBUG: Capture exactly why beehiiv rejected it (e.g., "invalid email" or "unauthorized")
            console.error("❌ beehiiv Error:", result);
            return new Response(JSON.stringify({ error: result.errors || "beehiiv rejected request" }), { status: response.status });
        }

    } catch (err) {
        console.error("💥 Server Crash:", err);
        return new Response(JSON.stringify({ error: "Internal server error" }), { status: 500 });
    }
};