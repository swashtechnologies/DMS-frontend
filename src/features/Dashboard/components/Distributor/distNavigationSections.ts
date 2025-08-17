
import { HomeIcon, ChartBarIcon, LucideCuboid, UsersIcon, CogIcon } from 'lucide-svelte';
import type { Section, Subsection, SubsectionItem } from "$lib/components/Dashboard/DashboardTypes";

const distNavigationSections: Section[] = [
    {
        id: 'dashboard',
        icon: HomeIcon,
        label: 'Dashboard',
        type: 'single',
        subsections: [],
        path: '/'
    },
    {
		id: 'purchase_and_sales',
		icon: ChartBarIcon,
		label: 'Purchase & Sales',
		type: 'not-single',
		subsections: [
			{
				label: 'Orders',
				path: '/purchase-sales/orders',
				items: [
					{ label: 'Retailer Orders', path: '/purchase-sales/orders/retailer' },
					{ label: 'Distributor Orders', path: '/purchase-sales/orders/distributor' },

				]
			},
			{
				label: 'Invoices',
				path: '/purchase-sales/invoices',
				items: [
					{ label: 'Purchase Invoices', path: '/purchase-sales/invoices/distributor' },
					{ label: 'Sales Invoices', path: '/purchase-sales/invoices/retailer' },

				]
			},
			{
				label: 'Returns',
				path: '/purchase-sales/returns',
				items: [
					{ label: 'Purchase Returns', path: '/purchase-sales/returns/distributor' },
					{ label: 'Sales Returns', path: '/purchase-sales/returns/retailer' },
				]
			}
		]
	},
    {
        id: 'inventory',
        icon: LucideCuboid,
        label: 'Inventory',
        type: 'not-single',
        subsections: [
            {
                label: 'Stock Management',
                path: '/inventory/stock-management',
                items: [
                    { label: 'Monitor Inventory', path: '/inventory/stock-management/view' },

                ]
            }
        ]
    },
    {
        id: 'salesforce',
        icon: UsersIcon,
        label: 'Sales Force',
        type: 'not-single',
        subsections: [
            {
                label: 'Team Management',
                path: '/salesforce/team-management',
                items: [
                    { label: 'Attendance Tracker', path: '/salesforce/team-management/attendance-tracker' },
                    { label: 'Leave Management', path: '/salesforce/team-management/leave-management' },


                ]
            },
            {
                label: 'Performance',
                path: '/salesforce/performance',
                items: [
                    { label: 'Sales, Callage & Attendance Tracker', path: '/salesforce/performance/sales-callage-attendance-tracker' },


                ]
            }
        ]
    },
    {
        id: 'settings',
        icon: CogIcon,
        label: 'Settings',
        type: 'not-single',
        subsections: [

            {
                label: 'Route & Territory',
                path: '/settings/routes-territory',
                items: [
                    { label: 'Outlet Management', path: '/settings/outlet-management' },
                ]
            },

        ]
    }
   
   
];

export default distNavigationSections;