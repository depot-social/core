export type DocumentId = string;

export interface StrapiDocumentReference {
  documentId: DocumentId;
}

/** @deprecated Use StrapiDocumentReference for new request payloads. */
export interface TransitionalDocumentReference {
  id: DocumentId;
}

export interface StrapiBaseEntity extends StrapiDocumentReference {
  id: number;
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  id?: string;
  street: string;
  zip: string;
  place: string;
  latitude?: number;
  longitude?: number;
  obfuscatedLatitude?: number;
  obfuscatedLongitude?: number;
}

export type BookingStatus = 'requested' | 'cancelled' | 'confirmed';

export interface Booking extends StrapiBaseEntity {
  start: string;
  end: string;
  bookingStatus: BookingStatus;
  bookedUnits: number;
  title: string;
  resource: Resource;
  resourceOwner: User;
  customer: User;
  customerAddress: Address;
  price?: Price | null;
  commentCustomer: string | null;
}

export type ResourceRelationInput =
  | DocumentId
  | StrapiDocumentReference
  | TransitionalDocumentReference
  | Resource;

type BookingWritableFields = Pick<
  Booking,
  | 'start'
  | 'end'
  | 'bookingStatus'
  | 'bookedUnits'
  | 'title'
  | 'resource'
  | 'customerAddress'
  | 'commentCustomer'
>;

export interface UpdateBookingRequest {
  bookingStatus: 'confirmed' | 'cancelled';
}

export type CreateBookingRequest = Partial<
  Pick<BookingWritableFields, 'title' | 'customerAddress' | 'commentCustomer'>
> & {
  bookingStatus?: 'requested';
  start: string;
  end: string;
  bookedUnits: number;
  resource: ResourceRelationInput;
};

export enum BerlinBookingIntend {
  MEETING = 'Besprechung',
  SPORT = 'Sport',
  COOKING = 'Kochen',
  WORKSHOP = 'Workshop',
  MUSIC = 'Musik',
  EVENT = 'Veranstaltung',
}

export enum BerlinBookingPersonCount {
  ONE_TO_TEN = '1-10',
  TEN_TO_TWENTY = '10-20',
  TWENTY_TO_THIRTY = '20-30',
  THIRTY_TO_FOURTY = '30-40',
  FOURTY_TO_FIFTY = '40-50',
  FIFTY_PLUS = '50+',
}

export interface BerlinBooking extends StrapiBaseEntity {
  projectTitle: string;
  projectDescription: string;
  associationRegistrationNumber?: string;
  projectWebsite?: string;
  intend: BerlinBookingIntend;
  personCount: BerlinBookingPersonCount;
  start: string;
  end: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  acceptAGB: boolean;
  resource: Partial<Resource>;
}

export interface BerlinRaffleEntry extends StrapiBaseEntity {
  provider: string;
  legalEntityType: string;
  contactPerson: string;
  address: {
    street: string;
    zip: string;
    city: string;
  };
  raffleEmail: string;
  contactPhone: string;
  resource?: Partial<Resource>;
}

export interface FAQ extends StrapiBaseEntity {
  question: string;
  slug: string;
  answer: string;
}

export interface Availability {
  id: number;
  documentId: DocumentId;
  title: string;
  start: string | Date;
  end: string | Date | null;
  availableUnits: number;
  resource?: Resource;
}

/**
 * @todo Idea: Separate all populatable fields of an entity
 * and add a param to the fetch function to populate them
 */

export type Media = ImageFormat; /* @todo */

export interface Organization {
  title: string;
  isApproved: boolean;
  type: 'foundation' | 'association' | 'company' | 'misc';
  website?: string;
  proofDocument?: Media;
}

export interface User extends StrapiBaseEntity {
  username: string;
  email: string;
  provider: string;
  confirmed: boolean;
  blocked: boolean;
  firstName: string;
  lastName: string;
  phone: string;
  organizationName: string;
  link?: Link | null;
  salutation?: string;
  address?: Address;
  resources?: Resource[];
  bookingsResourceOwner?: Booking[];
  bookingsCustomer?: Booking[];
  organization: Organization;
}

