import { notFound } from "next/navigation";
import { ClassDetail } from "@/components/classes/class-detail";
import { getClassCatalog, getClassOverview } from "@/lib/mock-data";

export function generateStaticParams() {
  return getClassCatalog().map((classItem) => ({ classId: classItem.id }));
}

export default async function ClassDetailPage({
  params,
}: {
  params: Promise<{ classId: string }>;
}) {
  const { classId } = await params;
  const classItem = getClassOverview(classId);
  if (!classItem) notFound();

  return <ClassDetail classItem={classItem} />;
}
