import type { FolderItem } from "./types";

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function getErrorMessage(value: unknown, fallback: string) {
  return isRecord(value) && typeof value.error === "string"
    ? value.error
    : fallback;
}

export function parseFolderItem(value: unknown): FolderItem | null {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.name !== "string" ||
    (typeof value.parentId !== "string" && value.parentId !== null)
  ) {
    return null;
  }
  return { id: value.id, name: value.name, parentId: value.parentId };
}

export function getFolderOptions(
  folders: FolderItem[],
  parentId: string | null,
  parentPath = "",
): { id: string; label: string }[] {
  return folders
    .filter((folder) => folder.parentId === parentId)
    .flatMap((folder) => {
      const path = parentPath ? `${parentPath} / ${folder.name}` : folder.name;
      return [
        { id: folder.id, label: path },
        ...getFolderOptions(folders, folder.id, path),
      ];
    });
}
