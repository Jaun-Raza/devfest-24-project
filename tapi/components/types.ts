export interface UserData {
    username: string;
    email: string;
    city: string;
    isVerified: boolean;
    createdAt: string;
}

export interface OrderedCard {
    cardId: string;
    displayName: string;
    status: string;
}

export interface Profile {
    profileId: string;
    templateNumber: number;
    createdAt: string;
    assignedTo: string | null;
}

export interface PaginationData {
    currentPage: number;
    totalPages: number;
    totalItems: number;
}

export type AccountTab = 'overview' | 'orders' | 'profiles' | 'analytics' | 'crm' | 'security';