import { FieldError } from './ui.jsx';

const MAX_BYTES = 20 * 1024 * 1024;

export function checkFile(file) {
  if (!file) return 'Choose a PDF file';
  if (!file.name.toLowerCase().endsWith('.pdf')) return 'This file is not a PDF';
  if (file.size > MAX_BYTES) return 'This PDF is bigger than 20 MB';
  return null;
}

const fileSize = (bytes) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

export function FilePicker({ file, error, onPick, title = 'Your PDF', action = 'Choose PDF' }) {
  return (
    <div>
      <div className={`relative flex min-h-24 items-center gap-4 rounded-md border bg-white p-4 transition-colors duration-150 hover:border-ink has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-pen ${error ? 'border-red' : 'border-ink-3'}`}>
        <div className="min-w-0 flex-1">
          <p className={`truncate font-medium ${file ? 'text-pen' : ''}`}>{file ? file.name : title}</p>
          <p className="text-sm leading-5 text-ink-3">{file ? fileSize(file.size) : 'Up to 20 MB'}</p>
        </div>
        <span aria-hidden="true" className="flex h-11 shrink-0 items-center rounded-md border border-ink-3 px-4 font-medium">
          {file ? 'Change' : action}
        </span>
        <input
          type="file"
          name="file"
          accept="application/pdf,.pdf"
          aria-label={`${title}, up to 20 MB`}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'file-error' : undefined}
          onChange={(event) => event.target.files[0] && onPick(event.target.files[0])}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
      </div>
      <FieldError id="file-error">{error}</FieldError>
    </div>
  );
}
