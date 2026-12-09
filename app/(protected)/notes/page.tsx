"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import {
    collection, 
    doc, 
    onSnapshot, 
    runTransaction
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

import Sidebar from "@/components/ui/sidebar";
import Topbar from "@/components/ui/topbar";

const MAX_CHARACTERS = 2000;
const MAX_TITLE_CHARACTERS = 100;
const MAX_NOTES = 12;
// const STORAGE_KEY = "shelf:notes";
// const NOTES_CHANGED = "shelf:notes-changed";

type Note = { id: string; text: string; title?: string };

function noteName(note: Note, index: number) {
    return note.title?.trim() || `Note ${index + 1}`;
}
/*
function subscribeToNotes(callback: () => void) {
    window.addEventListener("storage", callback);
    window.addEventListener(NOTES_CHANGED, callback);
    return () => {
        window.removeEventListener("storage", callback);
        window.removeEventListener(NOTES_CHANGED, callback);
    };
}

function readStoredNotes() {
    try {
        return window.localStorage.getItem(STORAGE_KEY) ?? "[]";
    } catch {
        return "unavailable";
    }
}

function parseNotes(snapshot: string | null): Note[] | null {
    if (snapshot === null) return [];
    try {
        const value: unknown = JSON.parse(snapshot);
        if (!Array.isArray(value) || value.length > MAX_NOTES) return null;
        const ids = new Set<string>();
        for (const note of value) {
            if (typeof note !== "object" || note === null ||
                typeof note.id !== "string" || typeof note.text !== "string" ||
                (note.title !== undefined && (typeof note.title !== "string" || note.title.length > MAX_TITLE_CHARACTERS)) ||
                note.text.length > MAX_CHARACTERS || ids.has(note.id)) return null;
            ids.add(note.id);
        }
        return value;
    } catch {
        return null;
    }
}
*/

function FullscreenNote({ note, title, onClose, onEdit, onDelete }: {
    note: Note;
    title: string;
    onClose: () => void;
    onEdit: () => void;
    onDelete: () => void;
}) {
    const exitRef = useRef<HTMLButtonElement>(null);
    useEffect(() => {
        const previousFocus = document.activeElement;
        exitRef.current?.focus();
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = previousOverflow;
            if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
                previousFocus.focus();
            }
        };
    }, []);

    return (
        <section aria-labelledby="fullscreen-note-title"
            onKeyDown={event => {
                if (event.key === "Escape") {
                    event.preventDefault();
                    onClose();
                }
            }}
            className="fixed top-20 right-5 bottom-5 left-5 z-40 flex min-h-0 flex-col overflow-hidden rounded-xl border border-[#dce5f1] bg-white text-[#162f53] shadow-xl [color-scheme:light] lg:left-[216px]">
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#dce5f1] px-5 py-4">
                <h2 id="fullscreen-note-title" className="min-w-0 text-lg font-semibold [overflow-wrap:anywhere]">{title}</h2>
                <div className="flex gap-3 text-sm">
                    <button type="button" onClick={onEdit} className="rounded-lg px-3 py-2 text-[#284dce] hover:bg-[#eaf0ff]">Edit</button>
                    <button type="button" onClick={onDelete} className="rounded-lg px-3 py-2 text-red-700 hover:bg-red-50">Delete</button>
                    <button ref={exitRef} type="button" onClick={onClose} className="rounded-lg bg-[#284dce] px-4 py-2 text-white hover:bg-[#1c3daa]">Exit</button>
                </div>
            </div>
            <div className="flex min-h-0 flex-1 flex-col gap-3 p-5">
                <textarea
                    aria-label="Full note text"
                    readOnly
                    value={note.text}
                    className="min-h-0 w-full flex-1 resize-none rounded-lg border border-[#dce5f1] bg-[#f9fbff] p-5 text-base leading-8 focus:outline-2 focus:outline-[#284dce]"
                />
                <p className="shrink-0 text-xs text-[#6f819f]">{note.text.length.toLocaleString()} / 2,000 characters</p>
            </div>
        </section>
    );
}

