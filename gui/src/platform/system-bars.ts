/** The icons of the system's status and navigation bars, where the shell draws under them. */
export interface SystemBarIcons {
  /** The icons that read on a page in this scheme: light ones on dark, dark ones on light. */
  set(scheme: "light" | "dark"): void;
}
