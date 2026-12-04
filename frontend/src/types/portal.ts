export type LinkTargetType = 'local' | 'official' | 'external' | 'unknown';
export type VerificationStatus = 'VERIFIED' | 'INFERRED' | 'MISSING' | 'NOT_RUN';
export type RightsStatus = 'PERMITTED' | 'UNKNOWN' | 'RESTRICTED';

export interface NavItem {
  id: string;
  name: string;
  parentId: string | null;
  sourceUrl: string;
  targetType: LinkTargetType;
  localRoute: string | null;
  verificationStatus: VerificationStatus;
  children: NavItem[];
}

export interface UtilityLink {
  id: string;
  label: string;
  href: string;
  targetType: LinkTargetType;
  localRoute?: string;
}

export interface SiteConfig {
  schoolName: string;
  departmentName: string;
  englishName: string;
  fullTitle: string;
  officialSiteUrl: string;
  logoPath: string;
  govBadgePath: string;
  govBadgeUrl: string;
  observedBaselineDate: string;
  prototypeNotice: string;
  utilityLinks: UtilityLink[];
}

export interface BannerSlide {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  objectPosition: string;
  sourceAsset: string;
  rightsStatus: RightsStatus;
  targetType: LinkTargetType;
  localRoute?: string;
  sourceUrl?: string;
}

export interface ServiceLinkItem {
  id: string;
  title: string;
  sourceUrl: string;
  targetType: LinkTargetType;
  localRoute?: string;
  verificationStatus: VerificationStatus;
}

export interface ServiceGroup {
  id: string;
  slug: string;
  name: string;
  englishName: string;
  iconKey: 'student' | 'teacher' | 'academic' | 'social';
  colorToken: string;
  solidColor: string;
  categoryRoute: string;
  items: ServiceLinkItem[];
}

export interface ArticleAttachment {
  /** 官方原文附件名（已去除"附件："前缀） */
  name: string;
  /** 官方附件直链（jwc.lzu.edu.cn 静态文件） */
  href: string;
  /** 文件类型：pdf / docx / xlsx … */
  type: string;
}

export interface ArticleRecord {
  id: string;
  kind: 'notice' | 'news';
  title: string;
  displayTitle: string;
  titleTruncated: boolean;
  publishedAt: string | null;
  dateStatus: 'VERIFIED' | 'UNVERIFIED';
  categoryId: string;
  categoryLabel: string;
  subCategoryTag: string;
  sourceUrl: string;
  targetType: LinkTargetType;
  localRoute: string;
  image?: string;
  imageSource?: string;
  imageCaption?: string;
  alternateSource?: { label: string; url: string };
  summary: string | null;
  bodyHtml: string | null;
  newsBody?: { kind: 'full' | 'summary'; paragraphs: string[] };
  capturedAt: string;
  evidenceStatus: VerificationStatus;
  /** 首页列表里的原样标题（可能被原站省略号截断） */
  listTitle?: string;
  /** 完整标题的补全来源（官方原文页） */
  titleCompletedFrom?: string;
  /** 发布日期核实来源（官方原文页） */
  dateVerifiedFrom?: string;
  /** 官方原文页核实到的附件清单 */
  attachments?: ArticleAttachment[];
}

export interface NewsPhotoSlide {
  id: string;
  articleId: string | null;
  title: string;
  image: string;
  sourceUrl: string;
  localRoute: string | null;
  targetType: LinkTargetType;
  rightsStatus: RightsStatus;
}

export interface ShowcaseCard {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  description: string;
  image?: string;
  accentColor: string;
  sourceUrl: string;
  targetType: LinkTargetType;
  localRoute?: string;
  evidenceStatus: VerificationStatus;
}

export interface CharacteristicTile {
  id: string;
  title: string;
  shortTag: string;
  iconKey: 'top-talent' | 'base' | 'pathway' | 'micro' | 'minor' | 'mentor' | 'award';
  bgColor: string;
  isLightTile?: boolean;
  sourceUrl: string;
  targetType: LinkTargetType;
  localRoute?: string;
  evidenceStatus: VerificationStatus;
}

export interface ImpressionTile {
  id: string;
  title: string;
  caption: string;
  image: string;
  sourceUrl: string;
  localRoute?: string;
  targetType: LinkTargetType;
  rightsStatus: RightsStatus;
}

export interface QuickSystemItem {
  id: string;
  title: string;
  englishLabel: string;
  description: string;
  categoryTag: string;
  iconKey: string;
  sourceUrl: string;
  requiresLoginNotice: boolean;
  targetType: LinkTargetType;
  verificationStatus: VerificationStatus;
}

export interface CategoryDefinition {
  id: string;
  slug: string;
  name: string;
  englishName: string;
  description: string;
  viewMode: 'notice' | 'news' | 'directory';
  parentSlug: string | null;
  sourceUrl: string;
  sidebarGroupId: string;
}

export interface FooterLinkGroup {
  id: string;
  title: string;
  items: {
    label: string;
    href: string;
    targetType: LinkTargetType;
    localRoute?: string;
  }[];
}

export interface FooterConfig {
  address: string;
  postcode: string;
  phone: string;
  email: string;
  fax: string;
  supervisionHotline: string;
  supervisionEmail: string;
  linkGroups: FooterLinkGroup[];
  copyright: string;
  prototypeDisclaimer: string;
}
