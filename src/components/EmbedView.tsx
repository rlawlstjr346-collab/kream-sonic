import type { SkuItem } from '../types/sonic';
import { BinauralVideoSection } from './BinauralVideoSection';

interface EmbedViewProps {
  sku: SkuItem;
}

export function EmbedView({ sku }: EmbedViewProps) {
  return (
    <div
      data-testid="embed-view"
      className="min-h-screen w-full bg-white p-4 sm:p-6 flex justify-center"
    >
      <div className="w-full max-w-[720px]">
        <BinauralVideoSection sku={sku} />
      </div>
    </div>
  );
}
