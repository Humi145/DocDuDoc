import type { DocumentItem } from "./types";

export default function DocumentPreview({
  document,
}: {
  document: DocumentItem | null;
}) {
  return (
    <section
      aria-labelledby="document-preview-title"
      className="flex min-h-[32rem] flex-col overflow-hidden rounded-2xl border border-(--primary)/20 bg-white/75 shadow-sm backdrop-blur"
    >
      <div className="border-b border-(--primary)/15 px-6 py-4">
        <h2 id="document-preview-title" className="font-semibold">
          Aperçu du document
        </h2>
        {document && (
          <p className="mt-1 break-words text-sm text-gray-700">{document.name}</p>
        )}
      </div>
      {document ? (
        <iframe
          key={document.id}
          title={`Aperçu de ${document.name}`}
          src={`/api/documents/${encodeURIComponent(document.id)}/file`}
          className="min-h-[32rem] w-full flex-1 bg-white"
        />
      ) : (
        <div className="flex flex-1 items-center justify-center p-8 text-center text-gray-700">
          Sélectionnez un document pour afficher son aperçu.
        </div>
      )}
    </section>
  );
}
