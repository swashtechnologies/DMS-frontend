import RsmDashboardScreen from "./RSMDashboardScreen.svelte";

import DistributorInvoiceManager from "../../../InvoiceManagement/components/DistributorInvoiceManager.svelte";
import DistributorReturnManager from "../../../ReturnManagement/components/DistributorReturnManager.svelte";
import InventoryManager from "../../../InventoryManagement/components/InventoryManager.svelte";
import OrderManager from "../../../OutletOrderManagement/components/OrderManager.svelte";
import WholesaleOrderManager from "../../../OutletOrderManagement/components/WholesaleOrderManager.svelte";
import AttendanceManager from "../../../AttendanceManagement/components/AttendanceManager.svelte";
import OutletManager from "../../../OutletManagement/components/OutletManager.svelte";
import WholesaleOutletManager from "../../../OutletManagement/components/WholesaleOutletManager.svelte";
import SCAReportManager from "../../../SalesCallageAttendanceReportManagement/components/SCAReportManager.svelte";
import WholesaleSCAReportManager from "../../../SalesCallageAttendanceReportManagement/components/WholesaleSCAReportManager.svelte";
import JourneyManager from "../../../JourneyPlanner/components/JourneyManager.svelte";

const rsmRoutes = {
    "/": RsmDashboardScreen,
    "/purchase-sales/invoices/distributor": DistributorInvoiceManager,
    "/purchase-sales/returns/distributor": DistributorReturnManager,
    '/inventory/stock-management/view': InventoryManager,
    "/settings/journey-planner": JourneyManager,
    '/settings/outlet-management': OutletManager,
    '/settings/outlet-management-wholesale': WholesaleOutletManager,
    "/purchase-sales/orders/retailer": OrderManager,
    "/purchase-sales/orders/retailer-wholesale": WholesaleOrderManager,
    '/salesforce/team-management/attendance-tracker': AttendanceManager,
    '/salesforce/performance/sales-callage-attendance-tracker': SCAReportManager,
    '/salesforce/performance/sales-callage-attendance-tracker-wholesale': WholesaleSCAReportManager

}

export default rsmRoutes;