import React, { useState, useEffect } from 'react';
import { X, Image as ImageIcon } from 'lucide-react';
import MediaPickerModal from '../ui/MediaPickerModal';

export default function SectionConfigModal({ isOpen, onClose, section, onSave }) {
  const [formData, setFormData] = useState({});
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [mediaPickerField, setMediaPickerField] = useState(null);

  useEffect(() => {
    if (section) {
      const initial = { ...(section.section_data || section.config || section.data || {}) };
      if (initial.title && !initial.heading) initial.heading = initial.title;
      if (initial.tagline && !initial.subheading) initial.subheading = initial.tagline;
      if (initial.eyebrow && !initial.subheading) initial.subheading = initial.eyebrow;
      if (initial.subtitle && !initial.subheading) initial.subheading = initial.subtitle;
      setFormData(initial);
    }
  }, [section]);

  if (!isOpen || !section) return null;

  const rawType = section.section_type || section.type || 'section';

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleMediaSelect = (url) => {
    if (mediaPickerField) {
      handleChange(mediaPickerField, url);
    }
  };

  const openPicker = (field) => {
    setMediaPickerField(field);
    setShowMediaPicker(true);
  };

  const renderFields = () => {
    return (
      <div className="space-y-4">
        {/* Universal Heading field */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
            Section Heading / Title
          </label>
          <input
            type="text"
            value={formData.heading ?? formData.title ?? ''}
            onChange={(e) => {
              handleChange('heading', e.target.value);
              handleChange('title', e.target.value);
            }}
            className="admin-input"
            placeholder="Enter section heading"
          />
        </div>

        {/* Subheading / Eyebrow */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
            Subheading / Eyebrow Badge
          </label>
          <input
            type="text"
            value={formData.subheading ?? formData.eyebrow ?? formData.tagline ?? ''}
            onChange={(e) => {
              handleChange('subheading', e.target.value);
              handleChange('eyebrow', e.target.value);
            }}
            className="admin-input"
            placeholder="e.g. A construction & development brand"
          />
        </div>

        {/* Description or Content */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
            Description / Text Content
          </label>
          <textarea
            rows={4}
            value={formData.description ?? formData.content ?? ''}
            onChange={(e) => {
              handleChange('description', e.target.value);
              handleChange('content', e.target.value);
            }}
            className="admin-input resize-none"
            placeholder="Enter descriptive copy..."
          />
        </div>

        {/* Image / Background URL with Media Picker */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
            Image / Background Photo
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={formData.backgroundImage ?? formData.imageUrl ?? formData.image ?? ''}
              onChange={(e) => {
                handleChange('backgroundImage', e.target.value);
                handleChange('imageUrl', e.target.value);
              }}
              className="admin-input flex-1"
              placeholder="/city-office-skyline.jpg or https://..."
            />
            <button
              type="button"
              onClick={() => openPicker(formData.backgroundImage !== undefined ? 'backgroundImage' : 'imageUrl')}
              className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 text-xs font-semibold flex items-center gap-1.5"
            >
              <ImageIcon className="w-4 h-4" />
              <span>Select</span>
            </button>
          </div>
        </div>

        {/* Primary Action Button */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Primary Button Text
            </label>
            <input
              type="text"
              value={formData.buttonLabel ?? formData.primaryBtnLabel ?? ''}
              onChange={(e) => {
                handleChange('buttonLabel', e.target.value);
                handleChange('primaryBtnLabel', e.target.value);
              }}
              className="admin-input"
              placeholder="e.g. Explore projects"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Destination URL
            </label>
            <input
              type="text"
              value={formData.buttonUrl ?? formData.primaryBtnUrl ?? ''}
              onChange={(e) => {
                handleChange('buttonUrl', e.target.value);
                handleChange('primaryBtnUrl', e.target.value);
              }}
              className="admin-input"
              placeholder="/projects"
            />
          </div>
        </div>

        {/* Secondary Action Button (Hero & CTA) */}
        {(rawType === 'hero' || rawType === 'cta') && (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Secondary Button Text
              </label>
              <input
                type="text"
                value={formData.secondaryBtnLabel ?? ''}
                onChange={(e) => handleChange('secondaryBtnLabel', e.target.value)}
                className="admin-input"
                placeholder="e.g. Discover our story"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Secondary Destination URL
              </label>
              <input
                type="text"
                value={formData.secondaryBtnUrl ?? ''}
                onChange={(e) => handleChange('secondaryBtnUrl', e.target.value)}
                className="admin-input"
                placeholder="/about-us"
              />
            </div>
          </div>
        )}

        {/* Contact Form & Office Details */}
        {(rawType === 'contact_form' || section?.id === 'sec_cnt_form') && (
          <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
            <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Contact Channels &amp; Office Locations
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                  Direct Email
                </label>
                <input
                  type="email"
                  value={formData.email ?? 'contact@bothrabuildtech.com'}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className="admin-input"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={formData.phone ?? '+91 141 237 8900'}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  className="admin-input"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                  WhatsApp Number
                </label>
                <input
                  type="text"
                  value={formData.whatsapp ?? '+91 141 237 8900'}
                  onChange={(e) => handleChange('whatsapp', e.target.value)}
                  className="admin-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Office 1 Title &amp; Address
                </label>
                <input
                  type="text"
                  value={formData.office1Title ?? 'Jaipur (HQ)'}
                  onChange={(e) => handleChange('office1Title', e.target.value)}
                  className="admin-input"
                  placeholder="Office Title"
                />
                <textarea
                  rows={3}
                  value={formData.office1Address ?? 'Bothra Tower, M.I. Road,\n4th Floor, C-Scheme,\nJaipur, Rajasthan 302001'}
                  onChange={(e) => handleChange('office1Address', e.target.value)}
                  className="admin-input"
                  placeholder="One line per address line"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Office 2 Title &amp; Address
                </label>
                <input
                  type="text"
                  value={formData.office2Title ?? 'Corporate Office'}
                  onChange={(e) => handleChange('office2Title', e.target.value)}
                  className="admin-input"
                  placeholder="Office Title"
                />
                <textarea
                  rows={3}
                  value={formData.office2Address ?? 'Bothra House, Civil Lines,\nNear High Court Circle,\nJodhpur, Rajasthan 342001'}
                  onChange={(e) => handleChange('office2Address', e.target.value)}
                  className="admin-input"
                  placeholder="One line per address line"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                Checklist Heading
              </label>
              <input
                type="text"
                value={formData.benefitsHeading ?? 'Working with us, you can'}
                onChange={(e) => handleChange('benefitsHeading', e.target.value)}
                className="admin-input"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                Checklist Items (one per line)
              </label>
              <textarea
                rows={4}
                value={
                  formData.benefitsText ??
                  'Improve structural longevity and architectural distinction\nSustainable engineering with certified environmental standards\nAccelerate project milestone delivery with complete transparency\nComprehensive asset governance and long-term facility support'
                }
                onChange={(e) => handleChange('benefitsText', e.target.value)}
                className="admin-input"
              />
            </div>
          </div>
        )}

        {/* Section specific layouts (Image placement, alignment, themes) */}
        {('imagePlacement' in formData || rawType === 'text_image') && (
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Image Placement
            </label>
            <select
              value={formData.imagePlacement || 'right'}
              onChange={(e) => handleChange('imagePlacement', e.target.value)}
              className="admin-input"
            >
              <option value="right">Right Side</option>
              <option value="left">Left Side</option>
            </select>
          </div>
        )}

        {('textAlign' in formData || rawType === 'hero') && (
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Text Alignment
            </label>
            <select
              value={formData.textAlign || 'left'}
              onChange={(e) => handleChange('textAlign', e.target.value)}
              className="admin-input"
            >
              <option value="left">Left Align</option>
              <option value="center">Center Align</option>
            </select>
          </div>
        )}

        {('bgTheme' in formData || rawType === 'cta') && (
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Background Theme
            </label>
            <select
              value={formData.bgTheme || 'indigo'}
              onChange={(e) => handleChange('bgTheme', e.target.value)}
              className="admin-input"
            >
              <option value="indigo">Bothra Indigo</option>
              <option value="sandstone">Sandstone Neutral</option>
              <option value="dark">Dark Charcoal</option>
            </select>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
        <div className="w-full max-w-2xl max-h-[85vh] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden">
          <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Edit Section: {section.section_type}
              </h3>
              <p className="text-xs text-slate-500">Configure content properties and display parameters</p>
            </div>
            <button type="button" onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {renderFields()}
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onSave(formData);
                onClose();
              }}
              className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-sm"
            >
              Apply Settings
            </button>
          </div>
        </div>
      </div>

      <MediaPickerModal
        isOpen={showMediaPicker}
        onClose={() => setShowMediaPicker(false)}
        onSelect={handleMediaSelect}
        currentUrl={formData[mediaPickerField] || ''}
      />
    </>
  );
}
