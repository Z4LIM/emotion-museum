export type DataCenterView = 'archive' | 'farewell' | 'trial';

export interface DataCenterTabItem {
  key: DataCenterView;
  label: string;
  count: number;
  description: string;
}

export interface DataCenterEmptyStateCopy {
  title: string;
  description: string;
  helper: string;
}

export interface ArchiveListItem {
  id: string;
  content: string;
  emotionLabel: string;
  emotionEmoji: string;
  createdAtLabel: string;
  archivedAtLabel: string;
  reflectionCount: number;
}

export interface FarewellListItem {
  id: string;
  content: string;
  emotionLabel: string;
  emotionEmoji: string;
  createdAtLabel: string;
  farewelledAtLabel: string;
  reflectionCount: number;
}

export interface TrialRecordListItem {
  id: string;
  title: string;
  summary: string;
  createdAtLabel: string;
  source: string;
  stateLabel: string;
}
