import { z } from "zod";
import { messageKinds, sendContactMessage } from "@/lib/contact";

// Contact form. A hidden "website" field catches simple bots.
const schema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.email(),
  kind: z.enum(messageKinds),
  details: z.string().trim().min(10).max(3000),
  website: z.string().max(0).optional(),
});

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ sent: false, error: "Check your name, email and message" }, { status: 400 });
  const { website: _, ...message } = parsed.data;
  const result = await sendContactMessage(message);
  return Response.json(result, { status: result.sent ? 200 : 503 });
}
