"use client";

import type { FormEvent } from "react";
import type { DocumentItem, FolderItem } from "./types";

export default function FolderBrowser({
  folders,
  documents,
  currentFolder,
  visibleFolders,
  isCreatingFolder,
  deletingId,
  renamingId,
  onOpenFolder,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
}: {
  folders: FolderItem[];
  documents: DocumentItem[];
  currentFolder: FolderItem | null;
  visibleFolders: FolderItem[];
  isCreatingFolder: boolean;
  deletingId: string | null;
  renamingId: string | null;
  onOpenFolder: (folderId: string | null) => void;
  onCreateFolder: (event: FormEvent<HTMLFormElement>) => void;
  onRenameFolder: (folder: FolderItem) => void;
  onDeleteFolder: (folder: FolderItem) => void;
}) {
  const breadcrumbs = getBreadcrumbs(folders, currentFolder);

  return (
    <>
      <nav aria-label="Fil d’Ariane" className="mt-5 text-sm">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <button
              type="button"
              onClick={() => onOpenFolder(null)}
              className="font-medium text-(--primary) underline"
            >
              Racine
            </button>
          </li>
          {breadcrumbs.map((folder) => (
            <li key={folder.id} className="flex items-center gap-2">
              <span aria-hidden="true">/</span>
              <button
                type="button"
                onClick={() => onOpenFolder(folder.id)}
                className="font-medium text-(--primary) underline"
              >
                {folder.name}
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <form onSubmit={onCreateFolder} className="mt-5 flex gap-2">
        <label htmlFor="folder-name" className="sr-only">
          Nom du nouveau dossier
        </label>
        <input
          id="folder-name"
          name="folderName"
          type="text"
          maxLength={120}
          required
          placeholder="Nom du dossier"
          className="min-w-0 flex-1 rounded-lg border border-(--primary)/30 bg-white px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={isCreatingFolder}
          className="rounded-lg border border-(--primary) px-3 py-2 text-sm font-semibold text-(--primary) hover:bg-(--primary)/10 disabled:opacity-60"
        >
          {isCreatingFolder ? "Création…" : "Créer"}
        </button>
      </form>

      <ul className="mt-6 space-y-2">
        {visibleFolders.map((folder) => (
          <FolderRow
            key={folder.id}
            folder={folder}
            folders={folders}
            documents={documents}
            deletingId={deletingId}
            renamingId={renamingId}
            onOpen={onOpenFolder}
            onRename={onRenameFolder}
            onDelete={onDeleteFolder}
          />
        ))}
      </ul>
    </>
  );
}

function getBreadcrumbs(folders: FolderItem[], currentFolder: FolderItem | null) {
  const breadcrumbs: FolderItem[] = [];
  let folder = currentFolder;
  while (folder) {
    breadcrumbs.unshift(folder);
    folder = folders.find((item) => item.id === folder?.parentId) ?? null;
  }
  return breadcrumbs;
}

function FolderRow({
  folder,
  folders,
  documents,
  deletingId,
  renamingId,
  onOpen,
  onRename,
  onDelete,
}: {
  folder: FolderItem;
  folders: FolderItem[];
  documents: DocumentItem[];
  deletingId: string | null;
  renamingId: string | null;
  onOpen: (folderId: string) => void;
  onRename: (folder: FolderItem) => void;
  onDelete: (folder: FolderItem) => void;
}) {
  const isEmpty =
    !folders.some((item) => item.parentId === folder.id) &&
    !documents.some((document) => document.folderId === folder.id);

  return (
    <li className="flex items-center gap-2 rounded-lg bg-(--background)/70 px-3 py-2">
      <button
        type="button"
        onClick={() => onOpen(folder.id)}
        className="min-w-0 flex-1 break-words text-left font-medium text-(--primary)"
      >
        📁 {folder.name}
      </button>
      <button
        type="button"
        onClick={() => onRename(folder)}
        disabled={renamingId === folder.id}
        aria-label={`Renommer ${folder.name}`}
        className="rounded-md px-2 py-1 text-sm text-(--primary) hover:bg-white disabled:opacity-60"
      >
        Renommer
      </button>
      <button
        type="button"
        onClick={() => onDelete(folder)}
        disabled={!isEmpty || deletingId === folder.id}
        aria-label={`Supprimer ${folder.name}`}
        title={isEmpty ? "Supprimer le dossier" : "Le dossier doit être vide"}
        className="rounded-md px-2 py-1 text-sm text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Supprimer
      </button>
    </li>
  );
}
