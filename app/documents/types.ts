export type DocumentItem = {
  id: string;
  name: string;
  size: number;
  createdAt: string;
  folderId: string | null;
};

export type FolderItem = {
  id: string;
  name: string;
  parentId: string | null;
};

export type InitialState =
  | { status: "unauthenticated" }
  | { status: "ready"; documents: DocumentItem[]; folders: FolderItem[] };
