import { Suspense } from "react";
import type { Metadata } from "next";
import { FileManagerView } from "@/components/files/FileManagerView";

export const metadata: Metadata = {
  title: "My Files",
};

export default function FilesPage() {
  return (
    <Suspense>
      <FileManagerView />
    </Suspense>
  );
}
