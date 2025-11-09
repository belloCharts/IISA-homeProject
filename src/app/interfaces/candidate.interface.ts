export enum Gender {
    male = 'male',
    female = 'female'
}

export enum Status {
    new = 'new',
    update = 'update'
}

export interface Candidate {
    [x: string]: any;
    id?: number | null,    // Optional (auto-generated)
    fullName: string | null,
    email: string,
    phoneNumber?: string | null,
    age?: string | null,
    address?: string | null,
    hobbies?: string[] | null,
    whyPerfectCandidate?: string | null,
    gender?: Gender.male | Gender.female,
    image?: Blob | null,
    createdAt: number,
    expiresAt: number,
};

// Analytics
// editCount: number;
// lastEditedAt?: Date;

// core/models/analytics.model.ts
export interface Analytics {
    totalVisits: number;
    totalRegistrations: number;
    conversionRate: number;
    visitTimestamps: Date[];
    registrationTimestamps: Date[];
}

export interface AgeBreakdown {
    ageGroup: string;  // "18-25", "26-35", etc.
    count: number;
}

export interface LocationData {
    city: string;
    count: number;
    coordinates: { lat: number; lng: number };
}

// export interface Submission {
//     data: Candidate,
//     // submissionId: string,
    
// }