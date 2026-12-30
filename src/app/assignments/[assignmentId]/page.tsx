import { notFound } from "next/navigation";
import { AssignmentDetail } from "@/components/assignments/assignment-detail";
import { assignments } from "@/lib/mock-data";

export function generateStaticParams() {
  return assignments.map((assignment) => ({ assignmentId: assignment.id }));
}

export default async function AssignmentDetailPage({
  params,
}: {
  params: Promise<{ assignmentId: string }>;
}) {
  const { assignmentId } = await params;
  if (!assignments.some((assignment) => assignment.id === assignmentId)) notFound();

  return <AssignmentDetail assignmentId={assignmentId} />;
}
