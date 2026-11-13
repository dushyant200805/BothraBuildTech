import React, { useState, useEffect } from 'react';
import { X, Image as ImageIcon } from 'lucide-react';
import MediaPickerModal from '../ui/MediaPickerModal';

export default function SectionConfigModal({ isOpen, onClose, section, onSave }) {
  const [formData, setFormData] = useState({});
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [mediaPickerField, setMediaPickerField] = useState(null);

  useEffect(() => {
    if (section) {
      setFormData({ ...(section.section_data || {}) });
    }
  }, [section]);

  if (!isOpen || !section) return null;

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
        {/* Universal Heading field if applicable */}
        {'heading' in (section.section_data || {}) && (
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Section Heading
            </label>
            <input
              type="text"
              value={formData.heading || ''}
              onChange={(e) => handleChange('heading', e.target.value)}
              className="admin-input"
              placeholder="Enter section heading"
            />
          </div>
        )}

        {/* Subheading */}
        {'subheading' in (section.section_data || {}) && (
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Subheading / Eyebrow
            </label>
            <input
              type="text"
              value={formData.subheading || ''}
              onChange={(e) => handleChange('subheading', e.target.value)}
              className="admin-input"
              placeholder="e.g. Sustainable Construction"
            />
          </div>
        )}

        {/* Description or Content */}
        {('description' in (section.section_data || {}) || 'content' in (section.section_data || {})) && (
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Description / Text Content
            </label>
            <textarea
              rows={4}
              value={formData.description || formData.content || ''}
              onChange={(e) => {
                if ('description' in formData) handleChange('description', e.target.value);
                else handleChange('content', e.target.value);
              }}
              className="admin-input resize-none"
              placeholder="Enter descriptive copy..."
            />
          </div>
        )}

        {/* Image URL with Media Picker */}
        {('imageUrl' in (section.section_data || {}) || 'backgroundImage' in (section.section_data || {})) && (
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
              Image / Background
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={formData.imageUrl || formData.backgroundImage || ''}
                onChange={(e) => {
                  if ('imageUrl' in (section.section_data || {})) handleChange('imageUrl', e.target.value);
                  else handleChange('backgroundImage', e.target.value);
                }}
                className="admin-input flex-1"
                placeholder="/residential-project.webp"
              />
              <button
                type="button"
                onClick={() => openPicker('imageUrl' in (section.section_data || {}) ? 'imageUrl' : 'backgroundImage')}
                className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 text-xs font-semibold flex items-center gap-1.5"
              >
                <ImageIcon className="w-4 h-4" />
                <span>Select</span>
              </button>
            </div>
          </div>
        )}

        {/* Buttons */}
        {('buttonLabel' in (section.section_data || {}) || 'primaryBtnLabel' in (section.section_data || {})) && (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Button Label
              </label>
              <input
                type="text"
                value={formData.buttonLabel || formData.primaryBtnLabel || ''}
                onChange={(e) => {
                  if ('buttonLabel' in (section.section_data || {})) handleChange('buttonLabel', e.target.value);
                  else handleChange('primaryBtnLabel', e.target.value);
                }}
                className="admin-input"
                placeholder="Explore Projects"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Destination Link
              </label>
              <input
                type="text"
                value={formData.buttonUrl || formData.primaryBtnUrl || ''}
                onChange={(e) => {
                  if ('buttonUrl' in (section.section_data || {})) handleChange('buttonUrl', e.target.value);
                  else handleChange('primaryBtnUrl', e.target.value);
                }}
                className="admin-input"
                placeholder="/projects"
              />
            </div>
          </div>
        )}

        {/* Section specific layouts (Image placement, alignment, themes) */}
        {'imagePlacement' in (section.section_data || {}) && (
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

        {'textAlign' in (section.section_data || {}) && (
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

        {'bgTheme' in (section.section_data || {}) && (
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
