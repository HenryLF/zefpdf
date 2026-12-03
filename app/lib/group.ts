import type { FileEntry as PdfEntry } from "@shared/api";

/** One folder of the library tree. */
export interface FolderNode {
  /** path relative to the root ("/"-separated); "" for the root's own files */
  dir: string;
  label: string;
  /** the PDFs directly in this folder */
  items: PdfEntry[];
  /** its subfolders, alphabetically */
  children: FolderNode[];
  /** PDFs in this folder and everything under it */
  count: number;
}

/**
 * Arrange entries as the folder tree they live in: the root's own PDFs first
 * (as a leaf, "This folder"), then the top-level folders alphabetically, each
 * holding its subfolders. A folder with no PDF of its own still appears when
 * one below it has some.
 */
export function folderTree(pdfs: PdfEntry[]): FolderNode[] {
  const byDir = new Map<string, FolderNode>();
  const top: FolderNode[] = [];

  const node = (dir: string): FolderNode => {
    let n = byDir.get(dir);
    if (n) return n;
    const cut = dir.lastIndexOf("/");
    n = { dir, label: dir.slice(cut + 1), items: [], children: [], count: 0 };
    byDir.set(dir, n);
    // The root's files are a sibling of the top-level folders, not their parent.
    if (dir === "" || cut === -1) top.push(n);
    else node(dir.slice(0, cut)).children.push(n);
    return n;
  };

  for (const p of pdfs) node(p.dir).items.push(p);

  const finish = (n: FolderNode): number => {
    n.children.sort((a, b) => a.label.localeCompare(b.label));
    n.count = n.items.length + n.children.reduce((sum, c) => sum + finish(c), 0);
    return n.count;
  };
  top.forEach(finish);

  const root = byDir.get("");
  if (root) root.label = "This folder";
  return top.sort((a, b) =>
    a.dir === "" ? -1 : b.dir === "" ? 1 : a.label.localeCompare(b.label),
  );
}
