"use client";

import type { FormEvent } from "react";
import DocumentList from "./DocumentList";
import FolderBrowser from "./FolderBrowser";
import type { DocumentItem, FolderItem } from "./types";

type DocumentsWorkspaceProps = {
  documents: DocumentItem[];
  folders: FolderItem[];
  currentFolder: FolderItem | null;
  currentFolderId: string | null;
  visibleFolders: FolderItem[];
  visibleDocuments: DocumentItem[];
  selectedId: string | null;
  isUploading: boolean;
  isCreatingFolder: boolean;
  deletingId: string | null;
  movingId: string | null;
  renamingId: string | null;
  error: string;
  success: string;
  onOpenFolder: (folderId: string | null) => void;
  onSelectDocument: (documentId: string) => void;
  onUpload: (event: FormEvent<HTMLFormElement>) => void;
  onCreateFolder: (event: FormEvent<HTMLFormElement>) => void;
  onMoveDocument: (document: DocumentItem, folderId: string) => void;
  onRenameFolder: (folder: FolderItem) => void;
  onDeleteFolder: (folder: FolderItem) => void;
  onDeleteDocument: (document: DocumentItem) => void;
};

export default function DocumentsWorkspace({
  documents,
  folders,
  currentFolder,
  currentFolderId,
  visibleFolders,
  visibleDocuments,
  selectedId,
  isUploading,
  isCreatingFolder,
  deletingId,
  movingId,
  renamingId,
  error,
  success,
  onOpenFolder,
  onSelectDocument,
  onUpload,
  onCreateFolder,
  onMoveDocument,
  onRenameFolder,
  onDeleteFolder,
  onDeleteDocument,
}: DocumentsWorkspaceProps) {
  return (
    <section
      aria-labelledby="document-list-title"
      className="rounded-2xl border border-(--primary)/20 bg-white/75 p-6 shadow-sm backdrop-blur"
    >
      <div className="flex items-center justify-between gap-4">
        <h2 id="document-list-title" className="text-xl font-semibold">
          Mes documents
        </h2>
        <span className="rounded-full bg-(--background) px-3 py-1 text-sm">
          {visibleDocuments.length}
        </span>
      </div>

      <FolderBrowser
        folders={folders}
        documents={documents}
        currentFolder={currentFolder}
        visibleFolders={visibleFolders}
        isCreatingFolder={isCreatingFolder}
        deletingId={deletingId}
        renamingId={renamingId}
        onOpenFolder={onOpenFolder}
        onCreateFolder={onCreateFolder}
        onRenameFolder={onRenameFolder}
        onDeleteFolder={onDeleteFolder}
      />

      <form onSubmit={onUpload} className="mt-6 space-y-3">
        <input type="hidden" name="folderId" value={currentFolderId ?? ""} />
        <label htmlFor="document-file" className="block font-medium">
          Ajouter un document PDF
          {currentFolder && <> dans « {currentFolder.name} »</>}
        </label>
        <input
          id="document-file"
          name="file"
          type="file"
          accept="application/pdf,.pdf"
          required
          className="block w-full rounded-lg border border-(--primary)/30 bg-white p-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-(--primary) file:px-3 file:py-2 file:font-medium file:text-white"
        />
        <p className="text-sm text-gray-700">PDF uniquement, 20 Mo maximum.</p>
        <button
          type="submit"
          disabled={isUploading}
          className="rounded-lg bg-(--primary) px-5 py-3 font-semibold text-white transition-colors hover:bg-(--primary-hover) disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isUploading ? "Ajout en cours…" : "Ajouter le document"}
        </button>
      </form>

      <div className="mt-6 space-y-3" aria-live="polite">
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
            {error}
          </p>
        )}
        {success && (
          <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800">
            {success}
          </p>
        )}
      </div>

      <DocumentList
        folders={folders}
        visibleFolders={visibleFolders}
        visibleDocuments={visibleDocuments}
        selectedId={selectedId}
        deletingId={deletingId}
        movingId={movingId}
        onSelectDocument={onSelectDocument}
        onMoveDocument={onMoveDocument}
        onDeleteDocument={onDeleteDocument}
      />
    </section>
  );
}