export interface Conversation extends StrapiBaseEntity {
  users: User[];
  messages: Message[];
}

export enum MessageTypeComponent {
  USER_MESSAGE_TYPE = 'message-types.user-message-type',
  BOOKING_EVENT_MESSAGE_TYPE = 'message-types.booking-event-message-type',
}

interface BaseMessageType {
  __component: MessageTypeComponent;
}

export interface BookingEventMessageType extends BaseMessageType {
  booking: Booking;
}

export interface UserMessageType extends BaseMessageType {
  content: string;
}

export type MessageType = BookingEventMessageType | UserMessageType;

export interface Message extends StrapiBaseEntity {
  id: number;
  createdAt: string;
  sender?: User;
  conversation: number | Conversation;
  messageType: MessageType[];
}

export interface Category extends StrapiBaseEntity {
  title: string;
  resources?: Resource[];
  slug: string;
}

export interface Purpose extends StrapiBaseEntity {
  title: string;
  slug: string;
  resources?: Resource[];
}

export interface District extends StrapiBaseEntity {
  name: string;
  slug: string;
  resources?: Resource[];
}

interface ImageFormat {
  ext: string;
  hash: string;
  height: number;
  width: number;
  size: number;
  mime: string;
  name: string;
  path: string;
  url: string;
  alternativeText: string | null;
}

type ImageFormatKeys = 'small' | 'thumbnail';

export interface UploadedImage extends StrapiBaseEntity {
  // UploadedImage === Media???
  alternativeText: string | null;
  caption: string | null;
  ext: string;
  folderPath: string;
  formats: { [key in ImageFormatKeys]: ImageFormat };
  hash: string;
  height: number;
  width: number;
  size: number;
  mime: string;
  name: string;
  previewUrl: string | null;
  proivder: 'local';
  provider_metadata: string | null;
  url: string;
}

export enum ResourceTypeComponent {
  CONTINGENT_RESOURCE_TYPE = 'resource-types.contingent-resource-type',
  BERLIN_RESOURCE_TYPE = 'resource-types.berlin-resource-type',
}

interface BaseResourceType {
  __component: ResourceTypeComponent;
}

export interface ContingentResourceType extends BaseResourceType {
  __component: ResourceTypeComponent.CONTINGENT_RESOURCE_TYPE;
  availableUnits: number;
  minBookableUnits: number;
  generateRentContract: boolean;
  onlyNotForProfit: boolean;
  extraTextRentContract: string;
  extraTextBookingConfirmation: string;
  openingTimes: string;
}

export type AccessibilityState =
  | 'accessible'
  | 'not_accessible'
  | 'partly_accessible';

export type ResourceType = ContingentResourceType | BerlinResourceType;

export interface BerlinResourceType extends BaseResourceType {
  __component: ResourceTypeComponent.BERLIN_RESOURCE_TYPE;
  provider: string;
  initialRoomName: string;
  roomName: string;
  maxCapacity: string;
  facilities: string;
  facilitiesAdditionalInfo: string;
  roomSizeSqm: number;
  accessibilityState: AccessibilityState;
  accessibilityInfo: string;
  usageHours: string;
  usageFeeDetails: string;
  contactPerson: string;
  contactEmail: string;
  contactPhone: string;
  offerPublishedAt: string;
}

export interface Attribute extends StrapiBaseEntity {
  value: string;
  slug: string;
  recommended: boolean;
}

export interface Link {
  id?: number;
  url: string;
  title: string;
}

export interface ResourceAttribute {
  attribute: Attribute;
  value: string;
}

