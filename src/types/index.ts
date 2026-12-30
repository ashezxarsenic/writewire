export interface FileItem {
  id: string;
  name: string;
  isFolder: boolean;
  parentId: string | null;
  content?: string | null;
  icon?: string | null;
  orderIndex?: number | null;
  createdAt?: string | Date | null;
  updatedAt?: string | Date | null;
}

export type BlockType =
  | "paragraph"
  | "heading1"
  | "heading2"
  | "heading3"
  | "bullet"
  | "numbered"
  | "task"
  | "toggle"
  | "quote"
  | "callout"
  | "divider"
  | "html_widget"
  | "css_style"
  | "code_snippet"
  | "audio_wave";

export interface NoteBlock {
  id: string;
  type: BlockType;
  content: string;
  color?: string;
  bgColor?: string;
  size?: "small" | "normal" | "large" | "xl" | "mono";
  checked?: boolean;
  expanded?: boolean;
  children?: string[];
  language?: string;
  indent?: number; // 0, 1, 2, 3
}

export interface NoteData {
  title: string;
  blocks: NoteBlock[];
  customCss?: string;
}

export interface PlannerEntry {
  id: string;
  month: string;
  day: number;
  title: string;
  content?: string | null;
  completed?: boolean | null;
  createdAt?: string | Date | null;
  updatedAt?: string | Date | null;
}

export interface MediaAsset {
  id: string;
  name: string;
  type: "image" | "video" | "audio" | "file";
  url: string;
  size?: string | null;
  createdAt?: string | Date | null;
}

export interface CodeSnippet {
  id: string;
  title: string;
  language: "html" | "css" | "javascript" | "mixed";
  code: string;
  description?: string | null;
  createdAt?: string | Date | null;
}

export interface CustomCommand {
  id: string;
  label: string;
  description?: string | null;
  category?: string | null;
  snippet: string;
  createdAt?: string | Date | null;
}

export interface ThemeSettings {
  appBg: string;
  sidebarLeftBg: string;
  sidebarRightBg: string;
  topBarBg: string;
  mainEditorBg: string;
  accentColor: string;
  textColor: string;
  fontSize: string;
  fontFamily: string;
  borderStyle: string;
  borderWidth: string;
  borderColor: string;
  borderRadius: string;
  leftPanelLayout: "tree" | "compact" | "pills" | "cozy";
  folderIcon: string;
  fileIcon: string;
  hiddenElements: Record<string, boolean>;
  customComponentStyles?: Record<
    string,
    {
      bg?: string;
      textColor?: string;
      fontSize?: string;
      borderRadius?: string;
      borderColor?: string;
      borderStyle?: string;
      borderWidth?: string;
      padding?: string;
      hidden?: boolean;
    }
  >;
}

export interface ThemeItem {
  id: string;
  name: string;
  isActive: boolean;
  settings: string; // JSON ThemeSettings
  createdAt?: string | Date | null;
  updatedAt?: string | Date | null;
}
