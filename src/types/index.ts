export interface HealthResponse {
  status: string;
  triple_count: number;
  class_count: number;
  object_property_count: number;
  datatype_property_count: number;
  individual_count: number;
}

export interface ClassItem {
  id: string;
  uri: string;
  label: string;
  parents?: string[];
  children?: string[];
  instances?: string[];
  description?: string | null;
}

export interface PropertyItem {
  id: string;
  uri: string;
  label: string;
  property_type: 'object' | 'datatype';
  domain_id?: string | null;
  range_id?: string | null;
  range_datatype?: string | null;
  inverse_of?: string | null;
  transitive: boolean;
  description?: string | null;
}

export interface LiteralValue {
  property_id: string;
  value: string;
  datatype?: string | null;
  language?: string | null;
}

export interface RelationValue {
  property_id: string;
  target_id: string;
  target_label?: string;
}

export interface EntityItem {
  id: string;
  uri: string;
  label: string;
  class_ids: string[];
  description?: string | null;
  literals: LiteralValue[];
  relations: RelationValue[];
}

export interface SearchResultItem {
  id: string;
  uri: string;
  label: string;
  score: number;
  entity_classes: string[];
  description?: string | null;
  reasons: string[];
  extra: Record<string, unknown>;
}

export interface SearchResponse {
  strategy: string;
  query?: string | null;
  count: number;
  results: SearchResultItem[];
  source_entity?: string;
  depth?: number;
}

export interface SearchPathStep {
  from?: string;
  to?: string;
  relation?: string;
  direction?: string;
  edge?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface SearchPathResponse {
  found: boolean;
  step_count: number;
  source?: string | Record<string, unknown>;
  target?: string | Record<string, unknown>;
  source_entity?: string | Record<string, unknown>;
  target_entity?: string | Record<string, unknown>;
  steps?: SearchPathStep[];
  pretty_steps: string[];
}

export interface ApiErrorShape {
  detail?: string;
}