export interface Resource extends StrapiBaseEntity {
  title: string;
  description: string;
  categories: Category[];
  purposes: Purpose[];
  district: District;
  address: Address;
  images: UploadedImage[];
  slug: string;
  prices?: Price[] | null;
  links?: Link[];
  uploads?: Media[]; // @todo Correct?
  bookings?: Booking[];
  resourceTypes: ResourceType[];
  availabilities?: Availability[];
  attributes?: ResourceAttribute[];
  user: User;
}

/** Resource content used by views which do not need a user relation. */
export type ResourceContent = Pick<
  Resource,
  | 'id'
  | 'documentId'
  | 'createdAt'
  | 'updatedAt'
  | 'title'
  | 'description'
  | 'slug'
  | 'address'
  | 'prices'
  | 'links'
  | 'resourceTypes'
> & {
  images: (Pick<UploadedImage, 'id' | 'url'> &
    Partial<
      Pick<UploadedImage, 'documentId' | 'alternativeText' | 'width' | 'height'>
    >)[];
  categories: Pick<Category, 'id' | 'documentId' | 'title' | 'slug'>[];
  purposes: Pick<Purpose, 'id' | 'documentId' | 'title' | 'slug'>[];
  district: Pick<District, 'id' | 'documentId' | 'name' | 'slug'> | null;
  availabilities?: Pick<
    Availability,
    'id' | 'documentId' | 'title' | 'start' | 'end' | 'availableUnits'
  >[];
  attributes?: ResourceAttribute[];
};

export interface PublicProvider {
  displayName?: string;
  initials?: string;
  organizationName?: string;
  isOrganization?: boolean;
  memberSince?: string;
  website?: { url: string; label: string };
}

export interface PublicResource extends ResourceContent {
  provider: PublicProvider | null;
  /** Text-only address for Ausleihe details; never used for map positioning. */
  displayAddress?: Partial<Pick<Address, 'street' | 'zip'>> | null;
}

export type BookingParty = Pick<
  User,
  'id' | 'firstName' | 'lastName' | 'email' | 'organizationName'
>;

export interface BookingView
  extends Omit<Booking, 'customer' | 'resourceOwner' | 'resource'> {
  customer: BookingParty;
  resourceOwner: BookingParty;
  resource: ResourceContent;
}

export interface ResourcesQuery {
  q?: string;
  categoryIds?: string;
  districtIds?: string;
  purposeIds?: string;
  excludeDocumentId?: string;
  page?: number;
  pageSize?: number;
  sort?: 'default' | 'pinned-title';
}

export const EmptyAddress = (): Address => ({
  id: null,
  street: '',
  zip: '',
  place: '',
  latitude: null,
  longitude: null,
});

export const EmptyResource = (): Resource => ({
  documentId: '',
  id: null,
  createdAt: '',
  updatedAt: '',
  title: '',
  description: '',
  categories: [],
  purposes: [],
  district: null,
  address: EmptyAddress(),
  images: [],
  slug: '',
  prices: [],
  links: null,
  uploads: null,
  resourceTypes: [],
  user: null as User, // @todo HAS to be set by front- or backend
});

// @todo export as fn or class?
export const EmptyBooking = (): Partial<Booking> => ({
  start: '',
  end: '',
  bookingStatus: 'requested' as BookingStatus,
  bookedUnits: 0,
  title: '',
  resource: null,
  resourceOwner: null,
  customer: null,
});

// constructor(start = null, end = null, resource = null, bookedUnits = 0) {
//   this.start = start;
//   this.end = end;
//   this.resource = resource;
//   this.bookedUnits;
// }
export enum PriceTariffType {
  REGULAR = 'regular',
  NOT_FOR_PROFIT = 'notForProfit',
}

export interface Price {
  id: number;
  title: string;
  value: number;
  currency: 'euro' | 'usd';
  duration: number;
  durationType: 'daily' | 'hourly';
  tariffType: PriceTariffType;
  resourceValue: number;
  depositValue: number;
  vatValue: number;
}

// Strapi API
export type StrapiResponseData<T> = T & {
  id: number;
};

