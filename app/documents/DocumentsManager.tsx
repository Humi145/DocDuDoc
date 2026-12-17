"use client";

import Link from "next/link";
import type { InitialState } from "./types";
import DocumentPreview from "./DocumentPreview";
import DocumentsWorkspace from "./DocumentsWorkspace";
import { useDocumentsManager } from "./useDocumentsManager";

export default function DocumentsManager({
  initialState,
}: {
  initialState: InitialState;
}) {
  if (initialState.status === "unauthenticated") {
    return (
      <p className="mt-8 rounded-xl border border-(--primary)/30 bg-white/70 p-6">
        <Link href="/signin" className="font-semibold text-(--primary) underline">
          Connectez-vous
        </Link>{" "}
        pour ajouter et consulter vos documents.
      </p>
    );
  }

  return <AuthenticatedDocuments initialState={initialState} />;
}

function AuthenticatedDocuments({
  initialState,
}: {
  initialState: Extract<InitialState, { status: "ready" }>;
}) {
  const documents = useDocumentsManager(initialState);

  return (
    <div className="mt-10 w-full max-w-7xl text-left">
      <div className="grid gap-8 lg:grid-cols-[minmax(18rem,0.8fr)_minmax(0,1.2fr)]">
        <DocumentsWorkspace
          documents={documents.documents}
          folders={documents.folders}
          currentFolder={documents.currentFolder}
          currentFolderId={documents.currentFolderId}
          visibleFolders={documents.visibleFolders}
          visibleDocuments={documents.visibleDocuments}
          selectedId={documents.selectedId}
          isUploading={documents.isUploading}
          isCreatingFolder={documents.isCreatingFolder}
          deletingId={documents.deletingId}
          movingId={documents.movingId}
          renamingId={documents.renamingId}
          error={documents.error}
          success={documents.success}
          onOpenFolder={documents.openFolder}
          onSelectDocument={documents.selectDocument}
          onUpload={documents.handleUpload}
          onCreateFolder={documents.handleCreateFolder}
          onMoveDocument={documents.handleMoveDocument}
          onRenameFolder={documents.handleRenameFolder}
          onDeleteFolder={documents.handleDeleteFolder}
          onDeleteDocument={documents.handleDeleteDocument}
        />
        <DocumentPreview document={documents.selectedDocument} />
      </div>
    </div>
  );
}
