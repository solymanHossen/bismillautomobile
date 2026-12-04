import { type UserRole } from '@/types';

export type VaultKind = 'credential' | 'document' | 'note';
export interface VaultPermissions {
    view: boolean;
    reveal: boolean;
    download: boolean;
    manage: boolean;
}
export interface VaultEntry {
    id: string;
    title: string;
    kind: VaultKind;
    category: string;
    updatedAt: string;
    filesCount: number;
    permissions: VaultPermissions;
    sharedRoles: UserRole[];
    sharedUsersCount: number;
}
export interface VaultAttachment {
    id: string;
    name: string;
    mimeType: string;
    size: number;
    isImage: boolean;
    downloadUrl: string | null;
    previewUrl: string | null;
}
export interface VaultDetails {
    username: string;
    password: string;
    website: string;
    notes: string;
}
export interface VaultItemResponse {
    entry: VaultEntry;
    attachments: VaultAttachment[];
}
export interface VaultPerson {
    id: number;
    name: string;
    email: string;
    role: UserRole;
}
export interface VaultGrantFlags {
    can_view: boolean;
    can_reveal: boolean;
    can_download: boolean;
}
export interface VaultRoleGrant extends VaultGrantFlags {
    role: 'staff' | 'customer';
}
export interface VaultUserGrant extends VaultGrantFlags {
    user: VaultPerson;
}
export interface VaultAccessResponse {
    roles: VaultRoleGrant[];
    users: VaultUserGrant[];
}
export interface VaultUploadLimits {
    maxFiles: number;
    maxMegabytes: number;
    maxTotalMegabytes: number;
}
