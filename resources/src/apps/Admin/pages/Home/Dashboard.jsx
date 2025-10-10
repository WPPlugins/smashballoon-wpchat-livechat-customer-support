import React, { Suspense, lazy } from 'react';
import { __ } from '@wordpress/i18n';
import DashboardSkeleton from '@AC/Dashboard/DashboardSkeleton';
import { isPro } from '@Utils/isPro';
import ProLicenseNotice from '@AC/ProLicenseNotice';

// Lazy load heavy components to improve initial load time
const PageLayout = lazy(() => import('@AC/PageLayout'));
const FeatureCards = lazy(() => import('@AC/Dashboard/FeatureCards'));
const OverviewCard = lazy(() => import('@AC/Dashboard/OverviewCard'));
const UpgradeToPro = lazy(() => import('@AC/UpgradeToPro'));
const SvgLoader = lazy(() => import('@Components/SvgLoader'));
const AnalyticsDashboard = isPro ? lazy(() => import('@ACPro/Analytics/AnalyticsDashboard')) : null;

/**
 * Dashboard component serves as the main interface for displaying
 * user-specific data, statistics, or tools within the application.
 *
 * @component
 * @returns {JSX.Element} The rendered Dashboard component.
 */
export default function Dashboard() {
  const UpgradeToProData = {
    title: __(
      'Upgrade and get advanced analytics',
      'smashballoon-wpchat-livechat-customer-support',
    ),
    description: __(
      'Access detailed analytics and much more when you upgrade',
      'smashballoon-wpchat-livechat-customer-support',
    ),
    features: [
      {
        icon: <SvgLoader name='barChart' className='wpchat:fill-green-600' />,
        title: __('Know most busy times', 'smashballoon-wpchat-livechat-customer-support'),
        description: __(
          'Add an unlimited number of FAQs to cover all user questions',
          'smashballoon-wpchat-livechat-customer-support',
        ),
      },
      {
        icon: <SvgLoader name='dataLossPrevention' className='wpchat:fill-green-600' />,
        title: __('Performance by agent', 'smashballoon-wpchat-livechat-customer-support'),
        description: __(
          'Our advanced AI only shows relevant FAQs based on which page your users are on',
          'smashballoon-wpchat-livechat-customer-support',
        ),
      },
      {
        icon: <SvgLoader name='adsClick' className='wpchat:fill-green-600' />,
        title: __('Most clicked Questions', 'smashballoon-wpchat-livechat-customer-support'),
        description: __(
          'Your users can also search within the chatbot through your FAQ repository',
          'smashballoon-wpchat-livechat-customer-support',
        ),
      },
    ],
  };

  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <PageLayout
        breadcrumb={[{ label: __('Dashboard', 'smashballoon-wpchat-livechat-customer-support') }]}
        className='wpchat:max-w-[900px] wpchat:px-4 wpchat:md:pt-6'
        disableHelpBtn={true}
      >
        <ProLicenseNotice />
        <OverviewCard />
        <FeatureCards />
        {!isPro && <UpgradeToPro className='wpchat:mt-8' {...UpgradeToProData} />}
        {isPro && (
          <Suspense
            fallback={
              <div>
                {__('Loading Analytics Dashboard...', 'smashballoon-wpchat-livechat-customer-support')}
              </div>
            }
          >
            <AnalyticsDashboard />
          </Suspense>
        )}
      </PageLayout>
    </Suspense>
  );
}
