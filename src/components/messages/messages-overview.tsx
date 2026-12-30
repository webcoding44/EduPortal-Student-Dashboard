"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  Inbox,
  Mail,
  MessageCircle,
  Search,
  SendHorizontal,
} from "lucide-react";
import {
  conversations,
  formatRelativeTime,
  getUnreadMessageCount,
  MOCK_NOW,
  searchRecords,
  sortRecords,
  studentProfile,
  subjects,
  teachers,
  type Conversation,
  type Message,
  type SubjectTone,
  type Teacher,
} from "@/lib/mock-data";
import {
  markConversationRead,
  sendMockMessage,
  useMessageRecords,
} from "@/lib/mock-data/message-state";
import { useToast } from "@/components/dashboard/toast";

type MessageFolder = "inbox" | "sent" | "unread";

interface ConversationSummary {
  conversation: Conversation;
  teacher: Teacher;
  subjectName: string;
  tone: SubjectTone;
  messages: Message[];
  lastMessage: Message | null;
  unreadCount: number;
}

const folderLabels: Record<MessageFolder, string> = {
  inbox: "Inbox",
  sent: "Sent Messages",
  unread: "Unread",
};

const avatarTones: Record<SubjectTone, string> = {
  pink: "bg-[#fde7ef] text-[#d92e68]",
  green: "bg-[#dcf5e8] text-[#16895a]",
  blue: "bg-[#e0e9ff] text-[#2f5fe0]",
  purple: "bg-[#ebe3fb] text-[#7041ce]",
  orange: "bg-[#ffecd7] text-[#c87515]",
};

