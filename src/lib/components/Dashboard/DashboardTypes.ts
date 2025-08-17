// types.ts
export interface Section {
    id: string;
    icon: any;
    label: string;
    type: 'single' | 'not-single';
    subsections: Subsection[];
    path?: string;
}

export interface Subsection {
    label: string;
    path: string;
    items: SubsectionItem[];
}

export interface SubsectionItem {
    label: string;
    path: string;
}

export interface SearchResult {
    section: string;
    subsection?: string;
    item?: SubsectionItem;
    type: 'section' | 'subsection' | 'item';
}