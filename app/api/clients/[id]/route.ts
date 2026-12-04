import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getAdminSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { pickClientPayload } from "@/lib/client-payload";
import Client from "@/models/Client";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid client ID." }, { status: 400 });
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
    const client = await Client.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
    }).lean();

    if (!client) {
      return NextResponse.json({ error: "Client not found." }, { status: 404 });
    }

    return NextResponse.json({ client });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update client.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
