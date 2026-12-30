"use client";

import { useSyncExternalStore } from "react";
import { assignments } from "./academic";
import { MOCK_NOW, studentProfile } from "./core";
import type { Assignment } from "./types";
import {
  readLocalStorage,
  writeLocalStorage,
} from "@/lib/storage/local-storage";

const assignmentStorageKey = "eduportal.assignment-submissions.v1";
const assignmentStateEvent = "eduportal:assignment-state-updated";

interface StoredSubmission {
  submittedAt: string;
  notes: string;
  fileName: string;
}

type StoredSubmissions = Record<string, StoredSubmission>;

const baseAssignmentSnapshot = assignments;
let assignmentSnapshot = baseAssignmentSnapshot;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseStoredSubmissions(value: unknown): StoredSubmissions {
  if (!isRecord(value)) throw new TypeError("Stored assignment submissions must be an object");

  const knownIds = new Set(assignments.map((assignment) => assignment.id));
  const parsed: StoredSubmissions = {};
  for (const [id, submission] of Object.entries(value)) {
    if (!knownIds.has(id)) throw new Error(`Stored submission references unknown assignment: ${id}`);
    if (!isRecord(submission)) throw new TypeError(`Stored submission for ${id} is invalid`);
    const { submittedAt, notes, fileName } = submission;
    if (
      typeof submittedAt !== "string" ||
      !Number.isFinite(Date.parse(submittedAt)) ||
      typeof notes !== "string" ||
      !notes.trim() ||
      typeof fileName !== "string" ||
      !fileName.trim()
    ) {
      throw new TypeError(`Stored submission for ${id} is incomplete`);
    }
    parsed[id] = { submittedAt, notes, fileName };
  }
  return parsed;
}

function readStoredSubmissions(): StoredSubmissions {
  return readLocalStorage(assignmentStorageKey, parseStoredSubmissions) ?? {};
}

function mergeSubmissions(submissions: StoredSubmissions): Assignment[] {
  return assignments.map((assignment) => {
    const submission = submissions[assignment.id];
    if (!submission || assignment.status === "graded") return assignment;
    return {
      ...assignment,
      status: "submitted",
      submittedAt: submission.submittedAt,
      submissionNotes: submission.notes,
      submissionFileName: submission.fileName,
    };
  });
}

function refreshAssignmentSnapshot(): void {
  assignmentSnapshot = mergeSubmissions(readStoredSubmissions());
}

function notifyAssignmentSnapshot(): void {
  window.dispatchEvent(new Event(assignmentStateEvent));
}

function subscribeToAssignments(onStoreChange: () => void): () => void {
  const refreshAndNotify = () => {
    refreshAssignmentSnapshot();
    onStoreChange();
  };
  refreshAssignmentSnapshot();
  window.addEventListener(assignmentStateEvent, refreshAndNotify);
  window.addEventListener("storage", refreshAndNotify);
  return () => {
    window.removeEventListener(assignmentStateEvent, refreshAndNotify);
    window.removeEventListener("storage", refreshAndNotify);
  };
}

export function getAssignmentSnapshot(): Assignment[] {
  return assignmentSnapshot;
}

export function getServerAssignmentSnapshot(): Assignment[] {
  return baseAssignmentSnapshot;
}

export function useAssignmentRecords(): Assignment[] {
  return useSyncExternalStore(
    subscribeToAssignments,
    getAssignmentSnapshot,
    getServerAssignmentSnapshot,
  );
}

export function submitMockAssignment(
  assignmentId: string,
  notes: string,
  fileName: string,
  submittedAt = MOCK_NOW,
): Assignment {
  const assignment = assignments.find((item) => item.id === assignmentId);
  if (!assignment || assignment.studentId !== studentProfile.id) {
    throw new Error("This assignment is not available for the current student");
  }
  if (assignment.status === "submitted" || assignment.status === "graded") {
    throw new Error("This assignment has already been submitted");
  }
  if (!notes.trim()) throw new Error("Add submission notes before submitting");
  if (!fileName.trim()) throw new Error("Choose a file for your mock submission");
  if (!Number.isFinite(Date.parse(submittedAt))) {
    throw new Error("The mock submission time is invalid");
  }

  const storedSubmissions = readStoredSubmissions();
  storedSubmissions[assignmentId] = {
    submittedAt,
    notes: notes.trim(),
    fileName: fileName.trim(),
  };
  writeLocalStorage(assignmentStorageKey, storedSubmissions);
  refreshAssignmentSnapshot();
  notifyAssignmentSnapshot();
  return assignmentSnapshot.find((item) => item.id === assignmentId) ?? assignment;
}
