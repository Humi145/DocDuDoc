"use client";

import { getFolderOptions } from "./helpers";
import type { DocumentItem, FolderItem } from "./types";

export default function DocumentList({
  folders,
  visibleFolders,
  visibleDocuments,
  selectedId,
  deletingId,
  movingId,
  onSelectDocument,
  onMoveDocument,
  onDeleteDocument,
}: {
  folders: FolderItem[];
  visibleFolders: FolderItem[];
  visibleDocuments: DocumentItem[];
  selectedId: string | null;
  deletingId: string | null;
  movingId: string | null;
  onSelectDocument: (documentId: string) => void;
  onMoveDocument: (document: DocumentItem, folderId: string) => void;
  onDeleteDocument: (document: DocumentItem) => void;
}) {
  if (visibleDocuments.length === 0 && visibleFolders.length === 0) {
    return (
      <p className="mt-5 rounded-lg bg-(--background)/70 p-4 text-sm">
        Ce dossier est vide. Ajoutez un PDF ou créez un sous-dossier.
      </p>
    );
  }

  const folderOptions = getFolderOptions(folders, null);
  return (
    <ul className="mt-3 divide-y divide-(--primary)/15">
      {visibleDocuments.map((document) => (
        <DocumentRow
          key={document.id}
          document={document}
          folderOptions={folderOptions}
          selected={document.id === selectedId}
          deleting={deletingId === document.id}
          moving={movingId === document.id}
          onSelect={onSelectDocument}
          onDelete={onDeleteDocument}
          onMove={onMoveDocument}
        />
      ))}
    </ul>
  );
}

function DocumentRow({
  document,
  folderOptions,
  selected,
  deleting,
  moving,
  onSelect,
  onDelete,
  onMove,
}: {
  document: DocumentItem;
  folderOptions: { id: string; label: string }[];
  selected: boolean;
  deleting: boolean;
  moving: boolean;
  onSelect: (documentId: string) => void;
  onDelete: (document: DocumentItem) => void;
  onMove: (document: DocumentItem, folderId: string) => void;
}) {
  return (
    <li
      className={`flex flex-col gap-3 py-4 sm:flex-row sm:items-start ${
        selected ? "rounded-lg bg-(--background)/70 px-3" : ""
      }`}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <button
          type="button"
          onClick={() => onSelect(document.id)}
          aria-current={selected ? "true" : undefined}
          className="min-w-0 flex-1 text-left"
        >
          <span className="block break-words font-medium">{document.name}</span>
          <span className="mt-1 block text-sm text-gray-700">
            {formatDate(document.createdAt)} · {formatSize(document.size)} Mo
          </span>
        </button>
        <button
          type="button"
          onClick={() => onDelete(document)}
          disabled={deleting}
          aria-label={`Supprimer ${document.name}`}
          className="shrink-0 rounded-md px-2 py-1 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
        >
          {deleting ? "Suppression…" : "Supprimer"}
        </button>
      </div>
      <label className="flex shrink-0 items-center gap-2 text-sm">
        <span>Déplacer vers</span>
        <select
          aria-label={`Déplacer ${document.name} vers un dossier`}
          value={document.folderId ?? ""}
          disabled={moving}
          onChange={(event) => onMove(document, event.currentTarget.value)}
          className="max-w-40 rounded-md border border-(--primary)/30 bg-white px-2 py-1"
        >
          <option value="">Racine</option>
          {folderOptions.map((folder) => (
            <option key={folder.id} value={folder.id}>
              {folder.label}
            </option>
          ))}
        </select>
      </label>
    </li>
  );
}

function formatSize(bytes: number) {
  return new Intl.NumberFormat("fr-FR", {
    maximumFractionDigits: 1,
  }).format(bytes / (1024 * 1024));
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
  }).format(new Date(value));
}
