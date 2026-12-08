import { useCallback, useEffect, useState } from 'react';
import { EmbedView } from './components/EmbedView';
import { PdpView } from './components/PdpView';
import { PlanningNoteView } from './components/PlanningNoteView';
import { TopSlimBar } from './components/TopSlimBar';
import { DEFAULT_SCENE_ID, DEFAULT_SKU_ID, getSkuById } from './data/catalog';
import type { SceneId, SkuId } from './types/sonic';

interface RouteState {
  pathname: string;
  skuId: SkuId;
}

function parseLocation(): RouteState {
  const pathname = window.location.pathname || '/';
  const params = new URLSearchParams(window.location.search);
  const skuParam = params.get('sku');
  const sku = getSkuById(skuParam ?? DEFAULT_SKU_ID);
  return { pathname, skuId: sku.id };
}

export function App() {
  const [route, setRoute] = useState<RouteState>(() => parseLocation());
  const [sceneId, setSceneId] = useState<SceneId>(DEFAULT_SCENE_ID);

  useEffect(() => {
    const onPop = () => setRoute(parseLocation());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((pathname: string, skuId: SkuId) => {
    const nextUrl =
      pathname === '/' && skuId === DEFAULT_SKU_ID
        ? '/'
        : pathname === '/note'
          ? `/note?sku=${skuId}`
          : `${pathname}?sku=${skuId}`;
    window.history.pushState({}, '', nextUrl);
    setRoute({ pathname, skuId });
  }, []);

  const sku = getSkuById(route.skuId);

  // Standalone embed widget route (/embed?sku=348143)
  if (route.pathname === '/embed' || route.pathname === '/embed/') {
    return <EmbedView sku={sku} />;
  }

  const isNoteOpen = route.pathname === '/note' || route.pathname === '/note/';

  return (
    <div className="min-h-screen w-full bg-white text-[#222222] flex flex-col">
      <TopSlimBar
        activeSkuId={sku.id}
        onSelectSku={(nextSku) => navigate('/', nextSku)}
        isNoteOpen={isNoteOpen}
        onToggleNote={() => {
          navigate(isNoteOpen ? '/' : '/note', sku.id);
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        }}
      />

      <div className="flex-1">
        {isNoteOpen ? (
          <PlanningNoteView
            onBackToPdp={() => {
              navigate('/', sku.id);
              window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
            }}
          />
        ) : (
          <PdpView
            sku={sku}
            sceneId={sceneId}
            onChangeScene={setSceneId}
            onSelectSku={(nextSku) => navigate('/', nextSku)}
            onOpenNote={() => {
              navigate('/note', sku.id);
              window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
            }}
          />
        )}
      </div>

      {/* Minimal neutral footer */}
      <footer
        className="mt-auto border-t bg-white"
        style={{ borderColor: 'rgba(0, 0, 0, 0.06)' }}
      >
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-2 px-4 py-6 lg:px-10 text-[11.5px] text-[#666666]">
          <span>
            <strong className="font-semibold text-[#222222]">SONIC.</strong> · Binaural Acoustic Preview Prototype (Offline 4097-tap FIR · CC0/PD Field Recordings)
          </span>
          <span className="font-mono-tech text-[11px]">
            Zero Brand Ranking · Drop-in Certified HATS WAV Ready
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
