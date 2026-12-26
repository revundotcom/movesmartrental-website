import { notFound } from "next/navigation";
import { areaPage } from "@/careers-site/place-pages";
import { placeMetadata } from "@/careers-site/routes";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ area: string }> };

export async function generateMetadata({ params }: Props) {
  return placeMetadata((await params).area);
}

export default async function AreaPage({ params }: Props) {
  return (await areaPage((await params).area)) ?? notFound();
}
