import { useMemo, useState } from 'react';
import DOMPurify from 'dompurify';
import {
  ArrowDown,
  ArrowUp,
  Download,
  Eye,
  EyeOff,
  Layers,
} from 'lucide-react';
import { EditableLayerMeta } from '../../types/wishora';

interface SvgPreset {
  id: string;
  name: string;
  bg: string;
  layers: EditableLayerMeta[];
}

const BRAND_SWATCHES = ['#123B32', '#6B1F3A', '#D6B66C', '#4A1428', '#F7F2EA', '#17151A', '#FFFFFF'];

const SVG_PRESETS: SvgPreset[] = [
  {
    id: 'nikah-arch',
    name: 'Nikah Lace Crest',
    bg: '#F7F2EA',
    layers: [
      { id: 'bg-panel', label: 'Backdrop Paper', visible: true, fill: '#F7F2EA' },
      { id: 'outer-frame', label: 'Gold Arch Frame', visible: true, fill: '#D6B66C' },
      { id: 'ornament-top', label: 'Arabesque Crest', visible: true, fill: '#123B32' },
      { id: 'calligraphy-text', label: 'Arabic Header', visible: true, isText: true, fill: '#B89443', text: 'بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ' },
      { id: 'lead-text', label: 'Subtitle Line', visible: true, isText: true, fill: '#4A433D', text: 'Together with their families' },
      { id: 'names-text', label: 'Couple Names', visible: true, isText: true, fill: '#123B32', text: 'Ayesha & Nabil' },
      { id: 'date-text', label: 'Date & Venue', visible: true, isText: true, fill: '#6B1F3A', text: 'June 26, 2027 · Dhaka' },
    ],
  },
  {
    id: 'royal-burgundy',
    name: 'Royal Burgundy Velvet',
    bg: '#4A1428',
    layers: [
      { id: 'bg-panel', label: 'Velvet Surface', visible: true, fill: '#4A1428' },
      { id: 'outer-frame', label: 'Champagne Border', visible: true, fill: '#D6B66C' },
      { id: 'ornament-top', label: 'Inner Arch', visible: true, fill: '#F7F2EA' },
      { id: 'lead-text', label: 'Kicker Text', visible: true, isText: true, fill: '#6B1F3A', text: 'With full hearts' },
      { id: 'names-text', label: 'Names Title', visible: true, isText: true, fill: '#4A1428', text: 'Farhana & Tariq' },
      { id: 'date-text', label: 'Event Date', visible: true, isText: true, fill: '#8B6D2E', text: 'Saturday · 9 March 2027' },
    ],
  },
  {
    id: 'emerald-eid',
    name: 'Emerald Eid Mubarak',
    bg: '#123B32',
    layers: [
      { id: 'bg-panel', label: 'Emerald Silk', visible: true, fill: '#123B32' },
      { id: 'outer-frame', label: 'Gold Filigree Frame', visible: true, fill: '#D6B66C' },
      { id: 'ornament-top', label: 'Crescent Accent', visible: true, fill: '#D6B66C' },
      { id: 'calligraphy-text', label: 'Arabic Greeting', visible: true, isText: true, fill: '#E8D5A3', text: 'عِيدٌ مُبَارَكٌ' },
      { id: 'names-text', label: 'Main Greeting', visible: true, isText: true, fill: '#F7F2EA', text: 'Eid Mubarak' },
      { id: 'date-text', label: 'Sender Line', visible: true, isText: true, fill: '#D6B66C', text: 'From The Karim Family' },
    ],
  },
];

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildLayeredSvg(presetId: string, layers: EditableLayerMeta[]): string {
  const parts = layers
    .filter((l) => l.visible)
    .map((layer) => {
      const fill = layer.fill || '#123B32';
      if (layer.id === 'bg-panel') {
        return `<g id="${layer.id}"><rect x="0" y="0" width="420" height="600" fill="${fill}" /></g>`;
      }
      if (layer.id === 'outer-frame') {
        if (presetId === 'emerald-eid') {
          return `<g id="${layer.id}">
            <rect x="24" y="24" width="372" height="552" fill="none" stroke="${fill}" stroke-width="1.5" />
            <rect x="34" y="34" width="352" height="532" fill="none" stroke="${fill}" stroke-width="0.75" stroke-opacity="0.75" />
          </g>`;
        }
        return `<g id="${layer.id}">
          <path d="M40 560 L40 220 C40 110, 120 42, 210 42 C300 42, 380 110, 380 220 L380 560 Z" fill="none" stroke="${fill}" stroke-width="2" />
          <path d="M50 550 L50 224 C50 120, 125 54, 210 54 C295 54, 370 120, 370 224 L370 550 Z" fill="none" stroke="${fill}" stroke-width="0.8" stroke-opacity="0.65" />
        </g>`;
      }
      if (layer.id === 'ornament-top') {
        if (presetId === 'royal-burgundy') {
          return `<g id="${layer.id}"><path d="M48 552 L48 226 C48 122, 122 52, 210 52 C298 52, 372 122, 372 226 L372 552 Z" fill="${fill}" /></g>`;
        }
        if (presetId === 'emerald-eid') {
          return `<g id="${layer.id}">
            <circle cx="210" cy="145" r="42" fill="${fill}" />
            <circle cx="224" cy="138" r="36" fill="#123B32" />
          </g>`;
        }
        return `<g id="${layer.id}">
          <circle cx="210" cy="108" r="6" fill="none" stroke="${fill}" stroke-width="1.2" />
          <line x1="138" y1="108" x2="196" y2="108" stroke="${fill}" stroke-width="0.9" />
          <line x1="224" y1="108" x2="282" y2="108" stroke="${fill}" stroke-width="0.9" />
        </g>`;
      }
      if (layer.id === 'calligraphy-text') {
        return `<g id="${layer.id}"><text x="210" y="218" text-anchor="middle" font-family="Amiri, serif" font-size="28" fill="${fill}">${escapeXml(layer.text || '')}</text></g>`;
      }
      if (layer.id === 'lead-text') {
        return `<g id="${layer.id}"><text x="210" y="268" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="11" letter-spacing="3" fill="${fill}">${escapeXml((layer.text || '').toUpperCase())}</text></g>`;
      }
      if (layer.id === 'names-text') {
        return `<g id="${layer.id}"><text x="210" y="330" text-anchor="middle" font-family="Playfair Display, Georgia, serif" font-size="36" font-weight="500" fill="${fill}">${escapeXml(layer.text || '')}</text></g>`;
      }
      if (layer.id === 'date-text') {
        return `<g id="${layer.id}"><text x="210" y="388" text-anchor="middle" font-family="Cormorant Garamond, Georgia, serif" font-size="16" letter-spacing="2" fill="${fill}">${escapeXml(layer.text || '')}</text></g>`;
      }
      return '';
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 600" width="420" height="600">\n${parts}\n</svg>`;
}

export function EditableLayersStudio() {
  const [activePresetId, setActivePresetId] = useState(SVG_PRESETS[0].id);
  const [layers, setLayers] = useState<EditableLayerMeta[]>(SVG_PRESETS[0].layers);
  const [selectedLayerId, setSelectedLayerId] = useState<string>('names-text');

  const rawSvg = useMemo(() => buildLayeredSvg(activePresetId, layers), [activePresetId, layers]);
  const sanitizedSvg = useMemo(
    () => DOMPurify.sanitize(rawSvg, { USE_PROFILES: { svg: true } }),
    [rawSvg]
  );

  const selectedLayer = layers.find((l) => l.id === selectedLayerId) || layers[0];

  const loadPreset = (preset: SvgPreset) => {
    setActivePresetId(preset.id);
    setLayers(preset.layers.map((l) => ({ ...l })));
    setSelectedLayerId(preset.layers.find((l) => l.isText)?.id || preset.layers[0].id);
  };

  const toggleVisibility = (id: string) => {
    setLayers((prev) => prev.map((l) => (l.id === id ? { ...l, visible: !l.visible } : l)));
  };

  const moveLayer = (index: number, direction: -1 | 1) => {
    const nextIdx = index + direction;
    if (nextIdx < 0 || nextIdx >= layers.length) return;
    setLayers((prev) => {
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[nextIdx];
      copy[nextIdx] = temp;
      return copy;
    });
  };

  const updateSelected = (patch: Partial<EditableLayerMeta>) => {
    setLayers((prev) => prev.map((l) => (l.id === selectedLayerId ? { ...l, ...patch } : l)));
  };

  const handleExportSvg = () => {
    const blob = new Blob([sanitizedSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wishora-${activePresetId}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#E2D8C7]">
        <div>
          <p className="text-xs tracking-[0.2em] uppercase text-[#6B1F3A] mb-2">
            Vector Craft
          </p>
          <h1 className="font-display text-3xl sm:text-4xl text-[#123B32]">
            Editable Layers SVG Studio
          </h1>
          <p className="text-sm text-[#57524C] mt-2 max-w-2xl leading-relaxed">
            Toggle visibility, reorder <code className="text-xs bg-[#EFE8DC] px-1.5 py-0.5">&lt;g&gt;</code> layers, edit text live, restyle colors, and export clean SVG files directly in your browser.
          </p>
        </div>

        <button
          onClick={handleExportSvg}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#123B32] text-[#F7F2EA] text-sm font-medium hover:bg-[#0D2A24] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Export .SVG</span>
        </button>
      </div>

      {/* Preset selector bar */}
      <div className="flex flex-wrap items-center gap-2 py-6">
        {SVG_PRESETS.map((preset) => (
          <button
            key={preset.id}
            onClick={() => loadPreset(preset)}
            className={`px-4 py-2 text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
              activePresetId === preset.id
                ? 'bg-[#123B32] text-[#F7F2EA] border-[#123B32]'
                : 'bg-white text-[#3F3A35] border-[#DDD3C3] hover:border-[#123B32]'
            }`}
          >
            {preset.name}
          </button>
        ))}
        <span className="text-xs text-[#7B746C] ml-auto">
          AI SVG generation is disabled until a paid Gemini API key is configured.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Layer Tree */}
        <div className="lg:col-span-4 bg-white border border-[#E2D8C7] p-5">
          <div className="flex items-center gap-2 pb-4 border-b border-[#EFE8DC]">
            <Layers className="w-4 h-4 text-[#123B32]" />
            <h2 className="font-display text-lg text-[#17151A]">Layers Stack</h2>
          </div>
          <div className="divide-y divide-[#F3EDE3] mt-2">
            {layers.map((layer, index) => (
              <div
                key={layer.id}
                onClick={() => setSelectedLayerId(layer.id)}
                className={`flex items-center justify-between gap-2 py-3 px-2 cursor-pointer transition-colors ${
                  selectedLayerId === layer.id ? 'bg-[#F7F2EA]' : 'hover:bg-[#FAF7F2]'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#17151A] truncate">
                    {layer.label}
                  </p>
                  <p className="text-[11px] text-[#7B746C]">
                    {layer.isText ? 'Text Layer' : 'Shape Layer'}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      moveLayer(index, -1);
                    }}
                    disabled={index === 0}
                    className="p-1 text-[#57524C] hover:text-[#123B32] disabled:opacity-25 cursor-pointer"
                    title="Move back"
                    aria-label="Move layer back"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      moveLayer(index, 1);
                    }}
                    disabled={index === layers.length - 1}
                    className="p-1 text-[#57524C] hover:text-[#123B32] disabled:opacity-25 cursor-pointer"
                    title="Move forward"
                    aria-label="Move layer forward"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleVisibility(layer.id);
                    }}
                    className="p-1 text-[#57524C] hover:text-[#123B32] cursor-pointer"
                    title="Toggle visibility"
                    aria-label="Toggle layer visibility"
                  >
                    {layer.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4 opacity-40" />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Center: Live Sanitized SVG Canvas */}
        <div className="lg:col-span-4 flex justify-center">
          <div className="w-full max-w-[360px] bg-white border border-[#E2D8C7] p-4 shadow-[0_18px_40px_-24px_rgba(23,21,26,0.3)]">
            <div
              className="w-full [&>svg]:w-full [&>svg]:h-auto block"
              // Sanitized via DOMPurify with strict SVG profile
              dangerouslySetInnerHTML={{ __html: sanitizedSvg }}
            />
          </div>
        </div>

        {/* Right: Selected Layer Inspector */}
        <div className="lg:col-span-4 bg-white border border-[#E2D8C7] p-5 space-y-5">
          <div className="pb-4 border-b border-[#EFE8DC]">
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#7B746C]">
              Active Layer
            </p>
            <h2 className="font-display text-xl text-[#17151A] mt-0.5">
              {selectedLayer.label}
            </h2>
          </div>

          {selectedLayer.isText && (
            <div>
              <label className="block text-xs font-medium text-[#3F3A35] mb-2">
                Live Text Copy
              </label>
              <input
                type="text"
                value={selectedLayer.text || ''}
                onChange={(e) => updateSelected({ text: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-[#D8CEBC] bg-[#FCFBF8] text-[#17151A] focus:outline-none focus:border-[#123B32]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#3F3A35] mb-2">
              Layer Color
            </label>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {BRAND_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  onClick={() => updateSelected({ fill: hex })}
                  className={`w-7 h-7 rounded-full border transition-transform cursor-pointer ${
                    selectedLayer.fill?.toUpperCase() === hex ? 'scale-110 ring-2 ring-[#123B32] ring-offset-2' : 'border-[#D8CEBC]'
                  }`}
                  style={{ backgroundColor: hex }}
                  aria-label={`Set color ${hex}`}
                />
              ))}
            </div>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={selectedLayer.fill || '#123B32'}
                onChange={(e) => updateSelected({ fill: e.target.value })}
                className="w-10 h-9 border border-[#D8CEBC] p-0.5 bg-white cursor-pointer"
              />
              <span className="text-xs font-mono text-[#57524C] uppercase">
                {selectedLayer.fill}
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-[#EFE8DC] flex items-center justify-between">
            <span className="text-xs text-[#57524C]">Layer Visibility</span>
            <button
              onClick={() => toggleVisibility(selectedLayer.id)}
              className="px-3.5 py-1.5 text-xs border border-[#D8CEBC] hover:border-[#123B32] transition-colors cursor-pointer"
            >
              {selectedLayer.visible ? 'Hide Layer' : 'Show Layer'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
