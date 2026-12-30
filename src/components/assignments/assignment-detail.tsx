"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  Paperclip,
  Send,
  UserRound,
} from "lucide-react";
import {
  formatMockDate,
  MOCK_NOW,
  subjects,
  teachers,
  type AssignmentStatus,
} from "@/lib/mock-data";
import {
  submitMockAssignment,
  useAssignmentRecords,
} from "@/lib/mock-data/assignment-state";
import { Card, CardHeader, IconBox } from "@/components/dashboard/ui";

const statusStyles: Record<AssignmentStatus, string> = {
  pending: "bg-[#e0e9ff] text-[#2f5fe0]",
  submitted: "bg-[#dcf5e8] text-[#17915f]",
  overdue: "bg-[#ffecd7] text-[#c87515]",
  graded: "bg-[#ebe3fb] text-[#7a4fd6]",
};

export function AssignmentDetail({ assignmentId }: { assignmentId: string }) {
  const assignmentRecords = useAssignmentRecords();
  const assignment = assignmentRecords.find((record) => record.id === assignmentId);
  const [notes, setNotes] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (!assignment) {
    throw new Error(`Assignment not found: ${assignmentId}`);
  }
  const subject = subjects.find((item) => item.id === assignment.subjectId);
  const teacher = teachers.find((item) => item.id === assignment.teacherId);
  if (!subject || !teacher) {
    throw new Error(`Assignment "${assignment.id}" has an unknown subject or teacher`);
  }

  const canSubmit = assignment.status === "pending" || assignment.status === "overdue";
  const submitted = assignment.status === "submitted" || assignment.status === "graded";

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (!notes.trim()) {
      setError("Add submission notes before submitting.");
      return;
    }
    if (!selectedFile) {
      setError("Choose a file for your mock submission.");
      return;
    }

    try {
      submitMockAssignment(assignment.id, notes, selectedFile.name, MOCK_NOW);
      setSuccess("Your assignment was submitted successfully. Its status is now Submitted.");
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "We could not save your submission. Please try again.",
      );
    }
  };

  return (
    <section className="space-y-5">
      <Link
        href="/assignments"
        className="inline-flex items-center gap-2 rounded-lg px-1 py-1 text-[12px] font-bold text-[#2f5fe0] transition hover:gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        <ArrowLeft className="size-4" />
        Back to Assignments
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4 px-1">
        <div className="flex min-w-0 items-start gap-3">
          <IconBox icon={FileText} tone={subject.tone} className="size-11" />
          <div className="min-w-0">
            <p className="text-[11px] font-bold tracking-[0.16em] text-brand uppercase">
              {subject.name} · {subject.code}
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-[30px]">
              {assignment.title}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">
              {assignment.description}
            </p>
          </div>
        </div>
        <span className={`rounded-full px-3 py-1.5 text-[11px] font-bold capitalize ${statusStyles[assignment.status]}`}>
          {assignment.status}
        </span>
      </header>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(300px,0.85fr)]">
        <div className="space-y-4">
          <Card className="p-5 sm:p-6">
            <CardHeader icon={FileText} tone="blue" title="Assignment instructions" />
            <p className="mt-4 whitespace-pre-line text-[13px] leading-6 text-ink/80">
              {assignment.instructions}
            </p>
            <div className="mt-5 flex items-center gap-2 rounded-xl bg-[#f7f8fc] px-3.5 py-3 text-[11px] font-semibold text-muted">
              <Paperclip className="size-4 shrink-0" />
              Maximum score: {assignment.maxScore} points
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <CardHeader icon={UserRound} tone="purple" title="Course and teacher" />
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-[#f7f8fc] px-3.5 py-3">
                <p className="text-[9px] font-bold tracking-wide text-muted uppercase">Subject</p>
                <p className="mt-1 text-[12px] font-bold text-ink">{subject.name}</p>
              </div>
              <div className="rounded-xl bg-[#f7f8fc] px-3.5 py-3">
                <p className="text-[9px] font-bold tracking-wide text-muted uppercase">Teacher</p>
                <p className="mt-1 text-[12px] font-bold text-ink">{teacher.name}</p>
                <p className="mt-0.5 text-[10px] text-muted">{teacher.email}</p>
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-5">
            <CardHeader icon={CalendarDays} tone="orange" title="Important dates" />
            <div className="mt-4 space-y-2.5">
              <div className="flex items-center gap-3 rounded-xl bg-[#f7f8fc] px-3.5 py-3">
                <CalendarDays className="size-4 text-muted" />
                <div>
                  <p className="text-[9px] font-bold tracking-wide text-muted uppercase">Assigned</p>
                  <p className="mt-0.5 text-[12px] font-bold text-ink">
                    {formatMockDate(assignment.assignedAt, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl bg-[#f7f8fc] px-3.5 py-3">
                <Clock3 className="size-4 text-muted" />
                <div>
                  <p className="text-[9px] font-bold tracking-wide text-muted uppercase">Due date</p>
                  <p className="mt-0.5 text-[12px] font-bold text-ink">
                    {formatMockDate(assignment.dueAt, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
                  </p>
                </div>
              </div>
              {assignment.submittedAt && (
                <div className="flex items-center gap-3 rounded-xl bg-[#dcf5e8]/60 px-3.5 py-3">
                  <CheckCircle2 className="size-4 text-[#17915f]" />
                  <div>
                    <p className="text-[9px] font-bold tracking-wide text-muted uppercase">Submitted</p>
                    <p className="mt-0.5 text-[12px] font-bold text-ink">
                      {formatMockDate(assignment.submittedAt, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </Card>

          <Card className="p-5">
            <CardHeader
              icon={submitted ? CheckCircle2 : Send}
              tone={submitted ? "green" : "pink"}
              title={submitted ? "Submission status" : "Submit your work"}
            />

            {submitted ? (
              <div className="mt-4 rounded-xl bg-[#f2fbf6] p-4">
                <p role="status" className="text-[12px] font-bold text-[#17915f]">
                  {assignment.status === "graded"
                    ? "This assignment has been submitted and graded."
                    : "This assignment has been submitted successfully."}
                </p>
                {assignment.submissionFileName && (
                  <p className="mt-2 flex items-center gap-2 text-[11px] font-medium text-ink/75">
                    <Paperclip className="size-3.5" />
                    {assignment.submissionFileName}
                  </p>
                )}
                {assignment.submissionNotes && (
                  <p className="mt-2 whitespace-pre-line text-[11px] leading-5 text-muted">
                    {assignment.submissionNotes}
                  </p>
                )}
                {assignment.score !== undefined && (
                  <p className="mt-3 text-[12px] font-bold text-ink">
                    Score: {assignment.score}/{assignment.maxScore}
                  </p>
                )}
                {success && (
                  <p className="mt-3 border-t border-[#c6ead4] pt-3 text-[11px] font-semibold text-[#17915f]">
                    {success}
                  </p>
                )}
              </div>
            ) : canSubmit ? (
              <form onSubmit={onSubmit} noValidate className="mt-4 space-y-3">
                <p className="text-[11px] leading-5 text-muted">
                  This is a local demo submission. The selected file name and notes are saved in this browser only; file contents are not uploaded or stored.
                </p>
                <label className="block">
                  <span className="mb-1.5 block text-[11px] font-bold text-ink/80">
                    Submission notes <span className="text-brand">*</span>
                  </span>
                  <textarea
                    aria-label="Submission notes"
                    aria-required="true"
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    rows={4}
                    placeholder="Add a short note about your work"
                    className="w-full resize-y rounded-xl border border-line bg-[#f9faff] px-3 py-2.5 text-[12px] leading-5 text-ink outline-none transition placeholder:text-muted focus:border-brand/50 focus:ring-2 focus:ring-brand/10"
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-[11px] font-bold text-ink/80">
                    Choose a file <span className="text-brand">*</span>
                  </span>
                  <input
                    aria-label="Choose submission file"
                    aria-required="true"
                    type="file"
                    onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
                    className="block w-full cursor-pointer rounded-xl border border-line bg-[#f9faff] text-[11px] text-muted file:mr-3 file:border-0 file:bg-[#e4ecff] file:px-3 file:py-2.5 file:text-[11px] file:font-bold file:text-[#2f5fe0] hover:file:bg-[#dbe5ff]"
                  />
                  {selectedFile && (
                    <span className="mt-1.5 block truncate text-[10px] font-medium text-muted">
                      Selected: {selectedFile.name}
                    </span>
                  )}
                </label>
                {error && (
                  <p role="alert" className="rounded-lg bg-[#fff0f3] px-3 py-2 text-[11px] font-semibold text-[#bc2451]">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 text-[12px] font-bold text-white shadow-sm transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  <Send className="size-4" />
                  Submit assignment
                </button>
              </form>
            ) : (
              <p role="status" className="mt-4 rounded-xl bg-[#f7f8fc] px-3.5 py-4 text-[11px] leading-5 text-muted">
                This assignment can no longer be submitted.
              </p>
            )}
          </Card>
        </div>
      </div>
    </section>
  );
}
