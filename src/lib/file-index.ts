import type { getDb } from "@/db/index";
import { removeFileIndex, syncFileIndexById, type IndexedFile } from "@/lib/directory-index";
import { removeSearchIndex, syncSearchIndexById } from "@/lib/search-index";

type Db = ReturnType<typeof getDb>;

export async function reindexStoredFile(db: Db, fileId: string, previous?: IndexedFile) {
  if (previous) {
    await removeFileIndex(db, previous);
    await removeSearchIndex(db, previous.id);
  }
  await syncFileIndexById(db, fileId);
  await syncSearchIndexById(db, fileId);
}

export async function dropStoredFileIndex(db: Db, file: IndexedFile) {
  await removeFileIndex(db, file);
  await removeSearchIndex(db, file.id);
}
