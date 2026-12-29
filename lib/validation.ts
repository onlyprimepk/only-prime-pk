import {
  ALLOWED_AVATAR_MIME_TYPES,
  ALLOWED_MIME_TYPES,
  MAX_AVATAR_SIZE_BYTES,
  MAX_FILE_SIZE_BYTES,
} from "./constants";
import { formatBytes } from "./utils";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return "Email address is required.";
  if (!EMAIL_RE.test(trimmed)) return "Please enter a valid email address.";
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return "Password is required.";
  if (password.length < 8) return "Password must be at least 8 characters long.";
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Password must include both letters and numbers.";
  }
  return null;
}

export function validateDisplayName(name: string): string | null {
  const trimmed = name.trim();
  if (trimmed.length < 2) return "Name must be at least 2 characters.";
  if (trimmed.length > 80) return "Name must be 80 characters or fewer.";
  return null;
}

export function validateFolderName(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) return "Folder name is required.";
  if (trimmed.length > 120) return "Folder name must be 120 characters or fewer.";
  if (/[\\/:*?"<>|]/.test(trimmed)) {
    return 'Folder name cannot contain \\ / : * ? " < > |';
  }
  return null;
}

export function validateVaultFile(file: File): string | null {
  if (!file.name.trim()) return "File must have a valid name.";
  if (file.size <= 0) return `"${file.name}" is empty.`;
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `"${file.name}" exceeds the ${formatBytes(MAX_FILE_SIZE_BYTES, 0)} per-file limit.`;
  }
  if (file.type && !ALLOWED_MIME_TYPES.has(file.type)) {
    return `File type "${file.type}" is not permitted in the vault.`;
  }
  return null;
}

export function validateAvatarFile(file: File): string | null {
  if (file.size <= 0) return "Please select a non-empty image.";
  if (file.size > MAX_AVATAR_SIZE_BYTES) {
    return `Avatar must be smaller than ${formatBytes(MAX_AVATAR_SIZE_BYTES, 0)}.`;
  }
  if (!ALLOWED_AVATAR_MIME_TYPES.has(file.type)) {
    return "Avatar must be a JPEG, PNG, WebP, or GIF image.";
  }
  return null;
}