function teacherInitials(name: string): string {
  return name
    .replace(/^(Ms\.|Mr\.|Dr\.)\s*/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function formatMessageTimestamp(value: string): string {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) throw new Error(`Invalid message time: ${value}`);
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

function Avatar({
  name,
  tone,
  student = false,
  className = "size-10",
}: {
  name: string;
  tone: SubjectTone;
  student?: boolean;
  className?: string;
}) {
  return (
    <span
      role="img"
      aria-label={name}
      className={`grid shrink-0 place-items-center rounded-full text-[11px] font-extrabold ring-2 ring-white ${className} ${
        student
          ? "bg-[#1d2748] text-white"
          : avatarTones[tone]
      }`}
    >
      {student ? studentProfile.initials : teacherInitials(name)}
    </span>
  );
}

function buildConversationSummaries(messageRecords: readonly Message[]): ConversationSummary[] {
  return conversations
    .filter((conversation) => conversation.studentId === studentProfile.id)
    .map((conversation) => {
      const teacher = teachers.find((item) => item.id === conversation.teacherId);
      const subject = subjects.find((item) => item.id === conversation.subjectId);
      if (!teacher || !subject) {
        throw new Error(`Conversation ${conversation.id} has incomplete contact details`);
      }
      const threadMessages = messageRecords
        .filter((message) => message.conversationId === conversation.id)
        .sort((left, right) => Date.parse(left.sentAt) - Date.parse(right.sentAt));
      return {
        conversation,
        teacher,
        subjectName: subject.name,
        tone: subject.tone,
        messages: threadMessages,
        lastMessage: threadMessages.at(-1) ?? null,
        unreadCount: threadMessages.filter(
          (message) => message.senderId !== studentProfile.id && message.readAt === null,
        ).length,
      };
    });
}

function conversationMatchesFolder(
  summary: ConversationSummary,
  folder: MessageFolder,
): boolean {
  if (folder === "unread") return summary.unreadCount > 0;
  if (folder === "sent") {
    return summary.messages.some((message) => message.senderId === studentProfile.id);
  }
  return summary.messages.some((message) => message.senderId !== studentProfile.id);
}

function ConversationRow({
  summary,
  selected,
  onSelect,
}: {
  summary: ConversationSummary;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={selected ? "true" : undefined}
      className={`flex w-full items-start gap-3 rounded-2xl p-3 text-left transition ${
        selected
          ? "bg-[#fff0f5] ring-1 ring-[#f8c3d4]"
          : "hover:bg-[#f5f7fc] focus-visible:bg-[#f5f7fc]"
      } focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand`}
    >
      <Avatar name={summary.teacher.name} tone={summary.tone} />
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2">
          <span className="truncate text-[13px] font-bold text-ink">{summary.teacher.name}</span>
          <span className="shrink-0 text-[10px] font-medium text-muted">
            {summary.lastMessage
              ? formatRelativeTime(summary.lastMessage.sentAt, new Date(MOCK_NOW))
              : "No messages"}
          </span>
        </span>
        <span className="mt-0.5 block truncate text-[10px] font-semibold text-[#60709b]">
          {summary.subjectName}
        </span>
        <span className="mt-1.5 flex items-center gap-2">
          <span
            className={`min-w-0 flex-1 truncate text-[11px] leading-4 ${
              summary.unreadCount ? "font-semibold text-ink" : "font-medium text-muted"
            }`}
          >
            {summary.lastMessage?.body ?? "Start a conversation"}
          </span>
          {summary.unreadCount > 0 && (
            <span className="grid size-5 shrink-0 place-items-center rounded-full bg-brand text-[10px] font-bold text-white">
              {summary.unreadCount}
            </span>
          )}
        </span>
      </span>
    </button>
  );
}

function MessageBubble({
  message,
  teacher,
  tone,
}: {
  message: Message;
  teacher: Teacher;
  tone: SubjectTone;
}) {
  const isStudent = message.senderId === studentProfile.id;
  return (
    <div className={`flex items-end gap-2.5 ${isStudent ? "justify-end" : "justify-start"}`}>
      {!isStudent && (
        <Avatar name={teacher.name} tone={tone} className="mb-5 size-7 text-[9px]" />
      )}
      <div
        className={`max-w-[84%] rounded-2xl px-4 py-3 shadow-sm sm:max-w-[75%] ${
          isStudent
            ? "rounded-br-md bg-gradient-to-br from-[#ed3e78] to-[#d92d68] text-white"
            : "rounded-bl-md border border-[#e9edf7] bg-white text-ink"
        }`}
      >
        <p className="whitespace-pre-wrap break-words text-[13px] leading-5">{message.body}</p>
        <p
          className={`mt-2 text-right text-[9px] font-semibold ${
            isStudent ? "text-white/70" : "text-muted"
          }`}
        >
          {formatMessageTimestamp(message.sentAt)}
        </p>
      </div>
      {isStudent && (
        <Avatar
          name={studentProfile.name}
          tone="blue"
          student
          className="mb-5 size-7 text-[9px]"
        />
      )}
    </div>
  );
}

export function MessagesOverview() {
  const messageRecords = useMessageRecords();
  const toast = useToast();
  const [folder, setFolder] = useState<MessageFolder>("inbox");
  const [query, setQuery] = useState("");
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [mobileConversationOpen, setMobileConversationOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [feedback, setFeedback] = useState<{ message: string; error: boolean } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const summaries = useMemo(
    () => buildConversationSummaries(messageRecords),
    [messageRecords],
  );
  const orderedSummaries = useMemo(
    () =>
      sortRecords(
        summaries.filter((summary) => conversationMatchesFolder(summary, folder)),
        (left, right) =>
          Date.parse(right.lastMessage?.sentAt ?? "") -
          Date.parse(left.lastMessage?.sentAt ?? ""),
      ),
    [folder, summaries],
  );
  const visibleSummaries = useMemo(
    () =>
      searchRecords(
        orderedSummaries,
        query,
        (summary) =>
          `${summary.teacher.name} ${summary.teacher.email} ${summary.subjectName} ${
            summary.lastMessage?.body ?? ""
          }`,
      ),
    [orderedSummaries, query],
  );
  const selectedConversation = summaries.find(
    (summary) => summary.conversation.id === selectedConversationId,
  );
  const folderCounts = useMemo(
    () => ({
      inbox: summaries.filter((summary) => conversationMatchesFolder(summary, "inbox")).length,
      sent: summaries.filter((summary) => conversationMatchesFolder(summary, "sent")).length,
      unread: summaries.filter((summary) => summary.unreadCount > 0).length,
    }),
    [summaries],
  );
  const totalUnreadMessages = getUnreadMessageCount(studentProfile.id, messageRecords);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [selectedConversation?.messages.length, selectedConversationId]);

  const selectFolder = (nextFolder: MessageFolder) => {
    setFolder(nextFolder);
    setSelectedConversationId(null);
    setMobileConversationOpen(false);
    setFeedback(null);
  };

  const selectConversation = (conversationId: string) => {
    setSelectedConversationId(conversationId);
    setMobileConversationOpen(true);
    setFeedback(null);
    try {
      markConversationRead(conversationId);
    } catch (error) {
      setFeedback({
        message: error instanceof Error ? error.message : "Could not update unread messages.",
        error: true,
      });
    }
  };

  const sendMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedConversation) return;
    try {
      sendMockMessage(selectedConversation.conversation.id, draft);
      setDraft("");
      setFeedback({ message: "Message sent and saved in this browser.", error: false });
      toast("Mock message sent", "success");
    } catch (error) {
      setFeedback({
        message: error instanceof Error ? error.message : "Could not save this message.",
        error: true,
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold tracking-[0.18em] text-brand uppercase">
            EduPortal · Campus communication
          </p>
          <h1 className="mt-1 text-[27px] leading-tight font-extrabold tracking-tight text-ink sm:text-[32px]">
            Messages
          </h1>
          <p className="mt-1 text-[12px] text-muted">
            A private space to stay connected with your teachers.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-[#f5c7d7] bg-[#fff0f5] px-3 py-1.5 text-[11px] font-semibold text-[#b8305c]">
          <span className="size-2 rounded-full bg-brand" />
          {totalUnreadMessages} unread {totalUnreadMessages === 1 ? "message" : "messages"}
        </div>
      </div>

      <section className="grid h-[min(72vh,760px)] min-h-[560px] grid-cols-1 overflow-hidden rounded-2xl border border-line bg-white/95 shadow-[0_16px_45px_-30px_rgba(28,38,72,0.45)] md:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[340px_minmax(0,1fr)]">
        <aside
          className={`min-h-0 flex-col border-r border-line bg-white p-3 sm:p-4 ${
            mobileConversationOpen ? "hidden md:flex" : "flex"
          }`}
          aria-label="Conversation list"
        >
          <div className="flex items-center justify-between gap-2 px-1">
            <div>
              <h2 className="text-[16px] font-extrabold text-ink">Conversations</h2>
              <p className="mt-0.5 text-[10px] font-medium text-muted">
                {summaries.length} teacher {summaries.length === 1 ? "thread" : "threads"}
              </p>
            </div>
            <span className="grid size-9 place-items-center rounded-xl bg-[#f4f6fc] text-[#52628e]">
              <Mail className="size-4" />
            </span>
          </div>

          <div
            className="mt-4 grid grid-cols-3 gap-1 rounded-xl bg-[#f2f4fa] p-1"
            role="group"
            aria-label="Message folders"
          >
            {(["inbox", "sent", "unread"] as const).map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={folder === item}
                onClick={() => selectFolder(item)}
                className={`flex min-w-0 items-center justify-center gap-1 rounded-lg px-1.5 py-2 text-[10px] font-bold transition sm:text-[11px] ${
                  folder === item
                    ? "bg-white text-brand shadow-sm"
                    : "text-muted hover:text-ink"
                }`}
              >
                <span className="truncate">{folderLabels[item]}</span>
                <span
                  className={`grid min-w-4 place-items-center rounded-full px-1 text-[9px] ${
                    folder === item ? "bg-brand-soft text-brand" : "bg-white text-muted"
                  }`}
                >
                  {folderCounts[item]}
                </span>
              </button>
            ))}
          </div>

          <label className="mt-3 flex h-10 items-center gap-2.5 rounded-xl border border-line bg-[#f8f9fd] px-3 focus-within:border-brand/40 focus-within:ring-4 focus-within:ring-brand/10">
            <Search className="size-4 shrink-0 text-muted" />
            <span className="sr-only">Search conversations</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search conversations"
              className="min-w-0 flex-1 bg-transparent text-[12px] font-medium text-ink outline-none placeholder:text-muted"
            />
          </label>

          <div className="mt-3 min-h-0 flex-1 space-y-1 overflow-y-auto pr-1">
            {visibleSummaries.length ? (
              visibleSummaries.map((summary) => (
                <ConversationRow
                  key={summary.conversation.id}
                  summary={summary}
                  selected={selectedConversationId === summary.conversation.id}
                  onSelect={() => selectConversation(summary.conversation.id)}
                />
              ))
            ) : (
              <div className="flex h-full min-h-40 flex-col items-center justify-center px-4 text-center">
                <span className="grid size-11 place-items-center rounded-2xl bg-[#f2f4fa] text-muted">
                  <Search className="size-5" />
                </span>
                <p className="mt-3 text-[12px] font-bold text-ink">
                  {query ? "No conversations found" : `No ${folderLabels[folder].toLowerCase()}`}
                </p>
                <p className="mt-1 max-w-[220px] text-[10px] leading-4 text-muted">
                  {query
                    ? "Try another name, subject, or message."
                    : "Conversations in this folder will appear here."}
                </p>
              </div>
            )}
          </div>

          <p className="mt-3 border-t border-line px-1 pt-3 text-[9px] leading-4 text-muted">
            Mock messages are stored in this browser only. No live messaging service is connected.
          </p>
        </aside>

        <section
          className={`min-h-0 min-w-0 flex-col bg-[#f7f8fc] ${
            mobileConversationOpen ? "flex" : "hidden md:flex"
          }`}
          aria-label="Selected conversation"
        >
          {selectedConversation ? (
            <>
              <header className="flex min-h-[72px] items-center gap-3 border-b border-line bg-white px-3 py-3 sm:px-5">
                <button
                  type="button"
                  onClick={() => setMobileConversationOpen(false)}
                  aria-label="Back to conversations"
                  className="grid size-9 shrink-0 place-items-center rounded-xl text-muted transition hover:bg-[#f2f4fa] hover:text-ink md:hidden"
                >
                  <ArrowLeft className="size-4" />
                </button>
                <Avatar
                  name={selectedConversation.teacher.name}
                  tone={selectedConversation.tone}
                  className="size-10"
                />
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-[13px] font-extrabold text-ink">
                    {selectedConversation.teacher.name}
                  </h2>
                  <p className="truncate text-[10px] font-medium text-muted">
                    {selectedConversation.subjectName} · {selectedConversation.teacher.department}
                  </p>
                </div>
                <span className="hidden items-center gap-1.5 rounded-full bg-[#effaf4] px-2.5 py-1 text-[9px] font-bold text-[#17885a] sm:inline-flex">
                  <span className="size-1.5 rounded-full bg-[#20aa70]" />
                  Teacher
                </span>
              </header>

              <div
                role="log"
                aria-label={`Conversation with ${selectedConversation.teacher.name}`}
                aria-live="polite"
                className="flex-1 space-y-4 overflow-y-auto px-3 py-5 sm:px-6"
              >
                <div className="mx-auto w-fit rounded-full border border-[#e8ebf4] bg-white/80 px-3 py-1 text-[9px] font-bold text-muted">
                  {selectedConversation.subjectName}
                </div>
                {selectedConversation.messages.length ? (
                  selectedConversation.messages.map((message) => (
                    <MessageBubble
                      key={message.id}
                      message={message}
                      teacher={selectedConversation.teacher}
                      tone={selectedConversation.tone}
                    />
                  ))
                ) : (
                  <div className="flex h-full min-h-48 flex-col items-center justify-center text-center">
                    <MessageCircle className="size-8 text-[#aab3cc]" />
                    <p className="mt-3 text-[12px] font-bold text-ink">Start the conversation</p>
                    <p className="mt-1 text-[10px] text-muted">
                      Send a message to {selectedConversation.teacher.name}.
                    </p>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              <form
                onSubmit={sendMessage}
                className="border-t border-line bg-white p-3 sm:px-5 sm:py-4"
              >
                {feedback && (
                  <p
                    role={feedback.error ? "alert" : "status"}
                    className={`mb-2 text-[10px] font-semibold ${
                      feedback.error ? "text-[#bd3159]" : "text-[#16895a]"
                    }`}
                  >
                    {feedback.message}
                  </p>
                )}
                <div className="flex items-end gap-2 rounded-2xl border border-[#e6eaf4] bg-[#f8f9fd] p-2 focus-within:border-brand/35 focus-within:ring-4 focus-within:ring-brand/10">
                  <label className="min-w-0 flex-1">
                    <span className="sr-only">Write a message</span>
                    <textarea
                      value={draft}
                      onChange={(event) => {
                        setDraft(event.target.value);
                        if (feedback?.error) setFeedback(null);
                      }}
                      maxLength={2000}
                      rows={2}
                      placeholder="Write your message..."
                      className="max-h-28 min-h-11 w-full resize-y bg-transparent px-2 py-2 text-[12px] leading-5 text-ink outline-none placeholder:text-muted"
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={!draft.trim()}
                    className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-[#ed3e78] to-[#d92d68] px-3.5 text-[11px] font-bold text-white shadow-[0_7px_16px_-8px_rgba(217,45,104,0.8)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <span className="hidden sm:inline">Send</span>
                    <SendHorizontal className="size-4" />
                    <span className="sr-only">Send message</span>
                  </button>
                </div>
                <p className="mt-2 flex items-center justify-between gap-2 px-1 text-[9px] text-muted">
                  <span>Messages are saved in this browser only.</span>
                  <span>{draft.length}/2,000</span>
                </p>
              </form>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
              <span className="grid size-16 place-items-center rounded-[22px] bg-white text-brand shadow-[0_10px_30px_-16px_rgba(29,39,72,0.35)]">
                {visibleSummaries.length ? (
                  <MessageCircle className="size-7" />
                ) : (
                  <Inbox className="size-7" />
                )}
              </span>
              <h2 className="mt-4 text-[15px] font-extrabold text-ink">
                {visibleSummaries.length ? "Select a conversation" : "Your inbox is clear"}
              </h2>
              <p className="mt-1 max-w-[270px] text-[11px] leading-5 text-muted">
                {visibleSummaries.length
                  ? "Choose a teacher from the list to read your messages and reply."
                  : "There are no conversations matching the selected folder or search."}
              </p>
            </div>
          )}
        </section>
      </section>
    </div>
  );
}
