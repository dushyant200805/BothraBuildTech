import mongoose from 'mongoose';

// 1. Projects Schema
const ProjectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    category: { type: String, default: 'Commercial' },
    status: {
      type: String,
      enum: ['Completed', 'Ongoing', 'Upcoming'],
      default: 'Ongoing',
    },
    location: { type: String, default: 'Jaipur, Rajasthan' },
    year: { type: String, default: '2024' },
    area: { type: String, default: '' },
    tagline: { type: String, default: '' },
    description: { type: String, default: '' },
    details: { type: String, default: '' },
    content: { type: String, default: '' },
    features: [{ type: String }],
    tags: [{ type: String }],
    image: { type: String, required: true },
    gallery: [{ type: String }],
    specs: { type: Map, of: String, default: {} },
    published: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  // strict:false so admin-managed custom fields (aboutImage, infrastructureImage,
  // galleryHeadings, section background colors, brochurePages, etc.) persist in MongoDB
  { timestamps: true, strict: false }
);

// 2. Reviews / Testimonials Schema
const ReviewSchema = new mongoose.Schema(
  {
    author: { type: String, required: true },
    role: { type: String, default: 'Client Representative' },
    company: { type: String, default: '' },
    content: { type: String, required: true },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    project: { type: String, default: '' },
    approved: { type: Boolean, default: true },
    featured: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// 3. Blogs & Articles Schema
const BlogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    excerpt: { type: String, default: '' },
    content: { type: String, required: true },
    coverImage: { type: String, default: '/architecture-minimal-blue-building.jpg' },
    author: { type: String, default: 'Bothra Buildtech Editorial' },
    tags: [{ type: String }],
    readTime: { type: String, default: '4 min read' },
    status: { type: String, enum: ['published', 'draft'], default: 'published' },
    publishedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// 4. Media & Image Assets Schema
const MediaSchema = new mongoose.Schema(
  {
    title: { type: String, default: '' },
    url: { type: String, required: true },
    category: { type: String, default: 'portfolio' },
    alt: { type: String, default: '' },
    mimeType: { type: String, default: 'image/jpeg' },
    size: { type: Number, default: 0 },
    dimensions: { type: String, default: '' },
  },
  { timestamps: true }
);

// 5. Dynamic CMS Pages & Custom Sections Schema
const SectionItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    type: { type: String, default: '' },
    section_type: { type: String, default: '' },
    label: { type: String, default: '' },
    order: { type: Number, default: 0 },
    display_order: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
    is_enabled: { type: Boolean, default: true },
    data: { type: mongoose.Schema.Types.Mixed, default: {} },
    section_data: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { _id: false, strict: false }
);

const PageSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    path: { type: String, required: true, unique: true },
    templateKey: { type: String, default: 'standard' },
    status: { type: String, enum: ['published', 'draft'], default: 'published' },
    isIndexable: { type: Boolean, default: true },
    seo: {
      title: { type: String, default: '' },
      description: { type: String, default: '' },
      ogImage: { type: String, default: '' },
      canonicalUrl: { type: String, default: '' },
    },
    sections: [SectionItemSchema],
  },
  { timestamps: true }
);

// 6. Inquiries Schema
const InquirySchema = new mongoose.Schema(
  {
    id: { type: String },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, default: '' },
    company: { type: String, default: '' },
    subject: { type: String, default: '' },
    message: { type: String, required: true },
    category: { type: String, default: 'General Inquiry' },
    project: { type: String, default: 'General Inquiry' },
    budget: { type: String, default: 'To be discussed' },
    location: { type: String, default: 'Rajasthan / NCR' },
    source: { type: String, default: 'Website Contact Desk' },
    status: {
      type: String,
      enum: ['new', 'in_discussion', 'contacted', 'converted', 'archived', 'in_review', 'resolved'],
      default: 'new',
    },
    notes: { type: Array, default: [] },
    ip: { type: String, default: '' },
  },
  { timestamps: true }
);