export interface StrapiPagination {
  page: number;
  pageSize: number;
  pageCount: number;
  total: number;
}

export interface StrapiResponseMeta {
  pagination?: StrapiPagination;
}

// @todo rename to StrapiIndexResponse<T>?
export interface StrapiResponse<T> {
  data: T;
  meta: StrapiResponseMeta;
}

// Prices API
export interface FetchResourcePriceRequest {
  resource_id: DocumentId;
  start: Date;
  end: Date;
  units: number;
}

// Availabilities API
export type AvailabilitiesGetMaxAvailableResponseData = number | undefined;

export interface AvailabilitiesGetMaxAvailableResponse {
  data: AvailabilitiesGetMaxAvailableResponseData;
}

export interface CalendarDate {
  day: string;
  availableUnits: number;
}

export interface AvailabilitiesGetCalendarResponseData {
  resource: Partial<Resource>;
  dates: CalendarDate[];
}

export interface AvailabilitiesGetCalendarResponse {
  data: AvailabilitiesGetCalendarResponseData;
}

export interface AvailabilitiesGetDashboardResponseData {
  availabilities: Availability[];
  bookingsResourceOwner: Booking[];
  bookingsCustomer: Booking[];
}

export interface AvailabilitiesGetDashboardResponse {
  data: AvailabilitiesGetDashboardResponseData;
}

export interface FetchMaxAvailableUnitsRequest {
  start: Date;
  end: Date;
  resource_id: DocumentId;
  exclude_booking_id?: number;
}

// Socket.io
export enum SocketRequestEvent {
  JOIN = 'join',
  SEND_MESSAGE = 'sendMessage',
  OPEN_CONVERSATION = 'openConversation',
}

export enum SocketResponseEmit {
  AUTHENTICATION_ERROR = 'authentication_error',
  MESSAGE = 'message',
  CONVERSATIONS = 'conversations',
  CONVERSATION_MESSAGES = 'conversation_messages',
}

export interface ConversationSendMessageEventData {
  conversation_id: number | string;
  content: string;
  user_id: number | string;
}

export interface ConversationOpenEventData {
  conversation_id: number | string;
}

// Strapi API
export interface StrapiLoginResponse {
  jwt: string;
  user: User;
}

// Strapi single types
export enum BerlinHomepageSectionComponent {
  RESOURCES_SECTION = 'single-type-blocks.resources-section',
  PROMOTION_SECTION = 'single-type-blocks.promotion-section',
  LINK_LIST_SECTION = 'single-type-blocks.link-list-section',
  FAQS = 'single-type-blocks.faqs',
}

export interface BerlinHomepageHeader {
  id: number;
  image?: UploadedImage | null;
  /** Used as alt text fallback */
  imageDescription?: string | null;
  label?: string | null;
  headline: string;
  subline?: string | null;
  backgroundColor?: Color | null;
  teaserOneHeadline?: string | null;
  teaserOneText?: string | null;
  teaserOneCallToAction?: EditorialPageCallToAction | null;
  teaserOneLink?: EditorialPageCallToAction | null;
  teaserTwoHeadline?: string | null;
  teaserTwoText?: string | null;
  teaserTwoCallToAction?: EditorialPageCallToAction | null;
  teaserTwoLink?: EditorialPageCallToAction | null;
}

export interface BerlinHomepageResourcesSection {
  __component: BerlinHomepageSectionComponent.RESOURCES_SECTION;
  id: number;
  headline?: string | null;
}

export interface BerlinHomepagePromotionSection {
  __component: BerlinHomepageSectionComponent.PROMOTION_SECTION;
  id: number;
  headline: string;
  description?: string | null;
  image?: UploadedImage | null;
  backgroundColor?: Color | null;
  callToAction?: EditorialPageCallToAction | null;
}

export interface IconLink {
  id: number;
  text: string;
  url: string;
  /** Lucide icon name, e.g. "landmark" */
  icon?: string | null;
}

