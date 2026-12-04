import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { pickClientPayload } from "@/lib/client-payload";
import Client from "@/models/Client";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const clients = await Client.find({}).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ clients });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load clients.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const payload = pickClientPayload(body);

    if (!payload.clientName || !payload.businessName || !payload.phone) {
      return NextResponse.json(
        {
          error: "Client name, business name, and phone number are required.",
        },
        { status: 400 }
      );
    }

    await connectDB();
    const client = await Client.create(payload);

    return NextResponse.json({ client }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to save client.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
