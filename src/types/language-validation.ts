export interface LanguageValidationDetailLanguage {
  name: string;
  percentage: number;
  supported: boolean;
}

export interface LanguageValidationDetail {
  repositoryName: string;
  languages: LanguageValidationDetailLanguage[];
}

export interface LanguageValidationNotification {
  type: "language_validation";
  timestamp: string;
  installationId: string;
  data: {
    totalRepositories: number;
    supportedCount: number;
    unsupportedCount: number;
    unsupportedLanguages: string[];
    unsupportedRepositoryNames: string[];
    helpUrl: string;
    details?: LanguageValidationDetail[];
  };
}
