"use client";

import { useActionState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { buttonClasses } from "@/components/ui/button";
import { SelectField, TextAreaField } from "@/components/forms/field";
import {
  addNote,
  assignEditor,
  changeStatusAsEditor,
  type EditorActionState,
} from "@/server/actions/editorial";
import { noteRequired, type SubmissionStatus } from "@/server/services/submission-status";

function Message({ state }: { state: EditorActionState }) {
  const t = useTranslations("Editor");
  if (!state.message) return null;
  return state.status === "error" ? (
    <p role="alert" className="text-danger">
      {t(`errors.${state.message}`)}
    </p>
  ) : (
    <p role="status" className="rounded-control bg-success-bg p-4 text-brand">
      {t(`done.${state.message}`)}
    </p>
  );
}

function Hidden({ id }: { id: string }) {
  return (
    <>
      <input type="hidden" name="locale" value={useLocale()} />
      <input type="hidden" name="id" value={id} />
    </>
  );
}

/** Next status (only the moves the workflow allows editors) with a message to the author. */
export function StatusForm({ id, moves }: { id: string; moves: SubmissionStatus[] }) {
  const t = useTranslations("Editor");
  const status = useTranslations("Submission.status");
  const [state, action, pending] = useActionState<EditorActionState, FormData>(
    changeStatusAsEditor,
    { status: "idle" },
  );
  return (
    <form action={action} className="flex flex-col gap-4" key={state.version}>
      <Hidden id={id} />
      <SelectField id="editor-to" name="to" label={t("moveTo")} required defaultValue="">
        <option value="" disabled>
          {t("chooseStatus")}
        </option>
        {moves.map((move) => (
          <option key={move} value={move}>
            {status(move)}
            {noteRequired.includes(move) ? " *" : ""}
          </option>
        ))}
      </SelectField>
      <TextAreaField
        id="editor-note"
        name="note"
        label={t("noteToAuthor")}
        hint={t("noteHint")}
        rows={4}
        maxLength={4000}
      />
      <Message state={state} />
      <div>
        <button type="submit" disabled={pending} className={`${buttonClasses.pill} min-w-48`}>
          {t("changeStatus")}
        </button>
      </div>
    </form>
  );
}

interface Person {
  id: string;
  firstName: string;
  lastName: string;
}

/**
 * Handling editor. Chief editors (and administrators) choose from the journal's editors;
 * an editor can take an unassigned manuscript or hand back their own.
 */
export function AssignForm({
  id,
  current,
  editors,
  viewerId,
  canAssignOthers,
}: {
  id: string;
  current: Person | null;
  editors: Person[];
  viewerId: string;
  canAssignOthers: boolean;
}) {
  const t = useTranslations("Editor");
  const [state, action, pending] = useActionState<EditorActionState, FormData>(assignEditor, {
    status: "idle",
  });
  const name = (person: Person) => `${person.firstName} ${person.lastName}`;
  return (
    <form action={action} className="flex flex-col gap-4" key={state.version}>
      <Hidden id={id} />
      <p>{current ? t("assignedTo", { name: name(current) }) : t("unassigned")}</p>
      {canAssignOthers ? (
        <div className="flex flex-wrap items-end gap-4">
          <SelectField
            id="editor-assign"
            name="editorId"
            label={t("assignTo")}
            defaultValue={current?.id ?? ""}
            className="min-w-64"
          >
            <option value="">{t("nobody")}</option>
            {editors.map((editor) => (
              <option key={editor.id} value={editor.id}>
                {name(editor)}
              </option>
            ))}
          </SelectField>
          <button type="submit" disabled={pending} className={`${buttonClasses.default} min-w-32`}>
            {t("assign")}
          </button>
        </div>
      ) : (
        <>
          {!current && (
            <div>
              <input type="hidden" name="editorId" value={viewerId} />
              <button type="submit" disabled={pending} className={buttonClasses.default}>
                {t("takeIt")}
              </button>
            </div>
          )}
          {current?.id === viewerId && (
            <div>
              <input type="hidden" name="editorId" value="" />
              <button type="submit" disabled={pending} className={buttonClasses.default}>
                {t("release")}
              </button>
            </div>
          )}
          {current && current.id !== viewerId && (
            <p className="text-meta text-text-muted">{t("onlyChief")}</p>
          )}
        </>
      )}
      <Message state={state} />
    </form>
  );
}

export function NoteForm({ id }: { id: string }) {
  const t = useTranslations("Editor");
  const [state, action, pending] = useActionState<EditorActionState, FormData>(addNote, {
    status: "idle",
  });
  return (
    <form action={action} className="flex flex-col gap-4" key={state.version}>
      <Hidden id={id} />
      <TextAreaField id="editor-new-note" name="body" label={t("note")} rows={3} maxLength={4000} />
      <Message state={state} />
      <div>
        <button type="submit" disabled={pending} className={`${buttonClasses.default} min-w-40`}>
          {t("addNote")}
        </button>
      </div>
    </form>
  );
}
