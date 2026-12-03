import { test, expect } from "bun:test";
import { folderTree, type FolderNode } from "../app/lib/group";

const pdf = (path: string) => {
  const cut = path.lastIndexOf("/");
  return { path, name: path.slice(cut + 1), dir: cut === -1 ? "" : path.slice(0, cut) };
};

const shape = (nodes: FolderNode[]): unknown =>
  nodes.map((n) => [n.dir, n.label, n.count, n.items.map((p) => p.name), shape(n.children)]);

test("folderTree nests subfolders, root files first", () => {
  const tree = folderTree(
    ["b/x/deep/3.pdf", "top.pdf", "b/1.pdf", "a/2.pdf", "b/c/4.pdf"].map(pdf) as never,
  );
  expect(shape(tree)).toEqual([
    ["", "This folder", 1, ["top.pdf"], []],
    ["a", "a", 1, ["2.pdf"], []],
    ["b", "b", 3, ["1.pdf"], [
      ["b/c", "c", 1, ["4.pdf"], []],
      // no PDF of its own, kept because "deep" has one
      ["b/x", "x", 1, [], [["b/x/deep", "deep", 1, ["3.pdf"], []]]],
    ]],
  ]);
});

test("folderTree of nothing is empty", () => {
  expect(folderTree([])).toEqual([]);
});
