import { useState, type FormEvent } from "react";
import { getErrorMessage, isRecord, parseFolderItem } from "./helpers";
import type { DocumentItem, FolderItem, InitialState } from "./types";

export function useDocumentsManager(initialState: InitialState) {
  const [documents, setDocuments] = useState(
    initialState.status === "ready" ? initialState.documents : [],
  );
  const [folders, setFolders] = useState(
    initialState.status === "ready" ? initialState.folders : [],
  );
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState(
    initialState.status === "ready"
      ? initialState.documents.find((document) => document.folderId === null)?.id ?? null
      : null,
  );
  const [isUploading, setIsUploading] = useState(false);
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [movingId, setMovingId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const currentFolder = folders.find((folder) => folder.id === currentFolderId) ?? null;
  const visibleFolders = folders.filter(
    (folder) => folder.parentId === currentFolderId,
  );
  const visibleDocuments = documents.filter(
    (document) => document.folderId === currentFolderId,
  );
  const selectedDocument =
    visibleDocuments.find((document) => document.id === selectedId) ?? null;

  function openFolder(folderId: string | null) {
    setCurrentFolderId(folderId);
    setSelectedId(
      folderId
        ? documents.find((document) => document.folderId === folderId)?.id ?? null
        : null,
    );
  }

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const file = new FormData(form).get("file");
    setError("");
    setSuccess("");

    if (!(file instanceof File)) {
      setError("Choisissez un fichier PDF à ajouter.");
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setError("Le fichier ne peut pas dépasser 20 Mo.");
      return;
    }

    setIsUploading(true);
    try {
      const response = await fetch("/api/documents", {
        method: "POST",
        credentials: "same-origin",
        body: new FormData(form),
      });
      const payload: unknown = await response.json();
      if (!response.ok) {
        throw new Error(
          getErrorMessage(payload, "Impossible d’ajouter ce document."),
        );
      }

      const document =
        isRecord(payload) && isRecord(payload.document)
          ? payload.document
          : null;
      if (
        !document ||
        typeof document.id !== "string" ||
        typeof document.name !== "string" ||
        typeof document.size !== "number" ||
        typeof document.createdAt !== "string" ||
        (typeof document.folderId !== "string" && document.folderId !== null)
      ) {
        throw new Error("La réponse du serveur est invalide.");
      }

      const newDocument: DocumentItem = {
        id: document.id,
        name: document.name,
        size: document.size,
        createdAt: document.createdAt,
        folderId: document.folderId,
      };
      setDocuments((current) => [newDocument, ...current]);
      setSelectedId(newDocument.id);
      setSuccess("Le document a bien été ajouté.");
      form.reset();
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Une erreur inattendue est survenue.",
      );
    } finally {
      setIsUploading(false);
    }
  }

  async function handleCreateFolder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const name = new FormData(form).get("folderName");
    setError("");
    setSuccess("");
    setIsCreatingFolder(true);

    try {
      const response = await fetch("/api/documents/folders", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, parentId: currentFolderId }),
      });
      const payload: unknown = await response.json();
      if (!response.ok) {
        throw new Error(getErrorMessage(payload, "Impossible de créer ce dossier."));
      }

      const folder = isRecord(payload) ? parseFolderItem(payload.folder) : null;
      if (!folder) {
        throw new Error("La réponse du serveur est invalide.");
      }

      setFolders((current) => [...current, folder]);
      setSuccess(`Le dossier « ${folder.name} » a été créé.`);
      form.reset();
    } catch (createError) {
      setError(
        createError instanceof Error
          ? createError.message
          : "Une erreur inattendue est survenue.",
      );
    } finally {
      setIsCreatingFolder(false);
    }
  }

  async function handleMoveDocument(document: DocumentItem, folderId: string) {
    const destinationId = folderId || null;
    if (destinationId === document.folderId) {
      return;
    }

    setError("");
    setSuccess("");
    setMovingId(document.id);
    try {
      const response = await fetch(`/api/documents/${encodeURIComponent(document.id)}`, {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folderId: destinationId }),
      });
      const payload: unknown = await response.json();
      if (!response.ok) {
        throw new Error(getErrorMessage(payload, "Impossible de déplacer ce document."));
      }

      setDocuments((current) =>
        current.map((item) =>
          item.id === document.id ? { ...item, folderId: destinationId } : item,
        ),
      );
      setSelectedId((current) => (current === document.id ? null : current));
      const destination = folders.find((folder) => folder.id === destinationId);
      setSuccess(
        destination
          ? `« ${document.name} » a été déplacé dans « ${destination.name} ».`
          : `« ${document.name} » a été déplacé à la racine.`,
      );
    } catch (moveError) {
      setError(
        moveError instanceof Error
          ? moveError.message
          : "Une erreur inattendue est survenue.",
      );
    } finally {
      setMovingId(null);
    }
  }

  async function handleRenameFolder(folder: FolderItem) {
    const name = window.prompt("Nouveau nom du dossier :", folder.name)?.trim();
    if (!name || name === folder.name) {
      return;
    }

    setError("");
    setSuccess("");
    setRenamingId(folder.id);
    try {
      const response = await fetch(
        `/api/documents/folders/${encodeURIComponent(folder.id)}`,
        {
          method: "PATCH",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name }),
        },
      );
      const payload: unknown = await response.json();
      if (!response.ok) {
        throw new Error(getErrorMessage(payload, "Impossible de renommer ce dossier."));
      }

      setFolders((current) =>
        current.map((item) => (item.id === folder.id ? { ...item, name } : item)),
      );
      setSuccess(`Le dossier a été renommé « ${name} ».`);
    } catch (renameError) {
      setError(
        renameError instanceof Error
          ? renameError.message
          : "Une erreur inattendue est survenue.",
      );
    } finally {
      setRenamingId(null);
    }
  }

  async function handleDeleteFolder(folder: FolderItem) {
    if (!window.confirm(`Supprimer le dossier vide « ${folder.name} » ?`)) {
      return;
    }

    setError("");
    setSuccess("");
    setDeletingId(folder.id);
    try {
      const response = await fetch(
        `/api/documents/folders/${encodeURIComponent(folder.id)}`,
        { method: "DELETE", credentials: "same-origin" },
      );
      if (!response.ok) {
        const payload: unknown = await response.json();
        throw new Error(getErrorMessage(payload, "Impossible de supprimer ce dossier."));
      }

      setFolders((current) => current.filter((item) => item.id !== folder.id));
      setSuccess(`Le dossier « ${folder.name} » a été supprimé.`);
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Une erreur inattendue est survenue.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  async function handleDeleteDocument(document: DocumentItem) {
    if (!window.confirm(`Supprimer « ${document.name} » ?`)) {
      return;
    }

    setError("");
    setSuccess("");
    setDeletingId(document.id);
    try {
      const response = await fetch(
        `/api/documents/${encodeURIComponent(document.id)}`,
        { method: "DELETE", credentials: "same-origin" },
      );
      if (!response.ok) {
        const payload: unknown = await response.json();
        throw new Error(
          getErrorMessage(payload, "Impossible de supprimer ce document."),
        );
      }

      setDocuments((current) =>
        current.filter((item) => item.id !== document.id),
      );
      setSelectedId((current) => (current === document.id ? null : current));
      setSuccess("Le document a bien été supprimé.");
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Une erreur inattendue est survenue.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return {
    documents,
    folders,
    currentFolder,
    currentFolderId,
    visibleFolders,
    visibleDocuments,
    selectedDocument,
    selectedId,
    isUploading,
    isCreatingFolder,
    deletingId,
    movingId,
    renamingId,
    error,
    success,
    openFolder,
    selectDocument: setSelectedId,
    handleUpload,
    handleCreateFolder,
    handleMoveDocument,
    handleRenameFolder,
    handleDeleteFolder,
    handleDeleteDocument,
  };
}
