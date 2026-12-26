import { jobVideo } from "@/careers-site/video";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  return jobVideo(request, (await params).slug);
}
