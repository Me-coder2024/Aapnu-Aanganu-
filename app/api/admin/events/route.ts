import { NextRequest, NextResponse } from "next/server";
import { adminIdentity } from "@/lib/auth";
import { getServiceClient } from "@/lib/supabase/admin";
export const dynamic = "force-dynamic";
export const maxDuration = 300;
export async function GET(request: NextRequest) {
  const admin = await adminIdentity();
  if (!admin) return new NextResponse(null, { status: 401 });
  const db = getServiceClient();
  const encoder = new TextEncoder();
  let close = () => {};
  const stream = new ReadableStream({
    start(controller) {
      let stopped = false;
      const channel = db.channel(`bookings-${crypto.randomUUID()}`);
      const stop = () => {
        if (stopped) return;
        stopped = true;
        clearInterval(heartbeat);
        void db.removeChannel(channel);
        try {
          controller.close();
        } catch {}
      };
      close = stop;
      const authorized = async () => {
        if (admin.identity.expiresAt <= Date.now() / 1000) {
          stop();
          return false;
        }
        const { data, error } = await db
          .from("admin_access")
          .select("id")
          .eq("email", admin.identity.email)
          .maybeSingle();
        if (error || !data) {
          stop();
          return false;
        }
        return true;
      };
      channel
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "bookings" },
          async () => {
            if ((await authorized()) && !stopped)
              controller.enqueue(
                encoder.encode('event: booking\ndata: {"new":true}\n\n'),
              );
          },
        )
        .subscribe();
      const heartbeat = setInterval(async () => {
        if ((await authorized()) && !stopped)
          controller.enqueue(encoder.encode(": heartbeat\n\n"));
      }, 15000);
      controller.enqueue(encoder.encode(": connected\n\n"));
      request.signal.addEventListener("abort", stop, { once: true });
    },
    cancel() {
      close();
    },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
