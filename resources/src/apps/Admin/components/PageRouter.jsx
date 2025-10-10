import React, { Suspense, lazy, useEffect } from 'react';
import { Route, HashRouter as Router, Routes, useLocation } from 'react-router';
import { isPro } from '@Utils/isPro';

const Onboarding = lazy(() => import('@AP/Onboarding'));
const Home = lazy(() => import('@AP/Home/Home'));
const Agent = lazy(() => import('@AP/Agent/Agent'));
const AgentSingle = lazy(() => import('@AP/Agent/AgentSingle'));
const Visibility = lazy(() => import('@AP/Visibility'));
const Settings = lazy(() => import('@AP/Settings'));

const CommonFaqViews = {
  Archive: lazy(() => import('@AP/Faq/Faq')),
  Single: lazy(() => import('@AP/Faq/FaqSingle')),
};

const Customizer = lazy(() => import('@AP/Customizer/Customizer'));

const Support = lazy(() => import('@AP/Support/Support'));

const FaqViews = isPro
  ? {
      ...CommonFaqViews,
    }
  : {
      ...CommonFaqViews,
    };


const CommonFunnelViews = {
  Archive: lazy(() => import('@AP/Funnel/Funnel')),
};

const FunnelViews = isPro
  ? {
      ...CommonFunnelViews,
      Single: lazy(() => import('@APPro/Funnel/FunnelSingle')),
      SingleCreateEdit: lazy(() => import('@APPro/Funnel/FunnelCreateEdit')),
      FunnelVisibility: lazy(() => import('@APPro/Funnel/FunnelVisibility')),
    }
  : {
      ...CommonFunnelViews,
      Single: null,
      SingleCreateEdit: null,
      FunnelVisibility: null,
    };

const AgentViews = isPro
  ? {
      Settings: lazy(() => import('@APPro/Agent/AgentSettings')),
    }
  : {
      Settings: null,
    };

/**
 * PageRouter component that sets up routing for the application using a memory-based router.
 * Uses `initialEntries` to define the default route stack, starting at `'/'`.
 *
 * @component
 * @returns {JSX.Element} The rendered PageRouter component with defined routes.
 */
export default function PageRouter() {

    useEffect(() => {
    // Intercept WP menu clicks to prevent full page reload
    const links = document.querySelectorAll('#toplevel_page_wp-chat a');

    const handleClick = (e) => {
      const url = new URL(e.currentTarget.href);
      if (url.searchParams.get('page') === 'wp-chat') {
        e.preventDefault();
        // Update URL without reload
        window.history.pushState({}, '', e.currentTarget.href);
        // Trigger React Router to re-render routes
        window.dispatchEvent(new PopStateEvent('popstate'));
      }
    };

    links.forEach((link) => link.addEventListener('click', handleClick));

    // Cleanup
    return () => links.forEach((link) => link.removeEventListener('click', handleClick));
  }, []);

  return (
    <Router initialEntries={['/']}>
      <PageRoutes />
    </Router>
  );
}

/**
 * PageRoutes component defines all route configurations for the application.
 * Each route maps a path to its corresponding component.
 *
 * @component
 * @returns {JSX.Element} The rendered set of application routes.
 */
function PageRoutes() {
  const location = useLocation();



  return (
    <div className='wpchat:relative'>
      <HighlightMenu />
      <Suspense>
        <Routes location={location} key={location.pathname}>
          {Home && <Route path='/' element={<Home />} />}
          {Agent && <Route path='/agents' element={<Agent />} />}
          {AgentSingle && <Route path='/agents/edit/:slug' element={<AgentSingle />} />}
          {AgentSingle && <Route path='/agents/create/' element={<AgentSingle />} />}
          {Onboarding && <Route path='/getting-started' element={<Onboarding />} />}
          {AgentViews.Settings && (
            <Route path='/agents/settings' element={<AgentViews.Settings />} />
          )}

          {Visibility && <Route path='/visibility' element={<Visibility />} />}
          {FaqViews.Archive && <Route path='/faqs' element={<FaqViews.Archive />} />}
          {FaqViews.Single && <Route path='/faqs/create' element={<FaqViews.Single />} />}
          {FaqViews.Single && <Route path='/faqs/edit/:id' element={<FaqViews.Single />} />}

          {FunnelViews.Archive && <Route path='/funnels' element={<FunnelViews.Archive />} />}
          {FunnelViews.Single && <Route path='/funnels/:id' element={<FunnelViews.Single />} />}
          {FunnelViews.SingleCreateEdit && (
            <Route path='/funnels/create' element={<FunnelViews.SingleCreateEdit />} />
          )}
          {FunnelViews.SingleCreateEdit && (
            <Route path='/funnels/edit/:id' element={<FunnelViews.SingleCreateEdit />} />
          )}
          {FunnelViews.FunnelVisibility && (
            <Route path='/funnels/visibility/:id' element={<FunnelViews.FunnelVisibility />} />
          )}

          {Customizer && <Route path='/customizer' element={<Customizer />} />}
          {Support && <Route path='/support' element={<Support />} />}
          {Settings && <Route path='/settings' element={<Settings />} />}
        </Routes>
      </Suspense>
    </div>
  );
}

/**
 * Renders a menu that highlights the active navigation link based on the current URL.
 * Useful for indicating the user's current location within the app's navigation.
 *
 * @returns {JSX.Element} The rendered HighlightMenu component with active link highlighting.
 */
function HighlightMenu() {
  const location = useLocation();

  useEffect(() => {
    const submenuLinks = document.querySelectorAll('#toplevel_page_wp-chat .wp-submenu a');

    if (!submenuLinks.length) return;

    const path = location.pathname + location.hash;

    submenuLinks.forEach((link) => {
      const li = link.closest('li');
      if (!li) return;

      li.classList.remove('current');
      link.removeAttribute('aria-current');

      const linkUrl = new URL(link.href);

      if (window.location.hash) {
        // Match hash exactly for internal pages
        if (link.href.endsWith(window.location.hash)) {
          li.classList.add('current');
          link.setAttribute('aria-current', 'page');
        }
      } else {
        // No hash = home page
        if (linkUrl.searchParams.get('page') === 'wp-chat' && !link.href.includes('#')) {
          li.classList.add('current');
          link.setAttribute('aria-current', 'page');
        }
      }
    });
  }, [location.pathname, location.hash]);

  return null;
}