export default function Notes() {
    const [notes, setNotes] = useState<Note[]>([]);
    const [userId, setUserId] = useState<string | null>(null);
    const [ready, setReady] = useState(false);
    const [storageError, setStorageError] = useState(false);
    const [saving, setSaving] = useState(false);
    const [isEditorOpen, setIsEditorOpen] = useState(false);
    const [noteText, setNoteText] = useState("");
    const [noteTitle, setNoteTitle] = useState("");
    const [editingId, setEditingId] = useState<string | null>(null);
    const [viewedId, setViewedId] = useState<string | null>(null);
    const [message, setMessage] = useState("");
    const [notificationVersion, setNotificationVersion] = useState(0);
    const toggleRef = useRef<HTMLButtonElement>(null);
    const viewedNote = notes.find(note => note.id === viewedId);
    const atLimit = notes.length >= MAX_NOTES;

    useEffect(() => {
        let unsubscribeNotes: (() => void) | undefined;
        
        const unsubscribeAUth = onAuthStateChanged(auth, (user) => {
            unsubscribeNotes?.();
            setNotes([]);
            setReady(false);
            setStorageError(false);
            setUserId(user?.uid ?? null);

            if (!user) return;
            const notesRef = collection(db, "users", user.uid, "notes");

            unsubscribeNotes = onSnapshot(
                notesRef,
                (snapshot) => {
                    const loaded: Note[] = [];
                    for (const item of snapshot.docs) {
                        const data = item.data();

                        if (
                            typeof data.id !== "string" ||
                            typeof data.text !== "string" ||
                            typeof data.title !== "string"
                        ) {
                            setStorageError(true);
                            setReady(false);
                            return;
                        }
                        loaded.push({id: data.id, title: data.title, text: data.text});
                    }
                    setNotes(loaded);
                    setStorageError(false);
                    setReady(true);
                },
                (error) => {
                    console.error("Error occured getting notes:", error);
                    setStorageError(true);
                    setReady(false);
                }
            )
        })

        return () => {
            unsubscribeNotes?.();
            unsubscribeAUth?.();
        }
    }, []);

    useEffect(() => {
        if (!["Note posted.", "Note updated.", "Note deleted."].includes(message)) return;
        const timeout = window.setTimeout(() => setMessage(""), 3000);
        return () => window.clearTimeout(timeout);
    }, [message, notificationVersion]);

    function showSuccess(text: string) {
        setMessage(text);
        // Restart the timeout even when consecutive actions use the same message.
        setNotificationVersion(version => version + 1);
    }

    function closeEditor() {
        setIsEditorOpen(false);
        toggleRef.current?.focus();
    }

    async function postNote() {
      if (
        !userId ||
        !ready ||
        saving ||
        !noteText.trim() ||
        noteText.length > MAX_CHARACTERS ||
        noteTitle.length > MAX_TITLE_CHARACTERS
      ) {
        return;
      }

      const uid = userId;
      const existingId = editingId;
      const note: Note = {
        id: existingId ?? crypto.randomUUID(),
        text: noteText,
        title: noteTitle.trim(),
      };

      setSaving(true);
      setMessage("");

      try {
        await runTransaction(db, async (transaction) => {
          const slots = Array.from({ length: MAX_NOTES }, (_, index) =>
            doc(db, "users", uid, "notes", String(index)),
          );

          // All transaction reads must happen before any writes.
          const snapshots = await Promise.all(
            slots.map((slot) => transaction.get(slot)),
          );

          if (existingId) {
            const existing = snapshots.find(
              (snapshot) =>
                snapshot.exists() && snapshot.data().id === existingId,
            );

            if (!existing) {
              throw new Error("note-deleted");
            }

            transaction.set(existing.ref, note);
            return;
          }

          const empty = snapshots.find((snapshot) => !snapshot.exists());

          if (!empty) {
            throw new Error("note-limit");
          }

          transaction.set(empty.ref, note);
        });

        showSuccess(existingId ? "Note updated." : "Note posted.");
        setNoteText("");
        setNoteTitle("");
        setEditingId(null);
        closeEditor();
      } catch (error) {
        if (error instanceof Error && error.message === "note-limit") {
          setMessage("You have 12 notes. Delete one before posting another.");
        } else if (error instanceof Error && error.message === "note-deleted") {
          setMessage(
            "This note was deleted elsewhere. Your draft is still here.",
          );
        } else {
          console.error("Couldn't save note:", error);
          setMessage(
            "Couldn't save your note. Check your connection and try again.",
          );
        }
      } finally {
        setSaving(false);
      }
    }

    function editNote(note: Note) {
        setViewedId(null);
        setEditingId(note.id);
        setNoteText(note.text);
        setNoteTitle(note.title ?? "");
        setMessage("");
        setIsEditorOpen(true);
    }

async function deleteNote(note: Note) {
  if (!userId || saving) return;
  if (!window.confirm("Delete this note? This cannot be undone.")) return;

  const uid = userId;
  setSaving(true);

  try {
    await runTransaction(db, async (transaction) => {
      const slots = Array.from({ length: MAX_NOTES }, (_, index) =>
        doc(db, "users", uid, "notes", String(index)),
      );

      const snapshots = await Promise.all(
        slots.map((slot) => transaction.get(slot)),
      );

      const existing = snapshots.find(
        (snapshot) => snapshot.exists() && snapshot.data().id === note.id,
      );

      if (existing) {
        transaction.delete(existing.ref);
      }
    });

    if (editingId === note.id) {
      setEditingId(null);
      setNoteText("");
      setNoteTitle("");
      setIsEditorOpen(false);
    }

    setViewedId(null);
    showSuccess("Note deleted.");
  } catch (error) {
    console.error("Couldn't delete note:", error);
    setMessage(
      "Couldn't delete your note. Check your connection and try again.",
    );
  } finally {
    setSaving(false);
  }
}

    return (
        <div className="min-h-screen bg-[#f3f6fb] text-[#162f53] [color-scheme:light] lg:pl-49">
            <Topbar />
            <Sidebar />
            <main aria-label="Notes" className="px-5 py-7 pb-28 sm:px-8">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
                    <h1 className="text-2xl font-semibold">Your Notes</h1>
                    <p className="text-sm text-[#6f819f]">{notes.length} / {MAX_NOTES} notes</p>
                </div>
                <p role="status" className="mb-4 min-h-5 text-sm text-[#6f819f]">
                    {storageError ? "Couldn't load saved notes."
                        : !ready ? "Loading notes..." : message || (atLimit ? "Note limit reached. You can still edit or delete existing notes." : "")}
                </p>
                {ready && notes.length === 0 && <p className="p-10 text-center text-sm text-[#6f819f]">No notes yet. Use the + button in the bottom right to write your first note.</p>}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {notes.map((note, index) => (
                        <article key={note.id} className="flex min-w-0 flex-col rounded-xl border border-[#dce5f1] bg-white p-5 shadow-sm">
                            <button type="button" onClick={() => setViewedId(note.id)} aria-label={`View ${noteName(note, index)} fullscreen`} className="min-w-0 flex-1 rounded text-left focus-visible:outline-2 focus-visible:outline-[#284dce]">
                                <h2 className="mb-3 font-semibold [overflow-wrap:anywhere]">{noteName(note, index)}</h2>
                                <p className="line-clamp-6 whitespace-pre-wrap text-sm leading-6 [overflow-wrap:anywhere]">{note.text}</p>
                            </button>
                            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#eaf0ff] pt-3 text-xs">
                                <button type="button" onClick={() => setViewedId(note.id)} className="text-[#284dce] hover:underline">View Note</button>
                                <div className="flex gap-4">
                                    <button type="button" aria-label={`Edit ${noteName(note, index)}`} onClick={() => editNote(note)} className="text-[#284dce] hover:underline">Edit</button>
                                    <button type="button" aria-label={`Delete ${noteName(note, index)}`} onClick={() => deleteNote(note)} className="text-red-700 hover:underline">Delete</button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>

                {isEditorOpen && (
                    <section id="note-editor" aria-labelledby="note-editor-label" onKeyDown={event => {
                        if (event.key === "Escape") { event.preventDefault(); closeEditor(); }
                    }} className="fixed right-6 bottom-24 z-30 w-[calc(100%-3rem)] max-w-sm rounded-xl border border-[#dce5f1] bg-white p-4 shadow-xl">
                        <div className="mb-3 flex items-center justify-between">
                            <label id="note-editor-label" htmlFor="note-text" className="font-semibold">{editingId ? "Edit note" : "Write a note"}</label>
                            <button type="button" onClick={closeEditor} aria-label="Close note editor" className="rounded px-2 py-1 text-[#6f819f] hover:bg-[#f3f6fb]">×</button>
                        </div>
                        <label htmlFor="note-title" className="mb-1 block text-xs text-[#6f819f]">Note name (optional)</label>
                        <input
                            id="note-title"
                            type="text"
                            value={noteTitle}
                            maxLength={MAX_TITLE_CHARACTERS}
                            aria-describedby="title-character-count"
                            onChange={event => setNoteTitle(event.target.value.slice(0, MAX_TITLE_CHARACTERS))}
                            placeholder={`Note ${editingId ? notes.findIndex(note => note.id === editingId) + 1 : notes.length + 1}`}
                            className="w-full rounded-lg border border-[#dce5f1] bg-white px-3 py-2 text-sm placeholder:text-[#798ba6] focus:border-[#284dce] focus:outline-none focus:ring-2 focus:ring-[#eaf0ff]"
                        />
                        <p id="title-character-count" className="mt-1 mb-3 text-xs text-[#6f819f]">{noteTitle.length} / {MAX_TITLE_CHARACTERS} title characters</p>
                        <textarea key={editingId ?? "new"} id="note-text" autoFocus value={noteText} maxLength={MAX_CHARACTERS}
                            onChange={event => setNoteText(event.target.value.slice(0, MAX_CHARACTERS))} aria-describedby="character-count" placeholder="Start typing..."
                            className="h-48 max-h-[40dvh] min-h-24 w-full resize-y rounded-lg border border-[#dce5f1] bg-white p-3 text-sm placeholder:text-[#798ba6] focus:border-[#284dce] focus:outline-none focus:ring-2 focus:ring-[#eaf0ff]" />
                        <div className="mt-3 flex items-center justify-between gap-3">
                            <p id="character-count" className={`text-xs ${noteText.length === MAX_CHARACTERS ? "text-red-700" : "text-[#6f819f]"}`}>{noteText.length.toLocaleString()} / 2,000 characters</p>
                            <button type="button" onClick={postNote} disabled={saving || !ready || !noteText.trim() || noteTitle.length > MAX_TITLE_CHARACTERS || (!editingId && atLimit)} className="rounded-lg bg-[#284dce] px-4 py-2 text-sm font-medium text-white hover:bg-[#1c3daa] disabled:cursor-not-allowed disabled:opacity-50">{editingId ? "Save changes" : "Post"}</button>
                        </div>
                        {message && <p role="status" className="mt-2 text-xs text-[#6f819f]">{message}</p>}
                        {!editingId && atLimit && <p className="mt-2 text-xs text-red-700">Delete a note before posting another.</p>}
                    </section>
                )}
                <button ref={toggleRef} type="button" disabled={saving || !ready || (atLimit && !isEditorOpen)}
                    onClick={() => {
                        if (isEditorOpen) { closeEditor(); return; }
                        if (editingId) { setEditingId(null); setNoteText(""); setNoteTitle(""); }
                        setMessage("");
                        setIsEditorOpen(true);
                    }}
                    aria-label={isEditorOpen ? "Close note editor" : atLimit ? "Maximum 12 notes reached" : "Open note editor"}
                    aria-expanded={isEditorOpen} aria-controls={isEditorOpen ? "note-editor" : undefined}
                    className="fixed right-6 bottom-6 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#284dce] text-3xl text-white shadow-lg hover:bg-[#1c3daa] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#284dce] disabled:cursor-not-allowed disabled:opacity-50">
                    <span aria-hidden="true">{isEditorOpen ? "−" : "+"}</span>
                </button>
            </main>
            {viewedNote && <FullscreenNote note={viewedNote} title={noteName(viewedNote, notes.findIndex(note => note.id === viewedNote.id))} onClose={() => setViewedId(null)} onEdit={() => editNote(viewedNote)} onDelete={() => deleteNote(viewedNote)} />}
        </div>
    );
}