export interface BerlinHomepageLinkListSection {
  __component: BerlinHomepageSectionComponent.LINK_LIST_SECTION;
  id: number;
  headline?: string | null;
  description?: string | null;
  links?: IconLink[];
  callToAction?: EditorialPageCallToAction | null;
}

export interface BerlinHomepageFaqsSection
  extends Omit<EditorialPageFaqsSection, '__component'> {
  __component: BerlinHomepageSectionComponent.FAQS;
}

export type BerlinHomepageSection =
  | BerlinHomepageResourcesSection
  | BerlinHomepagePromotionSection
  | BerlinHomepageLinkListSection
  | BerlinHomepageFaqsSection;

export interface SingleTypeBerlinHomepage extends StrapiBaseEntity {
  publishedAt: string;
  header?: BerlinHomepageHeader | null;
  sections?: BerlinHomepageSection[];
  seo?: StrapiSEO;
}

export interface SingleTypeHomepage {
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  headerHeadline: string;
  headerDescription: string;
  accordionSectionIntroLine: string;
  accordionSectionHeadline: string;
  accordionSectionDescription: string;
  resourcesSectionIntroLine: string;
  resourcesSectionHeadline: string;
  resourcesSectionDescription: string;
  blogSectionIntroLine: string;
  blogSectionHeadline: string;
  placesSectionDescription: string;
  headerResources: Resource[];
  accordionAccordion: AccordionAccordion;
  seo?: StrapiSEO;
}

interface AccordionItem {
  id: number;
  title: string;
  description: string;
  linkPath: string | null;
  linkText: string | null;
  illustration: string | null;
}

interface AccordionAccordion {
  id: number;
  isStacked: boolean;
  accordionItems: AccordionItem[];
}

export interface PageHeader {
  headline: string;
  /** Markdown */
  subline?: string | null;
  image?: UploadedImage | null;
  imageLinkUrl?: string | null;
  backgroundColor?: Color | null;
}

export interface SingleTypeResourcesSearchPage {
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  header?: PageHeader | null;
  faqSectionHeadline?: string;
  faqs: FAQ[];
  seo?: StrapiSEO;
}

export interface StrapiSEOOpenGraph {
  ogDescription?: string;
  ogImage?: Media;
  ogTitle?: string;
  ogType?: string;
  ogUrl?: string;
}

export interface StrapiSEO {
  canonicalURL?: string;
  keywords?: string;
  metaDescription?: string;
  metaImage?: Media;
  metaRobots?: string;
  metaTitle?: string;
  metaViewport?: string;
  openGraph?: StrapiSEOOpenGraph;
  structuredData?: any;
}

export interface SingleTypePage extends StrapiBaseEntity {
  headline: string;
  slug: string;
  content: string;
  publishedAt: string;
  locale: string;
  seo?: StrapiSEO;
}

export interface Color extends StrapiBaseEntity {
  name: string;
  hex: string;
}

export interface EditorialPageHeader {
  id: number;
  image?: UploadedImage | null;
  /** Shown below the image and used as alt text fallback */
  imageDescription?: string | null;
  label?: string | null;
  headline?: string | null;
  /** Markdown */
  subline?: string | null;
  backgroundColor?: Color | null;
}

/** Phosphor icon names (without `ph-` prefix) for call to action buttons */
export type CallToActionIcon =
  | 'arrow-right'
  | 'arrow-up-right'
  | 'download-simple'
  | 'envelope-simple'
  | 'file-text'
  | 'bank'
  | 'selection'
  | 'archive'
  | 'certificate'
  | 'student'
  | 'trophy'
  | 'calendar-dots'
  | 'toolbox';

export interface EditorialPageCallToAction {
  id: number;
  text: string;
  url: string;
  icon?: CallToActionIcon | null;
  hint?: string | null;
}

