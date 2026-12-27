import { FieldError } from './ui.jsx';

const MAX_BYTES = 20 * 1024 * 1024;

export function checkFile(file) {
  if (!file) return 'Choose a PDF file';
  if (!file.name.toLowerCase().endsWith('.pdf')) return 'This file is not a PDF';
  if (file.size > MAX_BYTES) return 'This PDF is bigger than 20 MB';
  return null;
}

const fileSize = (bytes) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

/** `title` says what the PDF is for, `empty` is shown until one is chosen. */
export function FilePicker({ file, error, onPick, title = 'Your PDF', empty = 'PDF, up to 20 MB', action = 'Choose PDF' }) {
  return (
    <div>
      <div className={`relative flex min-h-20 items-center gap-4 rounded-xl border border-dashed bg-mist px-4 py-3 transition-colors duration-150 hover:border-ink has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue ${error ? 'border-red' : 'border-edge'}`}>
        <div className="min-w-0 flex-1">
          <p className={`truncate ${file ? 'font-medium' : 'text-ink-2'}`}>{file ? file.name : empty}</p>
          {file && <p className="text-sm text-ink-3">{fileSize(file.size)}</p>}
        </div>
        <span aria-hidden="true" className="flex h-11 shrink-0 items-center rounded-[10px] border border-line bg-white px-5 font-medium">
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
