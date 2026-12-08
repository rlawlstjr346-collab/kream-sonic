import { useState } from 'react';
import { DEFAULT_SCENE_ID, formatKrw } from '../data/catalog';
import type { SceneId, SkuProfile } from '../types/sonic';
import { IconArrowUpRight } from './Icons';
import { SonicAcousticLab } from './SonicAcousticLab';

interface EmbedViewProps {
  sku: SkuProfile;
}

export function EmbedView({ sku }: EmbedViewProps) {
  const [sceneId, setSceneId] = useState<SceneId>(DEFAULT_SCENE_ID);

  return (
    <div
      data-testid="embed-view"
      className="min-h-screen w-full bg-white p-3 sm:p-5 flex flex-col items-center"
    >
      <div className="w-full max-w-[680px]">
        {/* Compact embed header */}
        <div
          className="mb-3 flex items-center justify-between gap-2 pb-2.5 border-b"
          style={{ borderColor: 'rgba(0, 0, 0, 0.06)' }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[15px] font-bold tracking-[-0.04em] text-[#222222] shrink-0">
              SONIC<span className="text-[#EF6253]">.</span>
            </span>
            <span className="text-[12.5px] font-medium text-[#595959] truncate">
              {sku.koName}
            </span>
          </div>
          <a
            href={sku.kreamUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center gap-1 rounded-md bg-[#F4F4F4] px-2.5 py-1 text-[11px] font-semibold text-[#222222] hover:bg-[#EAEAEA]"
          >
            <span className="tabular-nums">{formatKrw(sku.releasePrice)}</span>
            <IconArrowUpRight size={12} />
          </a>
        </div>

        <SonicAcousticLab
          sku={sku}
          sceneId={sceneId}
          onChangeScene={setSceneId}
          compactEmbed
        />
      </div>
    </div>
  );
}
