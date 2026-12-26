import { notFound, permanentRedirect } from "next/navigation";
import { JobPage } from "@/careers-site/job-page";
import { findPosting, movedTo, postingMetadata } from "@/careers-site/routes";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  return postingMetadata((await params).slug);
}

export default async function CareersJobPage({ params }: Props) {
  const { slug } = await params;
  const found = await findPosting(slug);
  if (!found) {
    const path = await movedTo(slug);
    if (path) permanentRedirect(path);
    notFound();
  }
  return <JobPage {...found} />;
}
