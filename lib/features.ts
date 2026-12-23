export interface Feature {
  id: string;
  label: string;
  default: boolean;
  // Features with the same group are listed together and share an all on/off switch in the popup.
  group?: string;
}

export interface Site {
  id: string;
  label: string;
  features: Feature[];
}
