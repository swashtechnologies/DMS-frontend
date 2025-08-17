
import { HomeIcon, ChartBarIcon, LucideCuboid, UsersIcon, CogIcon } from 'lucide-svelte';
import type { Section, Subsection, SubsectionItem } from "$lib/components/Dashboard/DashboardTypes";

export const navigationSections: Section[] = [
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
					{ label: 'Retailer Orders (Wholesale)', path: '/purchase-sales/orders/retailer-wholesale' },
					{ label: 'Primary Orders', path: '/purchase-sales/orders/primary-order' },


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
					{ label: 'Stock Adjustment', path: '/inventory/stock-management/adjustment' },
					{ label: 'Opening Stock', path: '/inventory/stock-management/opening' }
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
					{ label: 'Sales, Callage & Attendance Tracker(Wholesale)', path: '/salesforce/performance/sales-callage-attendance-tracker-wholesale' },
					{ label: 'Outlet Visit Report', path: '/salesforce/performance/outlet-visit-report' },
					{ label: 'Outlet Visit Report (Wholesale)', path: '/salesforce/performance/outlet-visit-report-wholesale' },

				]
			},
			{
				label: 'Mapping',
				path: '/salesforce/mapping',
				items: [
					{ label: "Outlet Map", path: '/salesforce/mapping/outlet-map' },
					{ label: "Live Personnel Tracking", path: '/salesforce/mapping/personnel-tracking' },
				]
			},
			{
				label: 'Marketing',
				path: '/salesforce/marketing',
				items: [
					{ label: 'Campaign Management', path: '/salesforce/marketing/campaign' },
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
				label: 'User & Access Control',
				path: '/settings/user',
				items: [
					{ label: 'User Management', path: '/settings/user' },
					{ label: 'Tenant Management', path: '/settings/tenant' },
				]
			},
			{
				label: 'Route & Territory',
				path: '/settings/routes-territory',
				items: [
					{ label: "Outlet Map", path: '/settings/outlet-map' },
					{ label: 'DSE Route Assignments', path: '/settings/dse-route-assignments' },
					{ label: 'STL Route Assignments', path: '/settings/stl-route-assignments' },
					{ label: 'Territory Management', path: '/settings/territory' },
					{ label: 'Outlet Management', path: '/settings/outlet-management' },
					{ label: 'Outlet Management (Wholesale)', path: '/settings/outlet-management-wholesale' },
					{ label: 'Journey Planner', path: '/settings/journey-planner' },
				]
			},
			{
				label: 'Product & Supplier Management',
				path: '/settings/products-suppliers',
				items: [
					{ label: 'Product Category Management', path: '/settings/product-category' },
					{ label: 'Product Management', path: '/settings/product' },
					{ label: 'Supplier Management', path: '/settings/supplier' },
				]
			},
			{
				label: 'Sales & Performance',
				path: '/settings/sales',
				items: [
					{ label: 'Sales Target Management', path: '/settings/sales-target' },
					{ label: 'Sales Target Management (Wholesale)', path: '/settings/sales-target-wholesale' },

				]
			},
			{
				label: "Payment Management",
				path: '/settings/payment',
				items: [
					{ label: 'Payment Collection Management', path: '/settings/payment/collection' }
				]
			},
			{
				label: "Backup And Restore",
				path: '/settings/backup-restore',
				items: [
					{ label: 'Backup', path: '/settings/backup-restore/backup' },
					{ label: 'Restore', path: '/settings/backup-restore/restore' },
				]
			}
		]
	}

];