// 7. Users & Admin Auth Schema
const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['super_admin', 'editor', 'viewer'], default: 'super_admin' },
    permissions: [{ type: String }],
  },
  { timestamps: true }
);

// 8. Content Version History & Rollback Schema
const ContentChangeSchema = new mongoose.Schema(
  {
    field: { type: String, required: true },
    sectionId: { type: String, default: '' },
    sectionLabel: { type: String, default: '' },
    changeType: { type: String, default: 'modified' }, // 'modified', 'added', 'removed', 'reordered', 'restored'
    oldValue: { type: mongoose.Schema.Types.Mixed, default: null },
    newValue: { type: mongoose.Schema.Types.Mixed, default: null },
  },
  { _id: false }
);

const ContentVersionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    pageId: { type: String, required: true, index: true },
    pageTitle: { type: String, required: true },
    versionNumber: { type: Number, required: true },
    status: { type: String, enum: ['draft', 'published', 'restored'], default: 'published' },
    summary: { type: String, default: 'Content snapshot' },
    changes: [ContentChangeSchema],
    snapshot: { type: mongoose.Schema.Types.Mixed, required: true },
    author: { type: String, default: 'Administrator' },
    restoredFromVersion: { type: Number, default: null },
  },
  { timestamps: true }
);

// 9. Centralized Reusable Assets Schema
const AssetSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    type: {
      type: String,
      required: true,
      enum: ['project', 'testimonial', 'faq', 'service', 'founder', 'business', 'slider'],
      index: true,
    },
    title: { type: String, required: true },
    slug: { type: String, default: '' },
    category: { type: String, default: 'General' },
    description: { type: String, default: '' },
    image: { type: String, default: '' },
    gallery: [{ type: String }],
    data: { type: mongoose.Schema.Types.Mixed, default: {} },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
    tags: [{ type: String }],
    assignedPages: [{ type: String }], // pages referencing this asset
  },
  { timestamps: true }
);

// 10. Asset Version History Schema
const AssetVersionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    assetId: { type: String, required: true, index: true },
    assetType: { type: String, required: true },
    versionNumber: { type: Number, required: true },
    snapshot: { type: mongoose.Schema.Types.Mixed, required: true },
    changes: [{ type: mongoose.Schema.Types.Mixed }],
    summary: { type: String, default: 'Asset revised' },
    author: { type: String, default: 'Administrator' },
  },
  { timestamps: true }
);

// 11. Navigation Menus Schema
const MenuItemSchema = new mongoose.Schema(
  {
    id: { type: String },
    label: { type: String, required: true },
    path: { type: String, default: '' },
    url: { type: String, default: '' },
    target: { type: String, default: '_self' },
    icon: { type: String, default: '' },
    order: { type: Number, default: 0 },
    children: { type: Array, default: [] },
  },
  { _id: false, strict: false }
);

const NavigationMenuSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    location: { type: String, default: 'header' },
    items: [MenuItemSchema],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, strict: false }
);

// Avoid recompiling existing models in hot-reload or serverless
export const Project = mongoose.models.Project || mongoose.model('Project', ProjectSchema);
export const Review = mongoose.models.Review || mongoose.model('Review', ReviewSchema);
export const Blog = mongoose.models.Blog || mongoose.model('Blog', BlogSchema);
export const Media = mongoose.models.Media || mongoose.model('Media', MediaSchema);
export const Page = mongoose.models.Page || mongoose.model('Page', PageSchema);
export const Inquiry = mongoose.models.Inquiry || mongoose.model('Inquiry', InquirySchema);
export const User = mongoose.models.User || mongoose.model('User', UserSchema);
export const ContentVersion = mongoose.models.ContentVersion || mongoose.model('ContentVersion', ContentVersionSchema);
export const Asset = mongoose.models.Asset || mongoose.model('Asset', AssetSchema);
export const AssetVersion = mongoose.models.AssetVersion || mongoose.model('AssetVersion', AssetVersionSchema);
export const NavigationMenu = mongoose.models.NavigationMenu || mongoose.model('NavigationMenu', NavigationMenuSchema);
