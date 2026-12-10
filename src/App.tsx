import { useCallback, useEffect, useState } from 'react';
import { EmbedView } from './components/EmbedView';
import { PdpView } from './components/PdpView';
import { PlanningNoteView } from './components/PlanningNoteView';
import { TopSlimBar } from './components/TopSlimBar';
import { DEFAULT_SKU_ID, getSkuById } from './data/catalog';
import type { SkuId } from './types/sonic';

interface RouteState {
  pathname: string;
  skuId: SkuId;
}

function parseLocation(): RouteState {
  const pathname = window.location.pathname || '/';
  const params = new URLSearchParams(window.location.search);
  const sku = getSkuById(params.get('sku') ?? DEFAULT_SKU_ID);
  return { pathname, skuId: sku.id };
}

export function App() {
  const [route, setRoute] = useState<RouteState>(() => parseLocation());

  useEffect(() => {
    const onPop = () => setRoute(parseLocation());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    document.documentElement.scrollTop = 0;
  }, [route.pathname]);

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

  if (route.pathname === '/embed' || route.pathname === '/embed/') {
    return <EmbedView sku={sku} />;
  }

  const isNoteOpen = route.pathname === '/note' || route.pathname === '/note/';

  return (
    <div className="min-h-screen w-full bg-white text-[#222222] flex flex-col">
      <TopSlimBar
        activeSkuId={sku.id}
        onSelectSku={(nextSku) => {
          navigate('/', nextSku);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        isNoteOpen={isNoteOpen}
        onToggleNote={() => {
          navigate(isNoteOpen ? '/' : '/note', sku.id);
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        }}
      />

      <div className="flex-1">
        {isNoteOpen ? (
          <PlanningNoteView
            onSelectCategorySku={(targetSkuId) => {
              navigate('/', targetSkuId);
              window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
            }}
          />
        ) : (
          <PdpView sku={sku} />
        )}
      </div>
    </div>
  );
}

export default App;
