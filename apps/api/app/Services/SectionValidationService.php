<?php

namespace App\Services;

use InvalidArgumentException;

class SectionValidationService
{
    public const ALLOWED_SECTION_TYPES = [
        'hero',
        'text_image',
        'full_image',
        'rich_text',
        'statistics',
        'featured_projects',
        'project_grid',
        'project_carousel',
        'group_companies',
        'founders',
        'business_showcase',
        'testimonials',
        'faq',
        'cta',
        'image_gallery',
        'video',
        'timeline',
        'contact_info',
        'contact_form',
        'spacer',
    ];

    public function validateAndSanitize(array $sections): array
    {
        $validated = [];

        foreach ($sections as $index => $section) {
            $type = $section['section_type'] ?? '';
            if (!in_array($type, self::ALLOWED_SECTION_TYPES, true)) {
                throw new InvalidArgumentException("Invalid section type: {$type} at index {$index}");
            }

            $rawConfig = $section['section_data'] ?? [];
            if (!is_array($rawConfig)) {
                $rawConfig = [];
            }

            // Sanitize string fields against unsafe script injections
            $cleanConfig = $this->sanitizeRecursive($rawConfig);

            $validated[] = [
                'section_type' => $type,
                'section_data' => $cleanConfig,
                'display_order' => (int) ($section['display_order'] ?? ($index + 1)),
                'is_enabled' => (bool) ($section['is_enabled'] ?? true),
            ];
        }

        return $validated;
    }

    protected function sanitizeRecursive(mixed $data): mixed
    {
        if (is_array($data)) {
            $cleaned = [];
            foreach ($data as $key => $val) {
                // Ensure key is alphanumeric/safe
                $safeKey = preg_replace('/[^a-zA-Z0-9_\-]/', '', (string)$key);
                $cleaned[$safeKey] = $this->sanitizeRecursive($val);
            }
            return $cleaned;
        }

        if (is_string($data)) {
            // Reject javascript: or unsafe data URIs in URL fields
            if (preg_match('/^\s*(javascript|vbscript|data):/i', $data)) {
                return '';
            }

            // Strip raw executable script tags or dangerous html
            $sanitized = preg_replace('/<script\b[^>]*>(.*?)<\/script>/is', '', $data);
            $sanitized = preg_replace('/<iframe\b[^>]*>(.*?)<\/iframe>/is', '', $sanitized);
            $sanitized = preg_replace('/(on\w+)\s*=\s*([\'\"][^\"\']*[\'\"]|[^\s>]+)/i', '', $sanitized);

            return $sanitized;
        }

        return $data;
    }
}