export enum EditorialPageSectionComponent {
  TEXT_SECTION = 'single-type-blocks.text-section',
  FAQS = 'single-type-blocks.faqs',
  COLLAPSIBLE_SECTION = 'single-type-blocks.collapsible-section',
}

/**
 * Section layout on meta pages: "sidebar" shows intro and call to action of a
 * text section in a left column, "fullWidth" spans the whole content width.
 * Editorial pages ignore it.
 */
export type EditorialPageSectionLayout = 'sidebar' | 'fullWidth';

export interface EditorialPageTextSection {
  __component: EditorialPageSectionComponent.TEXT_SECTION;
  id: number;
  label?: string | null;
  headline?: string | null;
  intro?: string | null;
  content?: string | null;
  callToAction?: EditorialPageCallToAction | null;
  /** Only used on full width sections of meta pages */
  backgroundColor?: Color | null;
  layout?: EditorialPageSectionLayout | null;
}

export interface EditorialPageFaqsSection {
  __component: EditorialPageSectionComponent.FAQS;
  id: number;
  label?: string | null;
  headline?: string | null;
  faqs?: FAQ[];
  backgroundColor?: Color | null;
  callToAction?: EditorialPageCallToAction | null;
  layout?: EditorialPageSectionLayout | null;
}

export interface EditorialPageCollapsibleSection {
  __component: EditorialPageSectionComponent.COLLAPSIBLE_SECTION;
  id: number;
  title: string;
  content?: string | null;
  columns?: 'one' | 'two' | null;
  defaultOpen?: boolean | null;
  /** Only used on full width sections of meta pages */
  backgroundColor?: Color | null;
  layout?: EditorialPageSectionLayout | null;
}

export type EditorialPageSection =
  | EditorialPageTextSection
  | EditorialPageFaqsSection
  | EditorialPageCollapsibleSection;

export interface EditorialPage extends StrapiBaseEntity {
  title: string;
  slug: string;
  header?: EditorialPageHeader | null;
  sections?: EditorialPageSection[];
  publishedAt: string;
  locale: string;
  seo?: StrapiSEO;
}

/** Phosphor icon names (without `ph-` prefix), only used for the generated topic cards */
export type MetaPageIcon =
  | 'file-text'
  | 'calendar-dots'
  | 'list-checks'
  | 'handshake'
  | 'heart'
  | 'scales'
  | 'shield-check'
  | 'info'
  | 'question'
  | 'book-open'
  | 'key'
  | 'users';

export interface MetaPageHeader {
  id: number;
  headline?: string | null;
  /** Markdown */
  subline?: string | null;
  badge?: string | null;
  callToAction?: EditorialPageCallToAction | null;
  backgroundColor?: Color | null;
}

export interface MetaPage extends StrapiBaseEntity {
  title: string;
  slug: string;
  icon?: MetaPageIcon | null;
  /** Hides the page from the "Weitere Themen" cards on other meta pages */
  hideInTopics?: boolean | null;
  header?: MetaPageHeader | null;
  sections?: EditorialPageSection[];
  publishedAt: string;
  locale: string;
  seo?: StrapiSEO;
}

export interface SingleTypeEmailTemplate extends StrapiBaseEntity {
  title: string;
  layout: string;
  bookingRequestTitle: string;
  bookingRequestBody: string;
  bookingConfirmedTitle?: string;
  bookingConfirmedBody?: string;
  bookingCancelledTitle?: string;
  bookingCancelledBody?: string;
  resourceAwaitsActivationTitle: string;
  resourceAwaitsActivationBody: string;
  organizationAwaitsActivationTitle: string;
  organizationAwaitsActivationBody: string;
  berlinBookingTitle: string;
  berlinBookingTitleCopy: string;
  berlinBookingBody: string;
  raffleEntryTitle: string;
  raffleEntryTitleCopy: string;
  raffleEntryBody: string;
  emailConfirmationTitle: string;
  emailConfirmationBody: string;
  resetPasswordTitle: string;
  resetPasswordBody: string;
}
