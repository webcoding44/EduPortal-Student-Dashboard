import { notFound } from "next/navigation";
import { ExamDetail } from "@/components/exams/exam-detail";
import { getExamCatalog, getExamDetails } from "@/lib/mock-data";

export function generateStaticParams() {
  return getExamCatalog().map(({ exam }) => ({ examId: exam.id }));
}

export default async function ExamDetailPage({
  params,
}: {
  params: Promise<{ examId: string }>;
}) {
  const { examId } = await params;
  const item = getExamDetails(examId);
  if (!item) notFound();

  return <ExamDetail item={item} />;
}
