import type { EntityImage, NamedEntity } from "../../types/api";

export interface M2Plant extends NamedEntity {
  scientificName: string | null;
}

export interface M2Disease extends NamedEntity {
  englishName: string | null;
  description: string | null;
  severity: string | null;
  plant: M2Plant | null;
}

export interface M2Context {
  plantId: string | null;
  varietyId: string | null;
  varietyLabel: string | null;
  note: string | null;
}

export interface M2Pathogen extends NamedEntity {
  scientificName: string | null;
  taxon: string | null;
  relatedDiseases: NamedEntity[];
}

export interface M2Symptom extends NamedEntity {
  partId: string | null;
  partLabel: string | null;
  code: string | null;
  definition: string | null;
  image?: EntityImage | null;
  canonicalId: string | null;
  canonicalLabel: string | null;
}

export interface M2Reference extends NamedEntity {
  title: string | null;
  year: string | null;
  url: string | null;
  author: string | null;
}

export interface PathogenIdentification {
  disease: M2Disease;
  context: M2Context;
  pathogens: M2Pathogen[];
  hostPlants: M2Plant[];
  symptoms: M2Symptom[];
  references: M2Reference[];
  meta: {
    pathogenCount: number;
    symptomCount: number;
    referenceCount: number;
  };
}

export interface PathogenIdentificationRequest {
  diseaseId: string;
  plantId?: string;
  varietyId?: string;
}
